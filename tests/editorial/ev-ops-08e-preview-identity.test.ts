/**
 * EV-OPS-08E M3 / 08E-R1 M1-M2 — Preview database identity.
 * Mocked connectivity only. No live database. No secrets printed.
 */
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  buildPreviewIdentityEvidence,
  classifyConsumedPreviewDatabase,
  consumedUrlsSharePrismaConfiguration,
  readConsumedPreviewDatabaseIdentity,
  responseContainsSensitiveMaterial,
  snapshotConsumedRuntimeDatabaseUrl,
} from "../../src/lib/preview-database-identity"
import { consumedRuntimeDatabaseUrl } from "../../src/lib/preview-postgres"
import { consumeRuntimeReleaseManifest } from "../../src/lib/release/source-provenance"
import { computeReleaseSourceDigest } from "../../scripts/generate-release-manifest.mjs"

const repoRoot = path.resolve(__dirname, "../..")
const previewPassword = "preview-test-password"
const previewUrl =
  `postgresql://postgres.emmzoeeaznhpwevqprkn:${previewPassword}@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres`
const productionUrl =
  `postgresql://postgres.kqptdgbttfuqkzxzbazw:${previewPassword}@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres`

function previewEnv(overrides: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  return {
    VERCEL_ENV: "preview",
    VERCEL_DEPLOYMENT_ID: "dpl_PreviewIdentityFixture001",
    DATABASE_URL: previewUrl,
    ...overrides,
  }
}

function liveBuildManifest() {
  const recomputed = computeReleaseSourceDigest(repoRoot)
  return {
    schemaVersion: 1,
    kind: "build-generated-release-manifest",
    sourceDigest: recomputed.sourceDigest,
    sourceFileCount: recomputed.sourceFileCount,
    generatedBy: "scripts/generate-release-manifest.mjs",
  }
}

describe("EV-OPS-08E M3 Preview database identity", () => {
  it("derives identity from the same consumed URL Prisma uses", () => {
    const env = previewEnv()
    const consumed = consumedRuntimeDatabaseUrl(env, repoRoot)
    expect(consumed).toBeTruthy()
    const identity = readConsumedPreviewDatabaseIdentity(env, repoRoot)
    expect(identity).toEqual({
      databaseProjectRef: "emmzoeeaznhpwevqprkn",
      databaseHostClass: "approved-preview-session-pooler",
    })
    expect(classifyConsumedPreviewDatabase(consumed)).toEqual(identity)
    expect(
      consumedUrlsSharePrismaConfiguration(
        snapshotConsumedRuntimeDatabaseUrl(env, repoRoot),
        consumed,
      ),
    ).toBe(true)
  })

  it("returns a deployment-bound Preview identity after connectivity verification", async () => {
    const liveManifest = liveBuildManifest()
    const consumption = await consumeRuntimeReleaseManifest({
      cwd: repoRoot,
      manifest: liveManifest,
    })
    expect(consumption.status).toBe("CONSUMED")
    if (consumption.status !== "CONSUMED") return

    const result = await buildPreviewIdentityEvidence({
      env: previewEnv({ VERCEL_GIT_COMMIT_SHA: "6c4fe0d7bba7f65139707e505b235fdf032c86cd" }),
      cwd: repoRoot,
      manifest: liveManifest,
      connectivityProbe: async () => undefined,
    })
    expect(result.status).toBe(200)
    expect(result.body).toMatchObject({
      ok: true,
      deploymentId: "dpl_PreviewIdentityFixture001",
      vercelEnv: "preview",
      databaseProjectRef: "emmzoeeaznhpwevqprkn",
      databaseHostClass: "approved-preview-session-pooler",
      deployedCommitSha: "6c4fe0d7bba7f65139707e505b235fdf032c86cd",
      connectivity: "verified",
      connectionBinding: "same-consumed-runtime-url",
      sessionProbe: "select-1",
      sourceDigest: consumption.manifest.sourceDigest,
      schemaVersion: consumption.manifest.schemaVersion,
      sourceFileCount: consumption.manifest.sourceFileCount,
      sourceEvidenceClass: "build-generated-manifest",
      independentSourceVerification: "requires-checkout-recompute",
    })
    expect(responseContainsSensitiveMaterial(result.body)).toBe(false)
    expect(JSON.stringify(result.body)).not.toContain(previewPassword)
    expect(JSON.stringify(result.body)).not.toContain("postgresql://")
  })

  it("records UNOBSERVED commit SHA when no build or Git metadata is present", async () => {
    const result = await buildPreviewIdentityEvidence({
      env: previewEnv(),
      cwd: repoRoot,
      manifest: liveBuildManifest(),
      connectivityProbe: async () => undefined,
    })
    expect(result.status).toBe(200)
    if (result.body.ok) expect(result.body.deployedCommitSha).toBe("UNOBSERVED")
  })

  it("does not disclose identity on Production or non-Preview runtimes", async () => {
    for (const vercelEnv of ["production", "development", undefined]) {
      const result = await buildPreviewIdentityEvidence({
        env: previewEnv({ VERCEL_ENV: vercelEnv, DATABASE_URL: productionUrl }),
        cwd: repoRoot,
        connectivityProbe: async () => {
          throw new Error("must not probe")
        },
      })
      expect(result.status).toBe(404)
      expect(result.body).toEqual({ ok: false, error: "not_found" })
      expect(JSON.stringify(result.body)).not.toContain("kqptdgbttfuqkzxzbazw")
      expect(JSON.stringify(result.body)).not.toContain("emmzoeeaznhpwevqprkn")
    }
  })

  it("rejects Production references on a Preview runtime", async () => {
    const result = await buildPreviewIdentityEvidence({
      env: previewEnv({ DATABASE_URL: productionUrl }),
      cwd: repoRoot,
      connectivityProbe: async () => undefined,
    })
    expect(result.status).toBe(503)
    expect(result.body).toEqual({
      ok: false,
      error: "preview_database_identity_rejected",
    })
    expect(JSON.stringify(result.body)).not.toContain(previewPassword)
    expect(JSON.stringify(result.body)).not.toContain("kqptdgbttfuqkzxzbazw")
  })

  it("fails closed when deployment identity is missing", async () => {
    const result = await buildPreviewIdentityEvidence({
      env: previewEnv({ VERCEL_DEPLOYMENT_ID: "" }),
      cwd: repoRoot,
      connectivityProbe: async () => undefined,
    })
    expect(result.status).toBe(503)
    expect(result.body).toEqual({
      ok: false,
      error: "deployment_identity_unobserved",
    })
  })

  it("fails closed when connectivity verification fails", async () => {
    const result = await buildPreviewIdentityEvidence({
      env: previewEnv(),
      cwd: repoRoot,
      manifest: liveBuildManifest(),
      connectivityProbe: async () => {
        throw new Error("connect failed")
      },
    })
    expect(result.status).toBe(503)
    expect(result.body).toEqual({
      ok: false,
      error: "preview_database_connectivity_failed",
    })
  })

  it("rejects an unapproved Preview username or host", () => {
    expect(() =>
      classifyConsumedPreviewDatabase(
        `postgresql://postgres.notpreviewproject:${previewPassword}@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres`,
      ),
    ).toThrow(/not the approved Preview project/)
    expect(() =>
      classifyConsumedPreviewDatabase(
        `postgresql://postgres.emmzoeeaznhpwevqprkn:${previewPassword}@db.emmzoeeaznhpwevqprkn.supabase.co:5432/postgres`,
      ),
    ).toThrow(/host class is not approved/)
  })
})
