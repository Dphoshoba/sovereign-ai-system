#!/usr/bin/env node
// Offline Director public-key fingerprint helper.
// Reads only a public SPKI PEM. Never generates, reads, or prints a private key.

const { createPublicKey, createHash } = require("node:crypto")
const fs = require("node:fs")

const filePath = process.argv[2]
if (!filePath) {
  console.error("Usage: node scripts/youtube-oauth-02-public-check.js director-public.pem")
  process.exit(2)
}

const text = fs.readFileSync(filePath, "utf8").trim()
if (!/^-----BEGIN PUBLIC KEY-----[\r\n]+[A-Za-z0-9+/=\r\n]+-----END PUBLIC KEY-----$/.test(text)) {
  throw new Error("Expected one public SPKI PEM")
}

const key = createPublicKey(text)
if (key.asymmetricKeyType !== "ed25519") {
  throw new Error("Expected Ed25519")
}

console.log(
  "Director public key SHA-256 (SPKI DER)",
  createHash("sha256").update(key.export({ type: "spki", format: "der" })).digest("hex"),
)
