// Isolated candidate. No environment switch, scheduler or production entry point.
import { createHash, randomUUID } from "node:crypto";
import { tryClaimSpecificYoutubeJob } from "../cloud-jobs/claim";
import type { YoutubeUploadJobKind } from "../cloud-jobs/kinds";
import type { MediaStagingStore } from "../cloud-staging/types";
import type { YoutubeWorkerStore } from "../worker/media-worker";
export const leadMs = 15 * 60_000;
const destination = "UCmbd1bGgHpnV7RNXd6qG5hg";
export interface Approval {
    jobId: string;
    kind: YoutubeUploadJobKind;
    articleId: string;
    packageFingerprint: string;
    channelId: string;
    objectKey: string;
    approvedSha256: string;
    title: string;
    description: string;
    publishAt: string;
}
export interface Receipt {
    id: string;
    channelId: string;
    privacyStatus: string;
    publishAt: string;
}
export interface Ports {
    store: YoutubeWorkerStore;
    media: Pick<MediaStagingStore, "readBytes">;
    now: () => number;
    // Reload the immutable Director-approved snapshot outside the job payload.
    approved: (id: string) => Promise<Approval | null>;
    // Atomic permanent unique insert plus ownership, no prior receipt and approval
    // recheck in the same transaction. Never release on timeout or process death.
    reserve: (key: string, a: Readonly<Approval>, owner: string) => Promise<boolean>;
    refresh: () => Promise<{
        channelId: string;
        uploadPrivate: (a: Readonly<Approval>, bytes: Buffer) => Promise<Receipt>;
    }>;
}
export async function dispatch(id: string, p: Ports) {
    const source = await p.approved(id);
    if (!source)
        return "unapproved";
    const a = Object.freeze({ ...source });
    const due = Date.parse(a.publishAt);
    const base = "youtube-masters/" + a.articleId + (a.kind === "youtube-upload-long" ? "/long" : "/shorts");
    if (a.jobId !== id || !id || a.channelId !== destination ||
        !["youtube-upload-long", "youtube-upload-shorts"].includes(a.kind) ||
        !/^[\w-]+$/.test(a.articleId) || !a.packageFingerprint?.trim() ||
        !a.title?.trim() || !/^[a-f0-9]{64}$/.test(a.approvedSha256) ||
        ![base + ".bin", base + ".mp4"].includes(a.objectKey) ||
        a.objectKey.split("/").some(x => !/^[-\w.]+$/.test(x) || x === "." || x === "..") ||
        !Number.isFinite(due) || new Date(due).toISOString() !== a.publishAt ||
        !(due > p.now() + leadMs))
        return "invalid_approval";
    const owner = randomUUID();
    const claim = await tryClaimSpecificYoutubeJob({ store: p.store, jobId: id, workerId: owner,
        kind: a.kind, expectedArticleId: a.articleId, expectedPackageFingerprint: a.packageFingerprint, now: new Date(p.now()) });
    if (!claim.claimed)
        return claim.code;
    let reserved = false;
    let reason = "media_unavailable", attempted = false, receipt: Receipt | undefined;
    const finish = async (status: string, code: string) => {
        const saved = await p.store.aiJob.updateMany({ where: { id, status: "running", claimedBy: owner, type: a.kind },
            data: { status, completedAt: status === "reconcile_required" ? null : new Date(p.now()), result: { code, ...(receipt ? { receipt } : {}) } } });
        if (saved.count !== 1)
            throw Error("ownership_lost_reconcile");
        return code;
    };
    try {
        const raw = await p.media.readBytes(a.objectKey);
        if (!raw?.length)
            throw Error();
        const bytes = Buffer.from(raw);
        reason = "media_mismatch";
        if (createHash("sha256").update(bytes).digest("hex") !== a.approvedSha256)
            throw Error();
        reason = "auth_failed";
        const client = await p.refresh();
        reason = "wrong_channel";
        if (client.channelId !== destination)
            throw Error();
        reason = "approval_changed";
        const current = await p.approved(id);
        if (!current || Object.keys(a).some(k => a[k as keyof Approval] !== current[k as keyof Approval]))
            throw Error();
        reason = "schedule_elapsed";
        if (!(due > p.now() + leadMs))
            throw Error();
        reason = "reservation_blocked";
        const key = [destination, a.approvedSha256].join("/");
        if (!await p.reserve(key, a, owner))
            throw Error();
        reserved = true;
        // Approval may expire or be withdrawn while waiting for a database lock.
        const latest = await p.approved(id);
        if (!latest || Object.keys(a).some(k => a[k as keyof Approval] !== latest[k as keyof Approval]))
            throw Error("approval_withdrawn");
        reason = "schedule_elapsed";
        if (!(due > p.now() + leadMs))
            throw Error();
        attempted = true;
        const r = await client.uploadPrivate(a, bytes);
        if (typeof r.id !== "string" || !/^[\w-]{11}$/.test(r.id) || r.channelId !== destination ||
            r.privacyStatus !== "private" || Date.parse(r.publishAt) !== due)
            throw Error();
        receipt = { id: r.id, channelId: destination, privacyStatus: "private", publishAt: a.publishAt };
    }
    catch {
        // Keep uncertain jobs outside ordinary failed-job retry queues.
        if (attempted || reserved)
            return finish("reconcile_required", "reconcile_required");
        return finish(reason === "reservation_blocked" ? "reconcile_required" : "failed", reason);
    }
    // Persistence failure must never trigger another videos.insert.
    return finish("completed", "scheduled_accepted");
}
