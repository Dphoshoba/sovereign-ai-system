/**
 * EV-OPS-08E-R1 — runtime source evidence and Prisma connection binding.
 * Negative fixtures fail closed. No live database. No secrets printed.
 */
import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  buildPreviewIdentityEvidence,
  consumedUrlsSharePrismaConfiguration,
} from "../../src/lib/preview-database-identity"
import {
  consumeRuntimeReleaseManifest,
  establishIndependentSourceVerification,
  readBuildGeneratedManifest,
  suppliedGithubMetadataAloneEstablishesVerification,
} from "../../src/lib/release/source-provenance"
import { computeReleaseSourceDigest } from "../../scripts/generate-release-manifest.mjs"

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

describe("EV-OPS-08E-R1 runtime source evidence", () => {
  it("consumes the build-generated manifest and recomputes against the checkout", async () => {
    const recomputed = computeReleaseSourceDigest()
    const liveManifest = {
      schemaVersion: 1,
      kind: "build-generated-release-manifest",
      sourceDigest: recomputed.sourceDigest,
      sourceFileCount: recomputed.sourceFileCount,
      generatedBy: "scripts/generate-release-manifest.mjs",
    }
    const consumed = await consumeRuntimeReleaseManifest({
      cwd: repoRoot,
      manifest: liveManifest,
    })
    expect(consumed.status).toBe("CONSUMED")
    if (consumed.status !== "CONSUMED") return
    expect(consumed.manifest.schemaVersion).toBe(1)
    expect(consumed.manifest.sourceDigest).toBe(recomputed.sourceDigest)
    expect(consumed.manifest.sourceFileCount).toBe(recomputed.sourceFileCount)
    expect(consumed.sourceTreePresent).toBe(true)
    expect(consumed.recomputedDigest).toBe(recomputed.sourceDigest)
    expect(readBuildGeneratedManifest(consumed.manifest)).not.toBeNull()
  })

  it("fails closed when the runtime manifest is missing, invalid, stale, or mismatched", async () => {
    expect(await consumeRuntimeReleaseManifest({ manifest: null })).toEqual({
      status: "REJECTED",
      reason: "release_manifest_missing",
    })

    expect(
      await consumeRuntimeReleaseManifest({
        manifest: {
          schemaVersion: 99,
          kind: "build-generated-release-manifest",
          sourceDigest: "a".repeat(64),
          sourceFileCount: 1,
          generatedBy: "scripts/generate-release-manifest.mjs",
        },
      }),
    ).toEqual({
      status: "REJECTED",
      reason: "release_manifest_invalid",
    })

    const live = computeReleaseSourceDigest()
    expect(
      await consumeRuntimeReleaseManifest({
        cwd: repoRoot,
        manifest: {
          schemaVersion: 1,
          kind: "build-generated-release-manifest",
          sourceDigest: "b".repeat(64),
          sourceFileCount: live.sourceFileCount,
          generatedBy: "scripts/generate-release-manifest.mjs",
        },
      }),
    ).toEqual({
      status: "REJECTED",
      reason: "release_manifest_stale",
    })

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

  it("does not treat supplied GitHub metadata as independent source proof", async () => {
    expect(suppliedGithubMetadataAloneEstablishesVerification("03b8b593")).toBe(false)
    const live = computeReleaseSourceDigest()
    const githubOnly = establishIndependentSourceVerification({
      suppliedGithubSha: "03b8b5937202657b19811155c96533ce866e14ae",
      directorSuppliedSha: "03b8b5937202657b19811155c96533ce866e14ae",
      localCheckoutSha: "03b8b5937202657b19811155c96533ce866e14ae",
    })
    expect(githubOnly.status).toBe("NOT_ESTABLISHED")

    const established = establishIndependentSourceVerification({
      suppliedGithubSha: "github-supplied-only",
      buildManifest: {
        schemaVersion: 1,
        kind: "build-generated-release-manifest",
        sourceDigest: live.sourceDigest,
        sourceFileCount: live.sourceFileCount,
        generatedBy: "scripts/generate-release-manifest.mjs",
      },
      independentlyRecomputedDigest: live.sourceDigest,
      runtimeSourceFileCount: live.sourceFileCount,
      runtimeSchemaVersion: 1,
      runtimeDeploymentId: "dpl_PreviewIdentityFixture001",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(established.status).toBe("ESTABLISHED")

    const fileCountMismatch = establishIndependentSourceVerification({
      buildManifest: {
        schemaVersion: 1,
        kind: "build-generated-release-manifest",
        sourceDigest: live.sourceDigest,
        sourceFileCount: live.sourceFileCount,
        generatedBy: "scripts/generate-release-manifest.mjs",
      },
      independentlyRecomputedDigest: live.sourceDigest,
      runtimeSourceFileCount: live.sourceFileCount + 1,
      runtimeDeploymentId: "dpl_PreviewIdentityFixture001",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(fileCountMismatch).toEqual({
      status: "NOT_ESTABLISHED",
      reason: "build_manifest_file_count_mismatch",
    })
  })

  it("fails closed on the identity route when the manifest is missing or stale", async () => {
    const missing = await buildPreviewIdentityEvidence({
      env: previewEnv(),
      cwd: repoRoot,
      manifest: null,
      connectivityProbe: async () => {
        throw new Error("must not probe")
      },
    })
    expect(missing.status).toBe(503)
    expect(missing.body).toEqual({ ok: false, error: "release_manifest_missing" })

    const live = computeReleaseSourceDigest()
    const stale = await buildPreviewIdentityEvidence({
      env: previewEnv({ VERCEL_GIT_COMMIT_SHA: "03b8b5937202657b19811155c96533ce866e14ae" }),
      cwd: repoRoot,
      manifest: {
        schemaVersion: 1,
        kind: "build-generated-release-manifest",
        sourceDigest: "c".repeat(64),
        sourceFileCount: live.sourceFileCount,
        generatedBy: "scripts/generate-release-manifest.mjs",
      },
      connectivityProbe: async () => {
        throw new Error("must not probe")
      },
    })
    expect(stale.status).toBe(503)
    expect(stale.body).toEqual({ ok: false, error: "release_manifest_stale" })
    expect(JSON.stringify(stale.body)).not.toContain("03b8b593")
  })

  it("fails closed when identity and Prisma consumed URLs diverge", async () => {
    const result = await buildPreviewIdentityEvidence({
      env: previewEnv(),
      cwd: repoRoot,
      prismaConsumedUrl: () =>
        `postgresql://postgres.emmzoeeaznhpwevqprkn:${previewPassword}@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres?sslmode=require`,
      connectivityProbe: async () => {
        throw new Error("must not probe")
      },
    })
    expect(result.status).toBe(503)
    expect(result.body).toEqual({
      ok: false,
      error: "preview_database_connection_unbound",
    })
    expect(JSON.stringify(result.body)).not.toContain(previewPassword)
    expect(
      consumedUrlsSharePrismaConfiguration(previewUrl, `${previewUrl}?sslmode=require`),
    ).toBe(false)
  })

  it("consumes a bundled manifest without claiming checkout recompute when source is absent", async () => {
    const isolated = mkdtempSync(path.join(tmpdir(), "ev-ops-08e-r1-"))
    writeFileSync(path.join(isolated, "placeholder.txt"), "no-source-tree")
    const live = computeReleaseSourceDigest()
    const consumed = await consumeRuntimeReleaseManifest({
      cwd: isolated,
      manifest: {
        schemaVersion: 1,
        kind: "build-generated-release-manifest",
        sourceDigest: live.sourceDigest,
        sourceFileCount: live.sourceFileCount,
        generatedBy: "scripts/generate-release-manifest.mjs",
      },
    })
    expect(consumed).toMatchObject({
      status: "CONSUMED",
      sourceTreePresent: false,
      recomputedDigest: null,
    })
  })
})
