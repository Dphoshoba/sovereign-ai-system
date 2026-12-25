/**
 * Preview-only database identity derived from the connection Prisma consumes.
 * Never returns credentials, connection strings, tokens, or passwords.
 */

import {
  APPROVED_PREVIEW_HOST,
  APPROVED_PREVIEW_HOST_CLASS,
  APPROVED_PREVIEW_PROJECT_REF,
  PRODUCTION_SUPABASE_PROJECT_REF,
  consumedRuntimeDatabaseUrl,
} from "./preview-postgres"
import {
  consumeRuntimeReleaseManifest,
  type ReleaseManifest,
  type RuntimeManifestConsumption,
} from "./release/source-provenance"

export type PreviewDatabaseIdentity = {
  databaseProjectRef: typeof APPROVED_PREVIEW_PROJECT_REF
  databaseHostClass: typeof APPROVED_PREVIEW_HOST_CLASS
}

const SECRET_MARKERS = [
  "postgresql://",
  "postgres://",
  "password",
  "Bearer ",
  "eyJ",
]

export function responseContainsSensitiveMaterial(value: unknown): boolean {
  const text = JSON.stringify(value)
  return SECRET_MARKERS.some((marker) => text.toLowerCase().includes(marker.toLowerCase()))
}

export function classifyConsumedPreviewDatabase(
  consumedUrl: string | undefined,
): PreviewDatabaseIdentity {
  if (!consumedUrl) {
    throw new Error("Preview database identity is unavailable")
  }
  if (consumedUrl.includes(PRODUCTION_SUPABASE_PROJECT_REF)) {
    throw new Error("Preview database identity rejected a Production reference")
  }

  let url: URL
  try {
    url = new URL(consumedUrl)
  } catch {
    throw new Error("Preview database identity is unavailable")
  }

  let username: string
  try {
    username = decodeURIComponent(url.username)
  } catch {
    throw new Error("Preview database identity is unavailable")
  }

  if (username !== `postgres.${APPROVED_PREVIEW_PROJECT_REF}`) {
    throw new Error("Preview database identity is not the approved Preview project")
  }
  if (url.hostname !== APPROVED_PREVIEW_HOST) {
    throw new Error("Preview database identity host class is not approved")
  }
  if (url.port !== "5432") {
    throw new Error("Preview database identity host class is not approved")
  }

  return {
    databaseProjectRef: APPROVED_PREVIEW_PROJECT_REF,
    databaseHostClass: APPROVED_PREVIEW_HOST_CLASS,
  }
}

export function snapshotConsumedRuntimeDatabaseUrl(
  env: NodeJS.ProcessEnv = process.env,
  cwd = process.cwd(),
): string | undefined {
  return consumedRuntimeDatabaseUrl(env, cwd)
}

export function readConsumedPreviewDatabaseIdentity(
  env: NodeJS.ProcessEnv = process.env,
  cwd = process.cwd(),
): PreviewDatabaseIdentity {
  return classifyConsumedPreviewDatabase(snapshotConsumedRuntimeDatabaseUrl(env, cwd))
}

export function consumedUrlsSharePrismaConfiguration(
  identityUrl: string | undefined,
  prismaUrl: string | undefined,
): boolean {
  return Boolean(identityUrl && prismaUrl && identityUrl === prismaUrl)
}

export type PreviewIdentitySuccess = {
  ok: true
  deploymentId: string
  vercelEnv: "preview"
  databaseProjectRef: typeof APPROVED_PREVIEW_PROJECT_REF
  databaseHostClass: typeof APPROVED_PREVIEW_HOST_CLASS
  deployedCommitSha: string
  connectivity: "verified"
  connectionBinding: "same-consumed-runtime-url"
  sessionProbe: "select-1"
  sourceDigest: string
  schemaVersion: number
  sourceFileCount: number
  sourceEvidenceClass: "build-generated-manifest"
  independentSourceVerification: "requires-checkout-recompute"
}

export type PreviewIdentityFailure = {
  ok: false
  error: string
}

export type PreviewIdentityResult = PreviewIdentitySuccess | PreviewIdentityFailure

export type PreviewConnectivityBinding = {
  consumedUrl: string
}

function observedDeploymentId(env: NodeJS.ProcessEnv): string | null {
  const raw = env.VERCEL_DEPLOYMENT_ID?.trim()
  if (!raw) return null
  return raw.startsWith("dpl_") ? raw : `dpl_${raw}`
}

function observedCommitSha(env: NodeJS.ProcessEnv): string {
  const sha = env.VERCEL_GIT_COMMIT_SHA?.trim() || env.EV_BUILD_COMMIT_SHA?.trim()
  if (sha && /^[0-9a-f]{7,40}$/i.test(sha)) return sha.toLowerCase()
  return "UNOBSERVED"
}

function manifestFailure(
  consumption: Extract<RuntimeManifestConsumption, { status: "REJECTED" }>,
): { status: number; body: PreviewIdentityFailure } {
  return {
    status: 503,
    body: { ok: false, error: consumption.reason },
  }
}

export async function buildPreviewIdentityEvidence(input: {
  env?: NodeJS.ProcessEnv
  cwd?: string
  connectivityProbe: (binding: PreviewConnectivityBinding) => Promise<void>
  consumeManifest?: () => Promise<RuntimeManifestConsumption>
  manifest?: ReleaseManifest | null
  recomputeManifest?: () => Promise<{ sourceDigest: string; sourceFileCount: number }>
  prismaConsumedUrl?: () => string | undefined
}): Promise<{ status: number; body: PreviewIdentityResult }> {
  const env = input.env ?? process.env
  const cwd = input.cwd ?? process.cwd()

  if (env.VERCEL_ENV !== "preview") {
    return {
      status: 404,
      body: { ok: false, error: "not_found" },
    }
  }

  const deploymentId = observedDeploymentId(env)
  if (!deploymentId) {
    return {
      status: 503,
      body: { ok: false, error: "deployment_identity_unobserved" },
    }
  }

  let consumedUrl: string | undefined
  let identity: PreviewDatabaseIdentity
  try {
    consumedUrl = snapshotConsumedRuntimeDatabaseUrl(env, cwd)
    identity = classifyConsumedPreviewDatabase(consumedUrl)
  } catch {
    return {
      status: 503,
      body: { ok: false, error: "preview_database_identity_rejected" },
    }
  }

  let prismaUrl: string | undefined
  try {
    prismaUrl = input.prismaConsumedUrl
      ? input.prismaConsumedUrl()
      : snapshotConsumedRuntimeDatabaseUrl(env, cwd)
  } catch {
    return {
      status: 503,
      body: { ok: false, error: "preview_database_connection_unbound" },
    }
  }
  if (!consumedUrlsSharePrismaConfiguration(consumedUrl, prismaUrl) || !consumedUrl) {
    return {
      status: 503,
      body: { ok: false, error: "preview_database_connection_unbound" },
    }
  }

  const consumption = input.consumeManifest
    ? await input.consumeManifest()
    : await consumeRuntimeReleaseManifest({
        cwd,
        manifest: input.manifest,
        recompute: input.recomputeManifest,
      })
  if (consumption.status !== "CONSUMED") {
    return manifestFailure(consumption)
  }

  try {
    await input.connectivityProbe({ consumedUrl })
  } catch {
    return {
      status: 503,
      body: { ok: false, error: "preview_database_connectivity_failed" },
    }
  }

  const body: PreviewIdentitySuccess = {
    ok: true,
    deploymentId,
    vercelEnv: "preview",
    databaseProjectRef: identity.databaseProjectRef,
    databaseHostClass: identity.databaseHostClass,
    deployedCommitSha: observedCommitSha(env),
    connectivity: "verified",
    connectionBinding: "same-consumed-runtime-url",
    sessionProbe: "select-1",
    sourceDigest: consumption.manifest.sourceDigest,
    schemaVersion: consumption.manifest.schemaVersion,
    sourceFileCount: consumption.manifest.sourceFileCount,
    sourceEvidenceClass: "build-generated-manifest",
    independentSourceVerification: "requires-checkout-recompute",
  }

  if (responseContainsSensitiveMaterial(body)) {
    return {
      status: 503,
      body: { ok: false, error: "preview_identity_disclosure_blocked" },
    }
  }

  return { status: 200, body }
}
