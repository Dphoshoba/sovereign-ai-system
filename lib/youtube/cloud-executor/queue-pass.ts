import { dispatch, type Approval, type Ports } from "./approved-dispatch";
import { isYoutubeUploadRetired } from "../retirement";
import { permanentReservation } from "./reservation";
import type { YoutubeWorkerJob, YoutubeWorkerStore } from "../worker/media-worker";
// Use a dedicated PostgreSQL connection per pass. Never use pool.query across BEGIN/COMMIT.
export type Query = (sql: string, params: unknown[]) => Promise<{
    rows: Record<string, unknown>[];
    rowCount: number | null;
}>;
export type Approved = Approval & {
    postId: string;
};
export interface Host {
    query: Query;
    // Verify signed snapshot independently of the queue, including postId and jobId.
    review: (id: string) => Promise<Approved | null>;
    now: Ports["now"];
    refresh: Ports["refresh"];
    media: Ports["media"];
}
const scope = "payload->>'executor'='EV-OPS-09'";
const kinds = "('youtube-upload-long','youtube-upload-shorts')";
function json(x: unknown) { return typeof x === "string" ? JSON.parse(x) : x; }
function decode(row: Record<string, unknown>): YoutubeWorkerJob {
    return { ...row, payload: json(row.payload) } as YoutubeWorkerJob;
}
async function atomic<T>(q: Query, fn: () => Promise<T>) {
    await q("BEGIN ISOLATION LEVEL SERIALIZABLE", []);
    try {
        const value = await fn();
        await q("COMMIT", []);
        return value;
    }
    catch {
        await q("ROLLBACK", []);
        throw Error("transaction_failed");
    }
}
export async function queuePass(h: Host) {
    const q = h.query;
    const stamp = () => new Date(h.now()).toISOString();
    const report: {
        id: string;
        code: string;
    }[] = [];
    // No automatic resubmission after a crash, even before the first network send.
    const stale = await q(`UPDATE "AiJob" SET status='reconcile_required',"updatedAt"=$1,
      result=$2 WHERE ${scope} AND type IN ${kinds} AND status='running' AND "claimedAt"<$3 RETURNING id`, [stamp(), JSON.stringify({ code: "abandoned_claim" }), new Date(h.now() - 30 * 60000).toISOString()]);
    for (const x of stale.rows)
        report.push({ id: String(x.id), code: "abandoned_claim" });
    if (stale.rows.length) return report;
    let attempts = 0;
    const jobs = await q(`SELECT id FROM "AiJob" WHERE ${scope} AND result IS NULL AND status='queued' AND type IN ${kinds}
        AND "scheduledAt"<=$1 ORDER BY "scheduledAt",id LIMIT 100`, [stamp()]);
    for (const row of jobs.rows) {
        if (attempts >= 10)
            break;
        const id = String(row.id);
        const approval = await h.review(id);
        if (!approval || !approval.postId || approval.jobId !== id) {
            report.push({ id, code: "review_missing" });
            continue;
        }
        const postId = approval.postId;
        const aiJob: YoutubeWorkerStore["aiJob"] = {
            async findFirst() {
                const r = await q('SELECT * FROM "AiJob" WHERE id=$1', [id]);
                return r.rows[0] ? decode(r.rows[0]) : null;
            },
            async update() { throw Error("unconditional_update_refused"); },
            async updateMany({ where, data }) {
                if (where.id !== id)
                    throw Error("identity");
                if (where.status === "queued" && data.status === "running") {
                    const r = await q(`UPDATE "AiJob" SET status='running',"claimedBy"=$1,
                        "claimedAt"=$2,"updatedAt"=$2 WHERE ${scope} AND id=$3 AND type=$4 AND status='queued'
                        AND "scheduledAt"<=$2 AND result IS NULL`, [data.claimedBy, stamp(), id, where.type]);
                    return { count: r.rowCount ?? 0 };
                }
                if (where.status !== "running" || !where.claimedBy)
                    throw Error("owner");
                if (data.status === "queued") {
                    const r = await q(`UPDATE "AiJob" SET status='queued',"claimedAt"=NULL,
                        "claimedBy"=NULL,"updatedAt"=$1 WHERE id=$2 AND status='running'
                        AND "claimedBy"=$3`, [stamp(), id, where.claimedBy]);
                    return { count: r.rowCount ?? 0 };
                }
                return atomic(q, async () => {
                    const at = stamp();
                    const r = await q(`UPDATE "AiJob" SET status=$1,result=$2,"updatedAt"=$3,
                        "completedAt"=$4 WHERE id=$5 AND "claimedBy"=$6 AND type=$7 AND status='running'`, [data.status, JSON.stringify(data.result), at, data.completedAt ? at : null, id, where.claimedBy, where.type]);
                    if (r.rowCount !== 1)
                        throw Error("owner");
                    if (data.status === "completed") {
                        const videoId = json(data.result).receipt.id;
                        const col = approval.kind === "youtube-upload-long" ? '"youtubeVideoId"' : '"shortsVideoId"';
                        const saved = await q(`UPDATE "YouTubePost" SET ${col}=$1,"updatedAt"=$2 WHERE id=$3
                            AND "articleId"=$4 AND ${col} IS NULL AND "scheduledFor"=$5`, [videoId, at, postId, approval.articleId, approval.publishAt]);
                        if (saved.rowCount !== 1)
                            throw Error("receipt_conflict");
                    }
                    return { count: 1 };
                });
            }
        };
        const reserve = permanentReservation(fn => atomic(q, () => fn({
            async lockCurrent(jobId, owner) {
                const current = await h.review(jobId);
                if (!current || current.postId !== postId)
                    return null;
                const r = await q(`SELECT j.payload,p."youtubeVideoId",p."shortsVideoId",p."youtubeUrl",
                    p."shortsVideoUrl",p."shortsUploadUrl",p."uploadStatus" FROM "AiJob" j JOIN "YouTubePost" p ON p.id=$1
                    WHERE j.id=$2 AND j.status='running' AND j."claimedBy"=$3 AND j.type=$4
                    AND j.result IS NULL AND j."scheduledAt"<=$5 AND p."articleId"=$6
                    AND p."scheduledFor"=$7 FOR UPDATE`, [postId, id, owner, current.kind, stamp(), current.articleId, current.publishAt]);
                const x = r.rows[0], data = json(x?.payload);
                if (!x || data?.executor !== "EV-OPS-09" || data?.authorised !== true || data.articleId !== current.articleId ||
                    data.packageFingerprint !== current.packageFingerprint || data.youtubePostId !== postId)
                    return null;
                if (isYoutubeUploadRetired(typeof x.uploadStatus === "string" ? x.uploadStatus : null))
                    return null;
                const prior = current.kind === "youtube-upload-long" ? [x.youtubeVideoId, x.youtubeUrl] :
                    [x.shortsVideoId, x.shortsVideoUrl, x.shortsUploadUrl];
                return { approval: current, existingVideoId: prior.every(v => v === null) ? null : "prior" };
            },
            aiJob: { async create({ data }) {
                    const r = await q(`INSERT INTO "AiJob" (id,type,status,payload,"createdAt","updatedAt","scheduledAt")
                    VALUES ($1,$2,$3,$4,$5,$5,$5)`, [data.id, data.type, data.status, JSON.stringify(data.payload), stamp()]);
                    if (r.rowCount !== 1)
                        throw Error("reservation");
                } }
        })));
        const store = { aiJob, operationalEvent: { async create() { throw Error("unsupported"); } } } as YoutubeWorkerStore;
        const code = await dispatch(id, { store, approved: async (jobId) => {
                const snapshot = await h.review(jobId);
                return snapshot?.postId === postId && snapshot.kind === approval.kind && snapshot.articleId === approval.articleId &&
                    snapshot.publishAt === approval.publishAt ? snapshot : null;
            }, reserve, media: h.media, refresh: h.refresh, now: h.now });
        if (code !== "invalid_approval" && code !== "unapproved")
            attempts++;
        report.push({ id, code });
        if (["reconcile_required", "reservation_blocked", "auth_failed", "wrong_channel"].includes(code))
            break;
    }
    return report;
}
