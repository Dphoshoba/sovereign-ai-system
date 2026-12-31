import { createHash, createPublicKey, generateKeyPairSync, sign } from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { expect, it } from "vitest"
import { REVIEWED_DIRECTOR, verifyPinnedApproval, directorPolicy, reserveOnce, signaturePayload, verifyDirectorSignature } from "../../lib/youtube/demo/oauth-02-authority"

it("keeps live authority unprovisioned", () => {
  expect(directorPolicy()).toBeNull()
})

it("accepts only a signature from the designated signer over the exact binding", () => {
  const signer = generateKeyPairSync("ed25519")
  const other = generateKeyPairSync("ed25519")
  const pem = signer.publicKey.export({ type: "spki", format: "pem" }).toString()
  const digest = "a".repeat(64)
  const payload = signaturePayload(digest)
  const signature = sign(null, payload, signer.privateKey).toString("base64")
  expect(verifyDirectorSignature(digest, signature, pem)).toBe(true)
  expect(verifyDirectorSignature("b".repeat(64), signature, pem)).toBe(false)
  expect(verifyDirectorSignature(digest, sign(null, payload, other.privateKey).toString("base64"), pem)).toBe(false)
  expect(verifyDirectorSignature(digest, null, pem)).toBe(false)
  expect(verifyDirectorSignature(digest, signature, "invalid")).toBe(false)
})

it("retains a reservation even without a ledger and refuses unavailable storage", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ev-02b-"))
  try {
    expect(reserveOnce(root, "one")).toBe(true)
    expect(reserveOnce(root, "one")).toBe(false)
    expect(reserveOnce(root, "two")).toBe(true)
    expect(reserveOnce(path.join(root, "absent"), "three")).toBe(false)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

it("binds the reviewed Windows root and SPKI without activating live authority", () => {
  const key = createPublicKey(REVIEWED_DIRECTOR.publicKeyPem)
  expect(key.asymmetricKeyType).toBe("ed25519")
  const der = key.export({ type: "spki", format: "der" })
  const fingerprint = createHash("sha256").update(der).digest("hex")
  expect(fingerprint).toBe("8d4245a21883575f8de2659a00437e51352b053b07e311b20c21228bc36b7f65")
  expect(REVIEWED_DIRECTOR.fingerprint).toBe(fingerprint)
  expect(Object.isFrozen(REVIEWED_DIRECTOR)).toBe(true)
  expect(REVIEWED_DIRECTOR.reservationRoot).toBe(
    path.win32.join("C:/Users/David/AppData/Local", "EchoesVisions-OAuth02D", "Reservations"),
  )
  expect(directorPolicy()).toBeNull()
})

it("rejects a valid signature from an unrelated disposable test signer", () => {
  const digest = "c".repeat(64)
  const signer = generateKeyPairSync("ed25519")
  const signature = sign(null, signaturePayload(digest), signer.privateKey).toString("base64")
  expect(verifyPinnedApproval(digest, signature)).toBe(false)
  expect(verifyPinnedApproval(digest, null)).toBe(false)
})
