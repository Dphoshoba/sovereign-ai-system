/**
 * EV-OPS-08E-R3 — packaged runtime manifest consumption.
 * Fail closed. No live database. No secrets printed. No deploy.
 */
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, copyFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { buildPreviewIdentityEvidence } from "../../src/lib/preview-database-identity"
import {
  computeReleaseSourceDigest as computeTsDigest,
  releaseSourceTreeComplete,
} from "../../src/lib/release/compute-release-source-digest"
import {
  consumeRuntimeReleaseManifest,
  establishIndependentSourceVerification,
} from "../../src/lib/release/source-provenance"
import { computeReleaseSourceDigest as computeMjsDigest } from "../../scripts/generate-release-manifest.mjs"

const repoRoot = path.resolve(__dirname, "../..")
const previewPassword = "preview-test-password"
const previewUrl =
  `postgresql://postgres.emmzoeeaznhpwevqprkn:${previewPassword}@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres`

function previewEnv(overrides: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  return {
    VERCEL_ENV: "preview",
    VERCEL_DEPLOYMENT_ID: "dpl_PreviewIdentityFixture001",
    DATABASE_URL: previewUrl,
    ...overrides,
  }
}

function liveBuildManifest() {
  const recomputed = computeMjsDigest(repoRoot)
  return {
    schemaVersion: 1,
    kind: "build-generated-release-manifest",
    sourceDigest: recomputed.sourceDigest,
    sourceFileCount: recomputed.sourceFileCount,
    generatedBy: "scripts/generate-release-manifest.mjs",
  }
}

function writeIncompleteServerlessTree() {
  const isolated = mkdtempSync(path.join(tmpdir(), "ev-ops-08e-r3-fn-"))
  mkdirSync(path.join(isolated, "app"), { recursive: true })
  mkdirSync(path.join(isolated, "src"), { recursive: true })
  mkdirSync(path.join(isolated, "scripts"), { recursive: true })
  writeFileSync(path.join(isolated, "app", "placeholder.txt"), "traced-app")
  writeFileSync(path.join(isolated, "src", "placeholder.txt"), "traced-src")
  writeFileSync(
    path.join(isolated, "scripts", "generate-release-manifest.mjs"),
    "throw new Error('dynamic import must not run')\n",
  )
  mkdirSync(path.join(isolated, "certs"), { recursive: true })
  copyFileSync(
    path.join(repoRoot, "certs/supabase-root-2021.crt"),
    path.join(isolated, "certs/supabase-root-2021.crt"),
  )
  return isolated
}

describe("EV-OPS-08E-R3 packaged runtime manifest", () => {
  it("keeps the TypeScript runtime digest identical to the build generator", () => {
    const fromMjs = computeMjsDigest(repoRoot)
    const fromTs = computeTsDigest(repoRoot)
    expect(fromTs.sourceDigest).toBe(fromMjs.sourceDigest)
    expect(fromTs.sourceFileCount).toBe(fromMjs.sourceFileCount)
    expect(fromTs.files).toEqual(fromMjs.files)
    expect(releaseSourceTreeComplete(repoRoot)).toBe(true)
  })

  it("consumes a valid build-generated manifest on the complete checkout", async () => {
    const live = liveBuildManifest()
    const consumed = await consumeRuntimeReleaseManifest({
      cwd: repoRoot,
      manifest: live,
    })
    expect(consumed.status).toBe("CONSUMED")
    if (consumed.status !== "CONSUMED") return
    expect(consumed.sourceTreePresent).toBe(true)
    expect(consumed.recomputedDigest).toBe(live.sourceDigest)
  })

  it("fails closed when the runtime manifest is missing or invalid", async () => {
    expect(await consumeRuntimeReleaseManifest({ manifest: null })).toEqual({
      status: "REJECTED",
      reason: "release_manifest_missing",
    })
    expect(
      await consumeRuntimeReleaseManifest({
        manifest: {
          schemaVersion: 1,
          kind: "substituted-manifest",
          sourceDigest: "a".repeat(64),
          sourceFileCount: 1,
          generatedBy: "scripts/generate-release-manifest.mjs",
        },
      }),
    ).toEqual({
      status: "REJECTED",
      reason: "release_manifest_invalid",
    })
  })

  it("rejects a tampered or stale digest when the complete source tree is present", async () => {
    const live = liveBuildManifest()
    expect(
      await consumeRuntimeReleaseManifest({
        cwd: repoRoot,
        manifest: {
          ...live,
          sourceDigest: "b".repeat(64),
        },
      }),
    ).toEqual({
      status: "REJECTED",
      reason: "release_manifest_stale",
    })
  })

  it("does not convert a recompute exception into PASS", async () => {
    expect(
      await consumeRuntimeReleaseManifest({
        cwd: repoRoot,
        recompute: async () => {
          throw new Error("recompute failed")
        },
      }),
    ).toEqual({
      status: "REJECTED",
      reason: "release_manifest_mismatch",
    })
  })

  it("consumes the build-generated manifest on an incomplete serverless source tree", async () => {
    const isolated = writeIncompleteServerlessTree()
    const live = liveBuildManifest()
    expect(releaseSourceTreeComplete(isolated)).toBe(false)
    const consumed = await consumeRuntimeReleaseManifest({
      cwd: isolated,
      manifest: live,
    })
    expect(consumed).toMatchObject({
      status: "CONSUMED",
      sourceTreePresent: false,
      recomputedDigest: null,
    })
    if (consumed.status === "CONSUMED") {
      expect(consumed.manifest.sourceDigest).toBe(live.sourceDigest)
    }
  })

  it("does not dynamically import the generator from the runtime provenance module", () => {
    const source = readFileSync(
      path.join(repoRoot, "src/lib/release/source-provenance.ts"),
      "utf8",
    )
    expect(source).not.toMatch(/pathToFileURL/)
    expect(source).not.toMatch(/await import\(/)
    expect(source).toContain("computeReleaseSourceDigest")
  })

  it("reports a substituted digest on an incomplete tree without establishing verification", async () => {
    const isolated = writeIncompleteServerlessTree()
    const live = liveBuildManifest()
    const substituted = {
      ...live,
      sourceDigest: "c".repeat(64),
    }
    const consumed = await consumeRuntimeReleaseManifest({
      cwd: isolated,
      manifest: substituted,
    })
    expect(consumed.status).toBe("CONSUMED")
    const independent = establishIndependentSourceVerification({
      buildManifest: substituted,
      independentlyRecomputedDigest: live.sourceDigest,
      runtimeSourceFileCount: live.sourceFileCount,
      runtimeSchemaVersion: 1,
      runtimeDeploymentId: "dpl_PreviewIdentityFixture001",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(independent).toEqual({
      status: "NOT_ESTABLISHED",
      reason: "build_manifest_does_not_match_authorised_source",
    })
  })

  it("fails closed on incorrect deployment identity", () => {
    const live = liveBuildManifest()
    const wrong = establishIndependentSourceVerification({
      buildManifest: live,
      independentlyRecomputedDigest: live.sourceDigest,
      runtimeSourceFileCount: live.sourceFileCount,
      runtimeSchemaVersion: 1,
      runtimeDeploymentId: "dpl_other",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(wrong).toEqual({
      status: "NOT_ESTABLISHED",
      reason: "runtime_deployment_identity_mismatch",
    })
  })

  it("rejects Production environment disclosure on the identity route", async () => {
    const result = await buildPreviewIdentityEvidence({
      env: previewEnv({ VERCEL_ENV: "production" }),
      cwd: repoRoot,
      connectivityProbe: async () => {
        throw new Error("must not probe")
      },
    })
    expect(result.status).toBe(404)
    expect(result.body).toEqual({ ok: false, error: "not_found" })
  })

  it("returns identity from an incomplete serverless tree after mocked connectivity", async () => {
    const isolated = writeIncompleteServerlessTree()
    const live = liveBuildManifest()
    const result = await buildPreviewIdentityEvidence({
      env: previewEnv(),
      cwd: isolated,
      manifest: live,
      connectivityProbe: async () => undefined,
    })
    expect(result.status).toBe(200)
    expect(result.body).toMatchObject({
      ok: true,
      deploymentId: "dpl_PreviewIdentityFixture001",
      sourceDigest: live.sourceDigest,
      sourceFileCount: live.sourceFileCount,
      independentSourceVerification: "requires-checkout-recompute",
    })
    expect(JSON.stringify(result.body)).not.toContain(previewPassword)
  })
})
