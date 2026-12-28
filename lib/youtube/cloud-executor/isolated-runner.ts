import { queuePass, type Query } from "./queue-pass";
import { provider } from "./scheduled-provider";
import { signedReview, type Envelope } from "./signed-review";
import { stagedReader } from "./staged-reader";
import type { Receipt } from "./approved-dispatch";
// The host must supply all dependencies. No CLI, ambient credentials or automatic scheduling.
export async function isolatedPass(input: {
    query: Query;
    readCurrent: (id: string) => Promise<Envelope | null>;
    load: Parameters<typeof provider>[1];
    signObject: (key: string) => Promise<string>;
    origin: string;
    maxBytes: number;
    googleRequest: typeof fetch;
    storageRequest: typeof fetch;
}) {
    const now = () => Date.now();
    return queuePass({
        query: input.query, now,
        review: signedReview(input.readCurrent, now),
        refresh: provider(input.googleRequest, input.load, now),
        media: stagedReader(input.origin, input.signObject, input.storageRequest, input.maxBytes)
    });
}
// Classify a fresh videos.list observation independently of upload acknowledgement.
export function observe(r: Receipt, v: {
    id: string;
    snippet: {
        channelId: string;
    };
    status: {
        privacyStatus: string;
        publishAt?: string;
        uploadStatus: string;
    };
} | null, now: number) {
    if (!v || !Number.isFinite(now) || !Number.isFinite(Date.parse(r.publishAt)) ||
        r.channelId !== "UCmbd1bGgHpnV7RNXd6qG5hg" || r.privacyStatus !== "private" ||
        v.id !== r.id || v.snippet?.channelId !== r.channelId || !v.status)
        return "reconcile_required";
    const s = v.status;
    if (["failed", "rejected", "deleted"].includes(s.uploadStatus))
        return "provider_failure";
    if (s.privacyStatus === "public")
        return now >= Date.parse(r.publishAt) && s.uploadStatus === "processed"
            ? "public_observed" : "reconcile_required";
    if (s.privacyStatus !== "private" || now >= Date.parse(r.publishAt) ||
        Date.parse(s.publishAt || "") !== Date.parse(r.publishAt))
        return "reconcile_required";
    return s.uploadStatus === "processed" ? "scheduled_processed" : s.uploadStatus === "uploaded" ? "processing" : "reconcile_required";
}
