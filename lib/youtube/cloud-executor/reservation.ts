import { createHash } from "node:crypto";
import type { Approval, Ports } from "./approved-dispatch";
// Host supplies a serializable transaction. Lock and re-read the Director
// snapshot and running job in that transaction. Use an existing unique AiJob
// primary key for the tombstone. No schema migration or credential access.
interface Transaction {
    lockCurrent: (jobId: string, owner: string) => Promise<{
        approval: Approval;
        existingVideoId: string | null;
    } | null>;
    aiJob: {
        create: (input: {
            data: {
                id: string;
                type: string;
                status: string;
                payload: Record<string, string>;
            };
        }) => Promise<unknown>;
    };
}
export function permanentReservation(serializable: (fn: (tx: Transaction) => Promise<boolean>) => Promise<boolean>): Ports["reserve"] {
    return async (key, a, owner) => serializable(async (tx) => {
        const current = await tx.lockCurrent(a.jobId, owner);
        if (!current || current.existingVideoId !== null ||
            Object.keys(a).some(k => a[k as keyof Approval] !== current.approval[k as keyof Approval]))
            return false;
        for (const identity of [key, JSON.stringify([a.channelId, a.kind, a.articleId, a.packageFingerprint])]) {
            const id = "ev09-" + createHash("sha256").update(identity).digest("hex");
            await tx.aiJob.create({ data: { id, type: "ev09-reservation", status: "reserved",
                    payload: { jobId: a.jobId, owner, approvedSha256: a.approvedSha256 } } });
        }
        return true;
    });
}
