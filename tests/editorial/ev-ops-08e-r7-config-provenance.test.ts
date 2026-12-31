/**
 * EV-OPS-08E-R7 — serializer fingerprint and proposed effective-configuration contract.
 * The reconstructed historical document is classified. It is not accepted by the release gate.
 * No live database. No secrets. No deploy.
 */
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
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
  AUTHORISED_VERCEL_CONFIG,
  AUTHORISED_VERCEL_JSON_SHA256,
  HISTORICAL_CRON_ONLY_VERCEL_JSON_BYTES,
  HISTORICAL_FAILED_BUILD_VERCEL_JSON_BYTES,
  HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256,
  HISTORICAL_FAILED_BUILD_VERCEL_JSON_SIZE,
  HISTORICAL_SERIALIZER_FINGERPRINT,
  PROPOSED_CONTRACT_ADOPTION,
  TRANSFORMATION_ACCEPTANCE,
  TRANSFORMATION_STAGE,
  WRITING_COMPONENT,
  buildVercelConfigDiagnostic,
  classifySerializerFingerprint,
  evaluateProposedEffectiveConfigContract,
  inspectCheckoutVercelConfig,
  reconstructCompactAppendNameVersion,
} from "../../scripts/release-config-provenance.mjs"
import committedManifest from "../../src/lib/release/release-manifest.json"

const repoRoot = path.resolve(__dirname, "../..")
const generator = path.join(repoRoot, "scripts/generate-release-manifest.mjs")
const APPROVED_SOURCE_DIGEST =
  "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441"
const authorisedVercelJson = Buffer.from(
  `${JSON.stringify(AUTHORISED_VERCEL_CONFIG, null, 2)}\n`,
)
const historicalFailedBuildVercelJson = Buffer.from(HISTORICAL_FAILED_BUILD_VERCEL_JSON_BYTES)

function writeFixtureTree(vercelBytes: Buffer | string = authorisedVercelJson) {
  const root = mkdtempSync(path.join(tmpdir(), "ev-ops-08e-r7-cfg-"))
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

describe("EV-OPS-08E-R7 configuration provenance", () => {
  it("reproduces the historical bytes with the compact append serializer and keeps the approved digest", () => {
    const reconstructed = reconstructCompactAppendNameVersion(HISTORICAL_CRON_ONLY_VERCEL_JSON_BYTES)
    expect(reconstructed).not.toBeNull()
    expect(sha256(reconstructed as Buffer)).toBe(HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256)
    expect((reconstructed as Buffer).length).toBe(HISTORICAL_FAILED_BUILD_VERCEL_JSON_SIZE)
    expect((reconstructed as Buffer).equals(historicalFailedBuildVercelJson)).toBe(true)
    expect(classifySerializerFingerprint(historicalFailedBuildVercelJson)).toBe(
      HISTORICAL_SERIALIZER_FINGERPRINT,
    )
    expect(sha256(authorisedVercelJson)).toBe(AUTHORISED_VERCEL_JSON_SHA256)
    expect(APPROVED_SOURCE_DIGEST).toBe(
      "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441",
    )
    expect(computeReleaseSourceDigest(repoRoot).sourceDigest).not.toBe(APPROVED_SOURCE_DIGEST)
    expect(computeReleaseSourceDigest(repoRoot).sourceDigest).toBe(committedManifest.sourceDigest)
    expect(committedManifest.sourceDigest).not.toBe(APPROVED_SOURCE_DIGEST)
  })

  it("does not treat pretty-printed, reordered, or no-LF variants as the historical document", () => {
    const parsed = JSON.parse(historicalFailedBuildVercelJson.toString("utf8"))
    const variants = [
      Buffer.from(`${JSON.stringify(parsed, null, 2)}\n`),
      Buffer.from(
        `${JSON.stringify({ name: parsed.name, version: parsed.version, crons: parsed.crons })}\n`,
      ),
      Buffer.from(JSON.stringify(parsed)),
      Buffer.from(`${JSON.stringify(AUTHORISED_VERCEL_CONFIG)}\n`),
    ]
    for (const variant of variants) {
      expect(sha256(variant)).not.toBe(HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256)
      expect(classifySerializerFingerprint(variant)).toBe("OTHER")
      expect(evaluateProposedEffectiveConfigContract(variant).match).toBe("REJECTED")
      expect(evaluateProposedEffectiveConfigContract(variant).acceptedByReleaseGate).toBe(false)
    }
  })

  it("keeps the specified historical document diagnostic-only and still fails the release gate", () => {
    const proposed = evaluateProposedEffectiveConfigContract(historicalFailedBuildVercelJson)
    expect(proposed.adoption).toBe(PROPOSED_CONTRACT_ADOPTION)
    expect(proposed.acceptedByReleaseGate).toBe(false)
    expect(proposed.match).toBe("SPECIFIED_HISTORICAL_DOCUMENT")
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    writeFileSync(path.join(root, "vercel.json"), historicalFailedBuildVercelJson)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const diagnostic = diagnosticFrom(result.stderr)
    expect(diagnostic.observedByteClass).toBe("HISTORICAL_FAILED_BUILD_BYTES")
    expect(diagnostic.serializerFingerprint).toBe(HISTORICAL_SERIALIZER_FINGERPRINT)
    expect(diagnostic.transformationAcceptance).toBe(TRANSFORMATION_ACCEPTANCE)
    expect(diagnostic.writingComponent).toBe(WRITING_COMPONENT)
    expect(diagnostic.transformationStage).toBe(TRANSFORMATION_STAGE)
    expect(diagnostic.proposedContractAdoption).toBe(PROPOSED_CONTRACT_ADOPTION)
    expect(diagnostic.proposedContractMatch).toBe("SPECIFIED_HISTORICAL_DOCUMENT")
    expect(diagnostic.cronIntegrity.ok).toBe(true)
    expect(JSON.stringify(diagnostic)).not.toContain("sovereign-ai-executive")
    const written = JSON.parse(readFileSync(path.join(root, "src/lib/release/release-manifest.json"), "utf8"))
    expect(written.sourceDigest).toBe(manifest.sourceDigest)
  })

  it("rejects unknown properties, changed values, incorrect types, and duplicate properties", () => {
    const cases = [
      Buffer.from(
        '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":2,"regions":["syd1"]}\n',
      ),
      Buffer.from(
        '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"other-project","version":2}\n',
      ),
      Buffer.from(
        '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":"2"}\n',
      ),
      Buffer.from(
        '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 1 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":2}\n',
      ),
      Buffer.from(
        '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","name":"sovereign-ai-executive","version":2}\n',
      ),
      Buffer.from(
        '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"}],"name":"sovereign-ai-executive","version":2}\n',
      ),
    ]
    for (const bytes of cases) {
      expect(evaluateProposedEffectiveConfigContract(bytes).match).toBe("REJECTED")
      expect(evaluateProposedEffectiveConfigContract(bytes).acceptedByReleaseGate).toBe(false)
      const root = writeFixtureTree()
      writeCommittedIdentity(root)
      writeFileSync(path.join(root, "vercel.json"), bytes)
      const result = runGenerator(root, ["--require-committed-match"])
      expect(result.status).not.toBe(0)
      expect(result.stderr).not.toContain("next build")
    }
  })

  it("accepts the original authorised bytes at the release gate", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).toBe(0)
    const inspection = inspectCheckoutVercelConfig(root)
    expect(inspection.byteMatch).toBe(true)
    expect(inspection.diagnostic.serializerFingerprint).toBe("AUTHORISED_BYTES")
    expect(inspection.diagnostic.proposedContractMatch).toBe("AUTHORISED_BYTES")
    expect(inspection.diagnostic.proposedContractAdoption).toBe(PROPOSED_CONTRACT_ADOPTION)
    expect(inspection.diagnostic.transformationAcceptance).toBe("NOT_ESTABLISHED")
  })

  it("records sanitised diagnostics without configuration values", () => {
    const diagnostic = buildVercelConfigDiagnostic({
      expectedSha256: AUTHORISED_VERCEL_JSON_SHA256,
      observedBytes: historicalFailedBuildVercelJson,
    })
    expect(diagnostic.proposedContractMatch).toBe("SPECIFIED_HISTORICAL_DOCUMENT")
    expect(JSON.stringify(diagnostic)).not.toContain("/api/cron/run-pipeline")
    expect(JSON.stringify(diagnostic)).not.toContain("sovereign-ai-executive")
  })
})
