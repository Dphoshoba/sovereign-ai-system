import { createPublicKey, verify } from "node:crypto";
import type { Approved, Host } from "./queue-pass";
// Distinct domain from the unscheduled private demo. No signing code in the runner.
const director = createPublicKey(`-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAzhPk7wo4ApstcxhUssw9O3IG3I/rgr7HVcD14hmWuvo=
-----END PUBLIC KEY-----`);
// EV-R11 media attestation shares the pinned Director key under its own domain.
export function verifyDirectorMediaAttestation(fields: readonly (string | number)[], signature: unknown): boolean {
    if (typeof signature !== "string")
        return false;
    const bytes = Buffer.from(signature, "base64");
    const message = Buffer.from("EV-R11/media-attestation/v1\n" + JSON.stringify(fields));
    return bytes.length === 64 && bytes.toString("base64") === signature && verify(null, message, director, bytes);
}
export interface Envelope {
    approval: Approved;
    validFrom: string;
    validUntil: string;
    signature: string;
}
export function signedReview(readCurrent: (id: string) => Promise<Envelope | null>, now: () => number): Host["review"] {
    return async (id) => {
        const record = await readCurrent(id);
        if (!record)
            return null;
        const { approval: a, validFrom, validUntil, signature } = record;
        const t = now();
        if (!a || a.jobId !== id || !(Date.parse(validFrom) <= t && t < Date.parse(validUntil)) ||
            Date.parse(validUntil) > Date.parse(a.publishAt) || typeof signature !== "string")
            return null;
        const fields = [id, a.postId, a.articleId, a.kind, a.channelId, a.packageFingerprint, a.objectKey,
            a.approvedSha256, a.title, a.description, a.publishAt, validFrom, validUntil];
        if (fields.some(x => typeof x !== "string") || !a.postId || !a.articleId || !a.title.trim())
            return null;
        const message = Buffer.from("EV-OPS-09/private-then-public/v1\n" + JSON.stringify(fields));
        const bytes = Buffer.from(signature, "base64");
        if (bytes.length !== 64 || bytes.toString("base64") !== signature || !verify(null, message, director, bytes))
            return null;
        return Object.freeze({ ...a });
    };
}
