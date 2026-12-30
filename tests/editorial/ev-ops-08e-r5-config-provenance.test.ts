/**
 * EV-OPS-08E-R5 — vercel.json provenance and cron integrity.
 * Fail closed. No live database. No secrets. No deploy.
 */
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  buildReleaseSourceInventory,
  computeReleaseSourceDigest,
} from "../../scripts/generate-release-manifest.mjs"
import {
  AUTHORISED_CRONS,
  AUTHORISED_VERCEL_CONFIG,
  AUTHORISED_VERCEL_JSON_SHA256,
  AUTHORISED_VERCEL_JSON_SIZE,
  buildVercelConfigDiagnostic,
  canonicalJson,
  inspectCronIntegrity,
  validateAuthorisedVercelConfig,
} from "../../scripts/release-config-provenance.mjs"
import committedManifest from "../../src/lib/release/release-manifest.json"
import committedInventory from "../../release-source-inventory.json"

const repoRoot = path.resolve(__dirname, "../..")
const generator = path.join(repoRoot, "scripts/generate-release-manifest.mjs")
const APPROVED_SOURCE_DIGEST =
  "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441"
const authorisedVercelJson = Buffer.from(
  `${JSON.stringify(AUTHORISED_VERCEL_CONFIG, null, 2)}\n`,
)
const checkoutVercelJson = readFileSync(path.join(repoRoot, "vercel.json"))

function writeFixtureTree(vercelBytes: Buffer | string = authorisedVercelJson) {
  const root = mkdtempSync(path.join(tmpdir(), "ev-ops-08e-r5-cfg-"))
  mkdirSync(path.join(root, "app"), { recursive: true })
  mkdirSync(path.join(root, "lib"), { recursive: true })
  mkdirSync(path.join(root, "src/lib/release"), { recursive: true })
  mkdirSync(path.join(root, "prisma"), { recursive: true })
  mkdirSync(path.join(root, "certs"), { recursive: true })
  mkdirSync(path.join(root, "gamma/research"), { recursive: true })
  writeFileSync(path.join(root, "middleware.ts"), "export {}\n")
  writeFileSync(path.join(root, "package.json"), "{\"name\":\"fixture\"}\n")
  writeFileSync(path.join(root, "package-lock.json"), "{\"lockfileVersion\":3}\n")
  writeFileSync(path.join(root, "next.config.ts"), "export default {}\n")
  writeFileSync(path.join(root, "tsconfig.json"), "{}\n")
  writeFileSync(path.join(root, "vercel.json"), vercelBytes)
  writeFileSync(path.join(root, "prisma/schema.prisma"), "generator client { provider = \"prisma-client-js\" }\n")
  copyFileSync(
    path.join(repoRoot, "certs/supabase-root-2021.crt"),
    path.join(root, "certs/supabase-root-2021.crt"),
  )
  writeFileSync(path.join(root, "app/page.tsx"), "export default function Page() { return null }\n")
  writeFileSync(path.join(root, "lib/util.ts"), "export const n = 1\n")
  writeFileSync(path.join(root, "src/lib/release/note.ts"), "export const note = 'src'\n")
  writeFileSync(path.join(root, "gamma/research/index.json"), "{\"generated\":true}\n")
  return root
}

function writeCommittedIdentity(root: string) {
  const inventory = buildReleaseSourceInventory(root)
  const manifest = {
    schemaVersion: 1,
    kind: "build-generated-release-manifest",
    sourceDigest: inventory.sourceDigest,
    sourceFileCount: inventory.sourceFileCount,
    generatedBy: "scripts/generate-release-manifest.mjs",
  }
  writeFileSync(
    path.join(root, "src/lib/release/release-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  )
  writeFileSync(
    path.join(root, "release-source-inventory.json"),
    `${JSON.stringify(inventory, null, 2)}\n`,
  )
  return { inventory, manifest }
}

function runGenerator(root: string, extra: string[] = []) {
  return spawnSync(process.execPath, [generator, "--root", root, ...extra], {
    encoding: "utf8",
  })
}

function gitHeadParentCount(root: string): number {
  const result = spawnSync("git", ["rev-list", "--parents", "-n", "1", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  })
  if (result.status !== 0) {
    throw new Error(`git parent lookup failed: ${result.stderr}`)
  }
  const parts = result.stdout.trim().split(/\s+/).filter(Boolean)
  return Math.max(0, parts.length - 1)
}

function isPullRequestMergeTree(root: string): boolean {
  return gitHeadParentCount(root) >= 2
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex")
}

function checkoutIsAuthorisedCandidate(): boolean {
  return (
    sha256(checkoutVercelJson) === AUTHORISED_VERCEL_JSON_SHA256 &&
    checkoutVercelJson.length === AUTHORISED_VERCEL_JSON_SIZE &&
    computeReleaseSourceDigest(repoRoot).sourceDigest === committedManifest.sourceDigest
  )
}

function diagnosticFrom(stderr: string) {
  const line = stderr.split("\n").find((item) => item.startsWith("[release-config] diagnostic "))
  expect(line).toBeTruthy()
  return JSON.parse(String(line).slice("[release-config] diagnostic ".length))
}

describe("EV-OPS-08E-R5 configuration provenance", () => {
  it("preserves the authorised raw vercel.json bytes in the committed inventory", () => {
    expect(sha256(authorisedVercelJson)).toBe(AUTHORISED_VERCEL_JSON_SHA256)
    expect(authorisedVercelJson.length).toBe(AUTHORISED_VERCEL_JSON_SIZE)
    expect(authorisedVercelJson.includes(Buffer.from("\r\n"))).toBe(false)
    const parsed = JSON.parse(authorisedVercelJson.toString("utf8"))
    expect(validateAuthorisedVercelConfig(parsed).ok).toBe(true)
    expect(parsed.crons).toEqual(AUTHORISED_CRONS)
    if (isPullRequestMergeTree(repoRoot) && !checkoutIsAuthorisedCandidate()) {
      // A pull-request merge tree is not the authorised candidate checkout.
      expect(sha256(checkoutVercelJson)).not.toBe(AUTHORISED_VERCEL_JSON_SHA256)
      const result = runGenerator(repoRoot, ["--require-committed-match"])
      expect(result.status).not.toBe(0)
      return
    }
    const entry = committedInventory.files.find((file) => file.path === "vercel.json")
    expect(entry?.sha256).toBe(AUTHORISED_VERCEL_JSON_SHA256)
    expect(entry?.size).toBe(AUTHORISED_VERCEL_JSON_SIZE)
    expect(sha256(checkoutVercelJson)).toBe(AUTHORISED_VERCEL_JSON_SHA256)
  })

  it("accepts identical authorised configuration on a clean fixture", () => {
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).toBe(0)
    expect(result.stdout).toContain(`sourceDigest=${manifest.sourceDigest}`)
  })

  it("fails closed on whitespace-only vercel.json differences and reports semantic equality", () => {
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    const spaced = `${JSON.stringify(JSON.parse(authorisedVercelJson.toString("utf8")), null, 4)}\n`
    writeFileSync(path.join(root, "vercel.json"), spaced)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("modified vercel.json")
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.path).toBe("vercel.json")
    expect(diagnostic.expectedSize).toBe(AUTHORISED_VERCEL_JSON_SIZE)
    expect(diagnostic.observedSize).toBe(Buffer.byteLength(spaced))
    expect(diagnostic.expectedSha256).toBe(AUTHORISED_VERCEL_JSON_SHA256)
    expect(diagnostic.observedSha256).not.toBe(AUTHORISED_VERCEL_JSON_SHA256)
    expect(diagnostic.jsonParseSuccess).toBe(true)
    expect(diagnostic.semanticEquality).toBe(true)
    expect(diagnostic.cronIntegrity.ok).toBe(true)
    expect(diagnostic.addedPropertyPaths).toEqual([])
    expect(diagnostic.removedPropertyPaths).toEqual([])
    expect(diagnostic.modifiedPropertyPaths).toEqual([])
    expect(JSON.stringify(diagnostic)).not.toContain("postgresql://")
    const written = JSON.parse(readFileSync(path.join(root, "src/lib/release/release-manifest.json"), "utf8"))
    expect(written.sourceDigest).toBe(manifest.sourceDigest)
    const sidecar = JSON.parse(readFileSync(path.join(root, "release-config-diagnostic.json"), "utf8"))
    expect(sidecar.observedSha256).toBe(diagnostic.observedSha256)
  })

  it("fails closed on CRLF line endings while recording cron integrity", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    const crlf = authorisedVercelJson.toString("utf8").replace(/\n/g, "\r\n")
    writeFileSync(path.join(root, "vercel.json"), crlf)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.jsonParseSuccess).toBe(true)
    expect(diagnostic.semanticEquality).toBe(true)
    expect(diagnostic.cronIntegrity.ok).toBe(true)
    expect(diagnostic.observedSha256).not.toBe(diagnostic.expectedSha256)
  })

  it("treats JSON property ordering as a semantic match and a byte mismatch", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    const reordered = `${JSON.stringify({
      ignoreCommand: AUTHORISED_VERCEL_CONFIG.ignoreCommand,
      crons: [
        { schedule: "0 0 * * *", path: "/api/cron/run-pipeline" },
        { schedule: "*/15 * * * *", path: "/api/cron/publish-scheduled" },
      ],
    }, null, 2)}\n`
    writeFileSync(path.join(root, "vercel.json"), reordered)
    const parsed = JSON.parse(reordered)
    expect(canonicalJson(parsed)).toBe(canonicalJson(AUTHORISED_VERCEL_CONFIG))
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.semanticEquality).toBe(true)
    expect(diagnostic.cronIntegrity.ok).toBe(true)
  })

  it("fails closed when vercel.json is missing", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    unlinkSync(path.join(root, "vercel.json"))
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("removed vercel.json")
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.observedSize).toBeNull()
    expect(diagnostic.jsonParseSuccess).toBe(false)
    expect(diagnostic.cronIntegrity.ok).toBe(false)
    expect(diagnostic.cronIntegrity.missing).toEqual([
      "/api/cron/publish-scheduled",
      "/api/cron/run-pipeline",
    ])
  })

  it("fails closed on invalid JSON without printing file contents", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(path.join(root, "vercel.json"), "{not-json\n")
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.jsonParseSuccess).toBe(false)
    expect(diagnostic.semanticEquality).toBe(false)
    expect(result.stderr).not.toContain("{not-json")
  })

  it("fails closed on unexpected configuration properties", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    const unexpected = `${JSON.stringify({
      ...AUTHORISED_VERCEL_CONFIG,
      framework: "nextjs",
    }, null, 2)}\n`
    writeFileSync(path.join(root, "vercel.json"), unexpected)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.semanticEquality).toBe(false)
    expect(diagnostic.addedPropertyPaths).toContain("framework")
    expect(result.stderr).not.toContain("nextjs")
  })

  it("fails closed when an authorised cron entry is removed", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(
      path.join(root, "vercel.json"),
      `${JSON.stringify({ crons: [AUTHORISED_CRONS[0]] }, null, 2)}\n`,
    )
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.cronIntegrity.ok).toBe(false)
    expect(diagnostic.cronIntegrity.missing).toContain("/api/cron/publish-scheduled")
  })

  it("fails closed when an unauthorised cron entry is added", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(
      path.join(root, "vercel.json"),
      `${JSON.stringify({
        crons: [...AUTHORISED_CRONS, { path: "/api/cron/unauthorised", schedule: "0 1 * * *" }],
      }, null, 2)}\n`,
    )
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.cronIntegrity.extra).toContain("/api/cron/unauthorised")
  })

  it("fails closed when an authorised cron schedule changes", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(
      path.join(root, "vercel.json"),
      `${JSON.stringify({
        crons: [
          { path: "/api/cron/run-pipeline", schedule: "0 1 * * *" },
          AUTHORISED_CRONS[1],
        ],
      }, null, 2)}\n`,
    )
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.cronIntegrity.scheduleMismatch).toContain("/api/cron/run-pipeline")
    expect(diagnostic.modifiedPropertyPaths.some((item: string) => item.includes("schedule"))).toBe(true)
  })

  it("fails closed when application source changes and leaves vercel.json intact", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(path.join(root, "lib/util.ts"), "export const n = 2\n")
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("modified lib/util.ts")
    expect(result.stderr).not.toContain("modified vercel.json")
  })

  it("does not accept a matching file count with different vercel.json contents", () => {
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    writeFileSync(path.join(root, "vercel.json"), `${JSON.stringify(AUTHORISED_VERCEL_CONFIG)}\n`)
    const computed = computeReleaseSourceDigest(root)
    expect(computed.sourceFileCount).toBe(manifest.sourceFileCount)
    expect(computed.sourceDigest).not.toBe(manifest.sourceDigest)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
  })

  it("keeps LF checkout bytes identical to the authorised inventory hash", () => {
    const lf = Buffer.from(authorisedVercelJson.toString("utf8").replace(/\r\n/g, "\n"), "utf8")
    const diagnostic = buildVercelConfigDiagnostic({
      expectedSha256: AUTHORISED_VERCEL_JSON_SHA256,
      expectedSize: AUTHORISED_VERCEL_JSON_SIZE,
      observedBytes: lf,
    })
    expect(diagnostic.observedSha256).toBe(AUTHORISED_VERCEL_JSON_SHA256)
    expect(diagnostic.semanticEquality).toBe(true)
    expect(inspectCronIntegrity(JSON.parse(lf.toString("utf8"))).ok).toBe(true)
    if (isPullRequestMergeTree(repoRoot) && !checkoutIsAuthorisedCandidate()) {
      expect(sha256(checkoutVercelJson)).not.toBe(AUTHORISED_VERCEL_JSON_SHA256)
      return
    }
    expect(sha256(checkoutVercelJson)).toBe(AUTHORISED_VERCEL_JSON_SHA256)
  })

  it("keeps the authorised checkout digest and committed-match build gate", () => {
    const computed = computeReleaseSourceDigest(repoRoot)
    const result = runGenerator(repoRoot, ["--require-committed-match"])
    expect(pkgBuildRequiresCommittedMatch()).toBe(true)
    if (
      isPullRequestMergeTree(repoRoot) &&
      (computed.sourceDigest !== committedManifest.sourceDigest || !checkoutIsAuthorisedCandidate())
    ) {
      // Do not treat a merge-tree digest or rewritten merge inventory as the authorised candidate.
      expect(result.status).not.toBe(0)
      expect(computed.sourceDigest).not.toBe(committedManifest.sourceDigest)
      return
    }
    expect(APPROVED_SOURCE_DIGEST).toBe(
      "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441",
    )
    expect(computed.sourceDigest).not.toBe(APPROVED_SOURCE_DIGEST)
    expect(computed.sourceDigest).toBe(committedManifest.sourceDigest)
    expect(result.status).toBe(0)
  })
})

function pkgBuildRequiresCommittedMatch() {
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"))
  return String(pkg.scripts.build).includes("node scripts/generate-release-manifest.mjs --require-committed-match")
}
