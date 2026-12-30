/**
 * EV-OPS-08E-R6 — fail-closed vercel.json provenance after the R5.2 diagnostic build.
 * The reconstructed historical failed-build bytes are classified and rejected.
 * No live database. No secrets. No deploy.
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
  HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256,
  HISTORICAL_FAILED_BUILD_VERCEL_JSON_SIZE,
  TRANSFORMATION_ACCEPTANCE,
  buildVercelConfigDiagnostic,
  findDuplicateJsonPropertyPaths,
  inspectCheckoutVercelConfig,
  validateAuthorisedVercelConfig,
} from "../../scripts/release-config-provenance.mjs"
import committedManifest from "../../src/lib/release/release-manifest.json"

const repoRoot = path.resolve(__dirname, "../..")
const generator = path.join(repoRoot, "scripts/generate-release-manifest.mjs")
const APPROVED_SOURCE_DIGEST =
  "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441"
const authorisedVercelJson = Buffer.from(
  `${JSON.stringify(AUTHORISED_VERCEL_CONFIG, null, 2)}\n`,
)
const historicalFailedBuildVercelJson = Buffer.from(
  '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":2}\n',
)

function writeFixtureTree(vercelBytes: Buffer | string = authorisedVercelJson) {
  const root = mkdtempSync(path.join(tmpdir(), "ev-ops-08e-r6-cfg-"))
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

function diagnosticFrom(stderr: string) {
  const line = stderr.split("\n").find((item) => item.startsWith("[release-config] diagnostic "))
  expect(line).toBeTruthy()
  return JSON.parse(String(line).slice("[release-config] diagnostic ".length))
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex")
}

describe("EV-OPS-08E-R6 configuration provenance", () => {
  it("keeps the authorised checkout digest and accepts the original configuration", () => {
    expect(sha256(authorisedVercelJson)).toBe(AUTHORISED_VERCEL_JSON_SHA256)
    expect(authorisedVercelJson.length).toBe(AUTHORISED_VERCEL_JSON_SIZE)
    expect(validateAuthorisedVercelConfig(AUTHORISED_VERCEL_CONFIG).ok).toBe(true)
    const computed = computeReleaseSourceDigest(repoRoot)
    expect(APPROVED_SOURCE_DIGEST).toBe(
      "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441",
    )
    expect(computed.sourceDigest).not.toBe(APPROVED_SOURCE_DIGEST)
    expect(computed.sourceDigest).toBe(committedManifest.sourceDigest)
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).toBe(0)
    const inspection = inspectCheckoutVercelConfig(root)
    expect(inspection.byteMatch).toBe(true)
    expect(inspection.validation.ok).toBe(true)
    expect(inspection.diagnostic.observedByteClass).toBe("AUTHORISED")
    expect(inspection.diagnostic.transformationAcceptance).toBe(TRANSFORMATION_ACCEPTANCE)
  })

  it("classifies the reconstructed R5.2 build bytes and still fails closed before compilation", () => {
    expect(historicalFailedBuildVercelJson.length).toBe(HISTORICAL_FAILED_BUILD_VERCEL_JSON_SIZE)
    expect(sha256(historicalFailedBuildVercelJson)).toBe(HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256)
    const parsed = JSON.parse(historicalFailedBuildVercelJson.toString("utf8"))
    expect(parsed.name).toBe("sovereign-ai-executive")
    expect(parsed.version).toBe(2)
    expect(typeof parsed.version).toBe("number")
    expect(validateAuthorisedVercelConfig(parsed).ok).toBe(false)
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    writeFileSync(path.join(root, "vercel.json"), historicalFailedBuildVercelJson)
    const computed = computeReleaseSourceDigest(root)
    expect(computed.sourceFileCount).toBe(manifest.sourceFileCount)
    expect(computed.sourceDigest).not.toBe(manifest.sourceDigest)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("modified vercel.json")
    expect(result.stderr).not.toContain("next build")
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.observedSize).toBe(178)
    expect(diagnostic.observedSha256).toBe(HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256)
    expect(diagnostic.jsonParseSuccess).toBe(true)
    expect(diagnostic.semanticEquality).toBe(false)
    expect(diagnostic.addedPropertyPaths).toEqual(["name", "version"])
    expect(diagnostic.removedPropertyPaths).toEqual(["ignoreCommand"])
    expect(diagnostic.modifiedPropertyPaths).toEqual([])
    expect(diagnostic.cronIntegrity.ok).toBe(true)
    expect(diagnostic.observedByteClass).toBe("HISTORICAL_FAILED_BUILD_BYTES")
    expect(diagnostic.transformationAcceptance).toBe("NOT_ESTABLISHED")
    expect(JSON.stringify(diagnostic)).not.toContain("sovereign-ai-executive")
    const written = JSON.parse(readFileSync(path.join(root, "src/lib/release/release-manifest.json"), "utf8"))
    expect(written.sourceDigest).toBe(manifest.sourceDigest)
  })

  it("fails closed on an unexpected name value", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    const unexpected = Buffer.from(
      '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"other-project","version":2}\n',
    )
    writeFileSync(path.join(root, "vercel.json"), unexpected)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.addedPropertyPaths).toContain("name")
    expect(diagnostic.observedByteClass).toBe("OTHER")
    expect(diagnostic.transformationAcceptance).toBe("NOT_ESTABLISHED")
    expect(result.stderr).not.toContain("other-project")
  })

  it("fails closed on an unexpected version value or type", () => {
    for (const versionLiteral of ["3", "\"2\"", "true"]) {
      const root = writeFixtureTree()
      writeCommittedIdentity(root)
      const unexpected = Buffer.from(
        `{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":${versionLiteral}}\n`,
      )
      writeFileSync(path.join(root, "vercel.json"), unexpected)
      const result = runGenerator(root, ["--require-committed-match"])
      expect(result.status).not.toBe(0)
      const diagnostic = diagnosticFrom(result.stderr)
      expect(diagnostic.addedPropertyPaths).toContain("version")
      expect(diagnostic.observedByteClass).toBe("OTHER")
    }
  })

  it("fails closed on an additional unknown property", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(
      path.join(root, "vercel.json"),
      `${JSON.stringify({ ...AUTHORISED_VERCEL_CONFIG, framework: "nextjs" }, null, 2)}\n`,
    )
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.addedPropertyPaths).toContain("framework")
    expect(result.stderr).not.toContain("nextjs")
  })

  it("fails closed when an original property is removed", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(path.join(root, "vercel.json"), "{}\n")
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.removedPropertyPaths).toContain("crons")
  })

  it("fails closed when an original cron property is modified", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(
      path.join(root, "vercel.json"),
      `${JSON.stringify({
        crons: [
          { path: "/api/cron/run-pipeline", schedule: "0 0 * * *", timezone: "UTC" },
          AUTHORISED_CRONS[1],
        ],
      }, null, 2)}\n`,
    )
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.addedPropertyPaths.some((item: string) => item.includes("timezone"))).toBe(true)
  })

  it("fails closed on modified cron schedules and routes", () => {
    const scheduleRoot = writeFixtureTree()
    writeCommittedIdentity(scheduleRoot)
    writeFileSync(
      path.join(scheduleRoot, "vercel.json"),
      `${JSON.stringify({
        crons: [
          { path: "/api/cron/run-pipeline", schedule: "0 1 * * *" },
          AUTHORISED_CRONS[1],
        ],
      }, null, 2)}\n`,
    )
    const scheduleResult = runGenerator(scheduleRoot, ["--require-committed-match"])
    expect(scheduleResult.status).not.toBe(0)
    expect(diagnosticFrom(scheduleResult.stderr).cronIntegrity.scheduleMismatch).toContain(
      "/api/cron/run-pipeline",
    )

    const routeRoot = writeFixtureTree()
    writeCommittedIdentity(routeRoot)
    writeFileSync(
      path.join(routeRoot, "vercel.json"),
      `${JSON.stringify({
        crons: [
          { path: "/api/cron/other-route", schedule: "0 0 * * *" },
          AUTHORISED_CRONS[1],
        ],
      }, null, 2)}\n`,
    )
    const routeResult = runGenerator(routeRoot, ["--require-committed-match"])
    expect(routeResult.status).not.toBe(0)
    const routeDiagnostic = diagnosticFrom(routeResult.stderr)
    expect(routeDiagnostic.cronIntegrity.missing).toContain("/api/cron/run-pipeline")
    expect(routeDiagnostic.cronIntegrity.extra).toContain("/api/cron/other-route")
  })

  it("fails closed on missing, additional, and duplicate cron entries", () => {
    const missingRoot = writeFixtureTree()
    writeCommittedIdentity(missingRoot)
    writeFileSync(
      path.join(missingRoot, "vercel.json"),
      `${JSON.stringify({ crons: [AUTHORISED_CRONS[0]] }, null, 2)}\n`,
    )
    expect(runGenerator(missingRoot, ["--require-committed-match"]).status).not.toBe(0)

    const extraRoot = writeFixtureTree()
    writeCommittedIdentity(extraRoot)
    writeFileSync(
      path.join(extraRoot, "vercel.json"),
      `${JSON.stringify({
        crons: [...AUTHORISED_CRONS, { path: "/api/cron/unauthorised", schedule: "0 1 * * *" }],
      }, null, 2)}\n`,
    )
    const extra = runGenerator(extraRoot, ["--require-committed-match"])
    expect(extra.status).not.toBe(0)
    expect(diagnosticFrom(extra.stderr).cronIntegrity.extra).toContain("/api/cron/unauthorised")

    const duplicateRoot = writeFixtureTree()
    writeCommittedIdentity(duplicateRoot)
    writeFileSync(
      path.join(duplicateRoot, "vercel.json"),
      `${JSON.stringify({
        crons: [AUTHORISED_CRONS[0], AUTHORISED_CRONS[0], AUTHORISED_CRONS[1]],
      }, null, 2)}\n`,
    )
    const duplicate = runGenerator(duplicateRoot, ["--require-committed-match"])
    expect(duplicate.status).not.toBe(0)
    expect(diagnosticFrom(duplicate.stderr).cronIntegrity.duplicate).toContain("/api/cron/run-pipeline")
  })

  it("fails closed on invalid JSON and duplicate JSON property names", () => {
    const invalidRoot = writeFixtureTree()
    writeCommittedIdentity(invalidRoot)
    writeFileSync(path.join(invalidRoot, "vercel.json"), "{not-json\n")
    const invalid = runGenerator(invalidRoot, ["--require-committed-match"])
    expect(invalid.status).not.toBe(0)
    expect(diagnosticFrom(invalid.stderr).jsonParseSuccess).toBe(false)
    expect(invalid.stderr).not.toContain("{not-json")

    const duplicateBytes = Buffer.from(
      '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"ignoreCommand":"node scripts/vercel-ignore-build.mjs","crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}]}\n',
    )
    const scan = findDuplicateJsonPropertyPaths(duplicateBytes)
    expect(scan.ok).toBe(true)
    expect(scan.duplicates).toContain("crons")
    const duplicateRoot = writeFixtureTree()
    writeCommittedIdentity(duplicateRoot)
    writeFileSync(path.join(duplicateRoot, "vercel.json"), duplicateBytes)
    const duplicate = runGenerator(duplicateRoot, ["--require-committed-match"])
    expect(duplicate.status).not.toBe(0)
    const diagnostic = diagnosticFrom(duplicate.stderr)
    expect(diagnostic.jsonParseSuccess).toBe(true)
    expect(diagnostic.duplicatePropertyPaths).toContain("crons")
    expect(diagnostic.semanticEquality).toBe(true)
  })

  it("fails closed on unexpected source-file changes, missing files, and additional files", () => {
    const modifiedRoot = writeFixtureTree()
    writeCommittedIdentity(modifiedRoot)
    writeFileSync(path.join(modifiedRoot, "lib/util.ts"), "export const n = 2\n")
    const modified = runGenerator(modifiedRoot, ["--require-committed-match"])
    expect(modified.status).not.toBe(0)
    expect(modified.stderr).toContain("modified lib/util.ts")

    const missingRoot = writeFixtureTree()
    writeCommittedIdentity(missingRoot)
    unlinkSync(path.join(missingRoot, "lib/util.ts"))
    const missing = runGenerator(missingRoot, ["--require-committed-match"])
    expect(missing.status).not.toBe(0)
    expect(missing.stderr).toContain("removed lib/util.ts")

    const addedRoot = writeFixtureTree()
    writeCommittedIdentity(addedRoot)
    writeFileSync(path.join(addedRoot, "src/lib/release/unexpected.ts"), "export const extra = true\n")
    const added = runGenerator(addedRoot, ["--require-committed-match"])
    expect(added.status).not.toBe(0)
    expect(added.stderr).toContain("added src/lib/release/unexpected.ts")
  })

  it("fails closed on an incorrect committed manifest or inventory", () => {
    const manifestRoot = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(manifestRoot)
    writeFileSync(
      path.join(manifestRoot, "src/lib/release/release-manifest.json"),
      `${JSON.stringify({ ...manifest, sourceDigest: "d".repeat(64) }, null, 2)}\n`,
    )
    const manifestResult = runGenerator(manifestRoot, ["--require-committed-match"])
    expect(manifestResult.status).not.toBe(0)
    const written = JSON.parse(
      readFileSync(path.join(manifestRoot, "src/lib/release/release-manifest.json"), "utf8"),
    )
    expect(written.sourceDigest).toBe("d".repeat(64))

    const inventoryRoot = writeFixtureTree()
    const identity = writeCommittedIdentity(inventoryRoot)
    writeFileSync(
      path.join(inventoryRoot, "release-source-inventory.json"),
      `${JSON.stringify({
        ...identity.inventory,
        files: identity.inventory.files.map((file) =>
          file.path === "vercel.json" ? { ...file, sha256: "e".repeat(64) } : file,
        ),
      }, null, 2)}\n`,
    )
    writeFileSync(
      path.join(inventoryRoot, "vercel.json"),
      `${JSON.stringify(AUTHORISED_VERCEL_CONFIG)}\n`,
    )
    const inventoryResult = runGenerator(inventoryRoot, ["--require-committed-match"])
    expect(inventoryResult.status).not.toBe(0)
  })

  it("records sanitised diagnostics for the authorised bytes without configuration values", () => {
    const diagnostic = buildVercelConfigDiagnostic({
      expectedSha256: AUTHORISED_VERCEL_JSON_SHA256,
      expectedSize: AUTHORISED_VERCEL_JSON_SIZE,
      observedBytes: authorisedVercelJson,
    })
    expect(diagnostic.observedByteClass).toBe("AUTHORISED")
    expect(diagnostic.duplicatePropertyPaths).toEqual([])
    expect(diagnostic.transformationAcceptance).toBe("NOT_ESTABLISHED")
    expect(JSON.stringify(diagnostic)).not.toContain("/api/cron/run-pipeline")
  })
})
