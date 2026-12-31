import { createHash, createPublicKey, verify } from "node:crypto"
import fs from "node:fs"
import path from "node:path"

// Provision only by separate review. Never trust a key or directory from a request.
export type DirectorPolicy = { publicKeyPem: string; reservationRoot: string }
// Offline review only. Pin both values together, independently of the live gate.
export const REVIEWED_DIRECTOR = Object.freeze({
  publicKeyPem: `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAzhPk7wo4ApstcxhUssw9O3IG3I/rgr7HVcD14hmWuvo=
-----END PUBLIC KEY-----`,
  reservationRoot: String.raw`C:\Users\David\AppData\Local\EchoesVisions-OAuth02D\Reservations`,
  fingerprint: "8d4245a21883575f8de2659a00437e51352b053b07e311b20c21228bc36b7f65",
})

export function verifyPinnedApproval(digest: string, signature: unknown): boolean {
  const { publicKeyPem, fingerprint } = REVIEWED_DIRECTOR
  try {
    const der = createPublicKey(publicKeyPem).export({ type: "spki", format: "der" })
    return createHash("sha256").update(der).digest("hex") === fingerprint &&
      verifyDirectorSignature(digest, signature, publicKeyPem)
  } catch {
    return false
  }
}

// Even a valid signature cannot activate the operator policy during 02E.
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
