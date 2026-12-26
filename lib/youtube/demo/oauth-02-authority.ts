import { createHash, createPublicKey, verify } from "node:crypto"
import fs from "node:fs"
import path from "node:path"

// Provision only by separate review. Never trust a key or directory from a request.
export type DirectorPolicy = { publicKeyPem: string; reservationRoot: string }
export function directorPolicy(): DirectorPolicy | null {
  return null
}

export function signaturePayload(digest: string): Buffer {
  return Buffer.from("EV-OPS-OAUTH-02B/private-unscheduled/v1\n" + digest, "utf8")
}

export function verifyDirectorSignature(
  digest: string, signature: unknown, publicKeyPem: string,
): boolean {
  if (!/^[a-f0-9]{64}$/.test(digest) || typeof signature !== "string") return false
  try {
    const bytes = Buffer.from(signature, "base64")
    if (bytes.length !== 64 || bytes.toString("base64") !== signature) return false
    const key = createPublicKey(publicKeyPem)
    return key.asymmetricKeyType === "ed25519" &&
      verify(null, signaturePayload(digest), key, bytes)
  } catch {
    return false
  }
}

// A permanent marker is authoritative even after a crash or lost JSON report.
// The root must already exist on a local filesystem supporting exclusive creation.
export function reserveOnce(root: string, id: string): boolean {
  if (!path.isAbsolute(root) || !id.trim()) return false
  const name = createHash("sha256").update(id).digest("hex")
  try {
    if (!fs.lstatSync(root).isDirectory()) return false
    const fd = fs.openSync(path.join(root, ".ev-oauth-02-" + name + ".used"), "wx", 0o600)
    try {
      fs.fsyncSync(fd)
    } finally {
      fs.closeSync(fd)
    }
    return true
  } catch {
    return false
  }
}
