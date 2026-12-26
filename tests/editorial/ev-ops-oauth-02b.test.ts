import { generateKeyPairSync, sign } from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { expect, it } from "vitest"
import { directorPolicy, reserveOnce, signaturePayload, verifyDirectorSignature } from "../../lib/youtube/demo/oauth-02-authority"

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
