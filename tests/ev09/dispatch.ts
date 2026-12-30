import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { dispatch, type Approval, type Ports } from "../../lib/youtube/cloud-executor/approved-dispatch";
import { provider } from "../../lib/youtube/cloud-executor/scheduled-provider";
import { permanentReservation } from "../../lib/youtube/cloud-executor/reservation";
import { claimNextYoutubeWorkerJob, type YoutubeWorkerJob, type YoutubeWorkerStore } from "../../lib/youtube/worker/media-worker";
function fixture(mode = "", kind: Approval["kind"] = "youtube-upload-long") {
    const bytes = Buffer.from("approved");
    const a: Approval = { kind, jobId: "job", articleId: "article", packageFingerprint: "fp", channelId: "UCmbd1bGgHpnV7RNXd6qG5hg",
        objectKey: "youtube-masters/article/" + (kind.endsWith("long") ? "long" : "shorts") + ".bin",
        approvedSha256: createHash("sha256").update(bytes).digest("hex"), title: "Demo", description: "Demo",
        publishAt: "2030-01-01T00:00:00.000Z" };
    const job: YoutubeWorkerJob = { id: "job", type: kind, status: "queued", payload: { authorised: mode !== "unauthorised", articleId: "article", packageFingerprint: "fp" }, scheduledAt: new Date(0) };
    const aiJob: YoutubeWorkerStore["aiJob"] = {
        async findFirst() { return { ...job }; },
        async updateMany({ where, data }) {
            if (where.status !== job.status || where.claimedBy && where.claimedBy !== job.claimedBy)
                return { count: 0 };
            if (mode === "lost-owner" && data.status === "completed")
                return { count: 0 };
            Object.assign(job, data);
            return { count: 1 };
        }, async update() { throw Error(); }
    };
    const markers = new Set<string>(), calls: string[] = [];
    const request: typeof fetch = async (url, opt) => {
        if (String(url).includes("oauth2.")) {
            if (mode === "revoked")
                return new Response("", { status: 400 });
            const s = "https://www.googleapis.com/auth/";
            return Response.json({ access_token: "dummy", token_type: "Bearer", scope: s + "youtube.upload" + (mode === "scope" ? "" : " " + s + "youtube.readonly") });
        }
        if (String(url).includes("/channels?"))
            return Response.json({ items: [{ id: mode === "wrong" ? "wrong" : a.channelId, snippet: { title: "The Automation Architect", customUrl: "@AutomationArchitectLab" } }] });
        calls.push(await (opt!.body as Blob).text());
        if (mode === "loss")
            throw Error("timeout");
        return Response.json({ id: "01234567890", snippet: { channelId: a.channelId }, status: { privacyStatus: mode === "public" ? "public" : "private", publishAt: mode === "drift" ? "2030-01-02" : a.publishAt } });
    };
    const now = () => mode === "late" ? Date.parse(a.publishAt) : 1;
    const p: Ports = { now, store: { aiJob } as YoutubeWorkerStore, approved: async () => a,
        media: { readBytes: async () => mode === "corrupt" ? Buffer.from("wrong") : bytes },
        refresh: provider(request, async () => ({ client_id: "357062661911-34258jpipbtmojhumj7cnvhhqq5p1bm0.apps.googleusercontent.com", client_secret: "dummy", refresh_token: "dummy" }), now),
        reserve: permanentReservation(async (fn) => fn({ lockCurrent: async () => ({ approval: a, existingVideoId: mode === "prior" ? "existing" : null }),
            aiJob: { async create({ data }) { if (markers.has(data.id))
                    throw Error("duplicate"); markers.add(data.id); } } })) };
    return { p, job, calls, a };
}
for (const kind of ["youtube-upload-long", "youtube-upload-shorts"] as const) {
    test(kind + " stays away from legacy worker", async () => {
        const { p, job } = fixture("", kind);
        assert.equal(await claimNextYoutubeWorkerJob({ store: p.store, workerId: "legacy" }), null);
        assert.equal(job.status, "queued");
    });
    test(kind + " two competing claims, one private schedule", async () => {
        const { p, job, calls, a } = fixture("", kind);
        const results = await Promise.all([dispatch("job", p), dispatch("job", p)]);
        assert(results.includes("scheduled_accepted"));
        assert.equal(job.status, "completed");
        assert.equal(calls.length, 1);
        assert(calls[0].includes('"privacyStatus":"private"') && calls[0].includes(a.publishAt));
    });
}
for (const mode of ["late", "wrong", "scope", "revoked", "corrupt", "prior", "unauthorised"])
    test(mode, async () => {
        const { p, job, calls } = fixture(mode);
        await dispatch("job", p);
        assert.notEqual(job.status, "completed");
        assert.equal(calls.length, 0);
    });
for (const mode of ["loss", "drift", "public", "lost-owner"])
    test(mode + " prevents replay", async () => {
        const { p, job, calls } = fixture(mode);
        if (mode === "lost-owner")
            await assert.rejects(dispatch("job", p), /ownership_lost/);
        else
            assert.equal(await dispatch("job", p), "reconcile_required");
        assert.notEqual(job.status, "completed");
        job.status = "queued";
        assert.equal(await dispatch("job", p), "reservation_blocked");
        assert.equal(calls.length, 1);
    });
