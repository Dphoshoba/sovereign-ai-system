/**
 * EV-OPS-08E-R8 — Director-approved Preview-only configuration exception.
 * The clean checkout stays on the original authorised vercel.json.
 * Production and missing Preview context keep the strict policy.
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
  APPROVED_CHECKOUT_SOURCE_DIGEST,
  APPROVED_SOURCE_FILE_COUNT,
  AUTHORISED_PREVIEW_PROJECT_ID,
  AUTHORISED_PREVIEW_PROJECT_NAME,
  AUTHORISED_VERCEL_CONFIG,
  AUTHORISED_VERCEL_JSON_SHA256,
  AUTHORISED_VERCEL_JSON_SIZE,
  HISTORICAL_FAILED_BUILD_VERCEL_JSON_BYTES,
  HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256,
  OBSERVED_HOSTED_SOURCE_DIGEST,
  PREVIEW_EXCEPTION_ID,
  PREVIEW_EXCEPTION_SCOPE,
  TRANSFORMATION_STAGE,
  WRITING_COMPONENT,
  evaluatePreviewConfigurationException,
  evaluatePreviewExceptionContext,
} from "../../scripts/release-config-provenance.mjs"
import committedManifest from "../../src/lib/release/release-manifest.json"
import committedInventory from "../../release-source-inventory.json"
import historicalR8Inventory from "../fixtures/ev-ops-08e-r8-release-source-inventory.json"

const repoRoot = path.resolve(__dirname, "../..")
const generator = path.join(repoRoot, "scripts/generate-release-manifest.mjs")
const authorisedVercelJson = Buffer.from(`${JSON.stringify(AUTHORISED_VERCEL_CONFIG, null, 2)}\n`)
const historicalVercelJson = Buffer.from(HISTORICAL_FAILED_BUILD_VERCEL_JSON_BYTES)

const previewEnv = {
  VERCEL_ENV: "preview",
  VERCEL_TARGET_ENV: "preview",
  VERCEL_PROJECT_ID: AUTHORISED_PREVIEW_PROJECT_ID,
  VERCEL_PROJECT_NAME: AUTHORISED_PREVIEW_PROJECT_NAME,
}

function writeFixtureTree(vercelBytes: Buffer | string = authorisedVercelJson) {
  const root = mkdtempSync(path.join(tmpdir(), "ev-ops-08e-r8-cfg-"))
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
  copyFileSync(path.join(repoRoot, "certs/supabase-root-2021.crt"), path.join(root, "certs/supabase-root-2021.crt"))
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
  writeFileSync(path.join(root, "src/lib/release/release-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`)
  writeFileSync(path.join(root, "release-source-inventory.json"), `${JSON.stringify(inventory, null, 2)}\n`)
  return { inventory, manifest }
}

function runGenerator(root: string, extra: string[] = [], env: NodeJS.ProcessEnv = {}) {
  return spawnSync(process.execPath, [generator, "--root", root, ...extra], {
    encoding: "utf8",
    env: { ...process.env, VERCEL_ENV: "", VERCEL_TARGET_ENV: "", VERCEL_PROJECT_ID: "", VERCEL_PROJECT_NAME: "", ...env },
  })
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex")
}

describe("EV-OPS-08E-R8 Preview-only configuration exception", () => {
  it("keeps the clean checkout on the historical approved source identity", () => {
    expect(sha256(authorisedVercelJson)).toBe(AUTHORISED_VERCEL_JSON_SHA256)
    expect(authorisedVercelJson.length).toBe(AUTHORISED_VERCEL_JSON_SIZE)
    expect(sha256(historicalVercelJson)).toBe(HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256)
    expect(APPROVED_CHECKOUT_SOURCE_DIGEST).toBe(
      "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441",
    )
    expect(APPROVED_SOURCE_FILE_COUNT).toBe(2654)
    expect(historicalR8Inventory.sourceDigest).toBe(APPROVED_CHECKOUT_SOURCE_DIGEST)
    expect(historicalR8Inventory.sourceFileCount).toBe(APPROVED_SOURCE_FILE_COUNT)
    expect(computeReleaseSourceDigest(repoRoot).sourceDigest).toBe(committedManifest.sourceDigest)
    expect(computeReleaseSourceDigest(repoRoot).sourceFileCount).toBe(
      committedManifest.sourceFileCount,
    )
    expect(committedManifest.sourceDigest).not.toBe(APPROVED_CHECKOUT_SOURCE_DIGEST)
    expect(committedInventory.sourceDigest).toBe(committedManifest.sourceDigest)
    const substituted = historicalR8Inventory.files.map((file) =>
      file.path === "vercel.json"
        ? { ...file, sha256: HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256, size: 178 }
        : file,
    )
    const hash = createHash("sha256")
    for (const file of substituted) hash.update(`${file.path}\n${file.sha256}\n`)
    expect(hash.digest("hex")).toBe(OBSERVED_HOSTED_SOURCE_DIGEST)
  })

  it("accepts the historical representation only under the authorised Preview exception", () => {
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    writeFileSync(path.join(root, "vercel.json"), historicalVercelJson)
    const denied = runGenerator(root, ["--require-committed-match"])
    expect(denied.status).not.toBe(0)
    const accepted = runGenerator(root, ["--require-committed-match"], previewEnv)
    expect(accepted.status).toBe(0)
    expect(accepted.stderr).toContain(PREVIEW_EXCEPTION_ID)
    expect(accepted.stderr).toContain(PREVIEW_EXCEPTION_SCOPE)
    expect(accepted.stderr).toContain("hosted source byte-identical FALSE")
    expect(accepted.stderr).toContain(`writing component ${WRITING_COMPONENT}`)
    expect(accepted.stderr).toContain(`transformation stage ${TRANSFORMATION_STAGE}`)
    expect(accepted.stdout).toContain(`preserved approved sourceDigest=${manifest.sourceDigest}`)
    const written = JSON.parse(readFileSync(path.join(root, "src/lib/release/release-manifest.json"), "utf8"))
    expect(written.sourceDigest).toBe(manifest.sourceDigest)
    expect(written.sourceDigest).not.toBe(computeReleaseSourceDigest(root).sourceDigest)
  })

  it("accepts the original authorised bytes without using the exception", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    const result = runGenerator(root, ["--require-committed-match"], previewEnv)
    expect(result.status).toBe(0)
    expect(result.stderr).not.toContain(PREVIEW_EXCEPTION_ID)
  })

  it("rejects Production use, missing Preview context, and the wrong project", () => {
    expect(evaluatePreviewExceptionContext({}).authorised).toBe(false)
    expect(evaluatePreviewExceptionContext({ VERCEL_ENV: "production", ...previewEnv, VERCEL_ENV: "production" }).reason).toBe(
      "PRODUCTION_EXCEPTION_FORBIDDEN",
    )
    expect(
      evaluatePreviewExceptionContext({
        VERCEL_ENV: "preview",
        VERCEL_PROJECT_ID: "prj_other",
        VERCEL_PROJECT_NAME: AUTHORISED_PREVIEW_PROJECT_NAME,
      }).reason,
    ).toBe("PROJECT_MISMATCH")
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(path.join(root, "vercel.json"), historicalVercelJson)
    expect(runGenerator(root, ["--require-committed-match"], { VERCEL_ENV: "production", ...previewEnv, VERCEL_ENV: "production" }).status).not.toBe(0)
    expect(runGenerator(root, ["--require-committed-match"], { VERCEL_ENV: "preview" }).status).not.toBe(0)
    expect(
      runGenerator(root, ["--require-committed-match"], {
        ...previewEnv,
        VERCEL_PROJECT_NAME: "other-project",
      }).status,
    ).not.toBe(0)
  })

  it("rejects altered historical representations even in Preview context", () => {
    const cases = [
      Buffer.from('{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"other-project","version":2}\n'),
      Buffer.from('{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":"2"}\n'),
      Buffer.from('{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":2,"regions":["syd1"]}\n'),
      Buffer.from('{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"}],"name":"sovereign-ai-executive","version":2}\n'),
      Buffer.from('{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","name":"sovereign-ai-executive","version":2}\n'),
      Buffer.from(`${JSON.stringify(JSON.parse(historicalVercelJson.toString("utf8")), null, 2)}\n`),
      Buffer.from('{"name":"sovereign-ai-executive","version":2,"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}]}\n'),
      Buffer.from('{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 1 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":2}\n'),
      Buffer.from('{"crons":[{"path":"/api/cron/other","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":2}\n'),
      Buffer.from('{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"},{"path":"/api/cron/extra","schedule":"* * * * *"}],"name":"sovereign-ai-executive","version":2}\n'),
    ]
    for (const bytes of cases) {
      const root = writeFixtureTree()
      writeCommittedIdentity(root)
      writeFileSync(path.join(root, "vercel.json"), bytes)
      const result = runGenerator(root, ["--require-committed-match"], previewEnv)
      expect(result.status).not.toBe(0)
      expect(result.stderr).not.toContain("next build")
    }
  })

  it("rejects modified application source, missing files, and added files", () => {
    const modified = writeFixtureTree()
    writeCommittedIdentity(modified)
    writeFileSync(path.join(modified, "vercel.json"), historicalVercelJson)
    writeFileSync(path.join(modified, "app/page.tsx"), "export default function Page() { return 1 }\n")
    expect(runGenerator(modified, ["--require-committed-match"], previewEnv).status).not.toBe(0)

    const missing = writeFixtureTree()
    writeCommittedIdentity(missing)
    writeFileSync(path.join(missing, "vercel.json"), historicalVercelJson)
    const inventory = JSON.parse(readFileSync(path.join(missing, "release-source-inventory.json"), "utf8"))
    inventory.files = inventory.files.filter((file: { path: string }) => file.path !== "lib/util.ts")
    writeFileSync(path.join(missing, "release-source-inventory.json"), `${JSON.stringify(inventory, null, 2)}\n`)
    expect(runGenerator(missing, ["--require-committed-match"], previewEnv).status).not.toBe(0)

    const added = writeFixtureTree()
    writeCommittedIdentity(added)
    writeFileSync(path.join(added, "vercel.json"), historicalVercelJson)
    writeFileSync(path.join(added, "lib/extra.ts"), "export const extra = 1\n")
    expect(runGenerator(added, ["--require-committed-match"], previewEnv).status).not.toBe(0)
  })

  it("does not treat invalid independent source evidence as the Preview exception", () => {
    const root = writeFixtureTree()
    const { inventory } = writeCommittedIdentity(root)
    writeFileSync(path.join(root, "vercel.json"), historicalVercelJson)
    const verdict = evaluatePreviewConfigurationException({
      observedBytes: historicalVercelJson,
      committedInventory: { ...inventory, files: null },
      computedInventory: buildReleaseSourceInventory(root),
      env: previewEnv,
    })
    expect(verdict.accepted).toBe(false)
    expect(verdict.reason).toBe("INDEPENDENT_SOURCE_EVIDENCE_INVALID")
    expect(verdict.hostedSourceByteIdentical).toBe(false)
  })
})
