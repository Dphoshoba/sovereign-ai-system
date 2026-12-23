/**
 * Release identity classes for controlled Preview deployments.
 * Supplied GitHub metadata alone cannot establish independent source verification.
 */

import { existsSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import releaseManifest from "./release-manifest.json"

export const RELEASE_MANIFEST_SCHEMA_VERSION = 1
export const RELEASE_MANIFEST_KIND = "build-generated-release-manifest"

export type ProvenanceClass =
  | "director-supplied-metadata"
  | "local-checkout-identity"
  | "build-generated-source-evidence"
  | "runtime-deployment-identity"
  | "supplied-github-metadata"

export type ReleaseManifest = {
  schemaVersion: number
  kind: string
  sourceDigest: string
  sourceFileCount: number
  generatedBy: string
}

export type RuntimeManifestConsumption =
  | {
      status: "CONSUMED"
      manifest: ReleaseManifest
      sourceTreePresent: boolean
      recomputedDigest: string | null
    }
  | {
      status: "REJECTED"
      reason:
        | "release_manifest_missing"
        | "release_manifest_invalid"
        | "release_manifest_stale"
        | "release_manifest_mismatch"
    }

export type IndependentSourceVerification =
  | {
      status: "ESTABLISHED"
      sourceDigest: string
      deploymentId: string
    }
  | {
      status: "NOT_ESTABLISHED"
      reason: string
    }

export function readBuildGeneratedManifest(
  manifest: ReleaseManifest = releaseManifest as ReleaseManifest,
): ReleaseManifest | null {
  if (manifest?.kind !== RELEASE_MANIFEST_KIND) return null
  if (manifest.schemaVersion !== RELEASE_MANIFEST_SCHEMA_VERSION) return null
  if (!/^[0-9a-f]{64}$/.test(manifest.sourceDigest || "")) return null
  if (!Number.isInteger(manifest.sourceFileCount) || manifest.sourceFileCount < 1) {
    return null
  }
  if (manifest.generatedBy !== "scripts/generate-release-manifest.mjs") return null
  return manifest
}

export function releaseSourceTreePresent(cwd = process.cwd()): boolean {
  return (
    existsSync(path.join(cwd, "app")) &&
    existsSync(path.join(cwd, "src")) &&
    existsSync(path.join(cwd, "scripts/generate-release-manifest.mjs"))
  )
}

/**
 * Runtime consumption of the build-generated manifest.
 * When the authorised source tree is present, a recompute must match.
 * Supplied GitHub metadata is never consulted here.
 */
export async function consumeRuntimeReleaseManifest(input: {
  cwd?: string
  manifest?: ReleaseManifest | null
  recompute?: () => Promise<{ sourceDigest: string; sourceFileCount: number }>
} = {}): Promise<RuntimeManifestConsumption> {
  if (input.manifest === null) {
    return { status: "REJECTED", reason: "release_manifest_missing" }
  }

  const raw = (input.manifest ?? releaseManifest) as ReleaseManifest
  if (!raw || typeof raw !== "object") {
    return { status: "REJECTED", reason: "release_manifest_missing" }
  }

  const manifest = readBuildGeneratedManifest(raw)
  if (!manifest) {
    return { status: "REJECTED", reason: "release_manifest_invalid" }
  }

  const cwd = input.cwd ?? process.cwd()
  const sourceTreePresent = releaseSourceTreePresent(cwd)
  if (!sourceTreePresent && !input.recompute) {
    return {
      status: "CONSUMED",
      manifest,
      sourceTreePresent: false,
      recomputedDigest: null,
    }
  }

  try {
    const recomputed = input.recompute
      ? await input.recompute()
      : await recomputeReleaseSourceDigest(cwd)
    if (
      recomputed.sourceDigest !== manifest.sourceDigest ||
      recomputed.sourceFileCount !== manifest.sourceFileCount
    ) {
      return { status: "REJECTED", reason: "release_manifest_stale" }
    }
    return {
      status: "CONSUMED",
      manifest,
      sourceTreePresent: true,
      recomputedDigest: recomputed.sourceDigest,
    }
  } catch {
    return { status: "REJECTED", reason: "release_manifest_mismatch" }
  }
}

async function recomputeReleaseSourceDigest(cwd: string) {
  const generator = path.join(cwd, "scripts/generate-release-manifest.mjs")
  const loaded = (await import(pathToFileURL(generator).href)) as {
    computeReleaseSourceDigest: (root?: string) => {
      sourceDigest: string
      sourceFileCount: number
    }
  }
  return loaded.computeReleaseSourceDigest(cwd)
}

export function classifyReleaseIdentity(input: {
  directorSuppliedSha?: string | null
  localCheckoutSha?: string | null
  suppliedGithubSha?: string | null
  runtimeDeploymentId?: string | null
  buildManifest?: ReleaseManifest | null
}) {
  return {
    directorSuppliedMetadata: input.directorSuppliedSha || "UNOBSERVED",
    localCheckoutIdentity: input.localCheckoutSha || "UNOBSERVED",
    suppliedGithubMetadata: input.suppliedGithubSha || "UNOBSERVED",
    runtimeDeploymentIdentity: input.runtimeDeploymentId || "UNOBSERVED",
    buildGeneratedSourceEvidence: input.buildManifest?.sourceDigest || "UNOBSERVED",
  }
}

/**
 * Independent source verification requires a build-generated digest recomputed
 * from the authorised source tree, plus a runtime deployment id.
 * Matching GitHub or Director-supplied SHAs is not sufficient.
 */
export function establishIndependentSourceVerification(input: {
  suppliedGithubSha?: string | null
  directorSuppliedSha?: string | null
  localCheckoutSha?: string | null
  runtimeDeploymentId?: string | null
  expectedDeploymentId?: string | null
  buildManifest?: ReleaseManifest | null
  independentlyRecomputedDigest?: string | null
  runtimeSourceFileCount?: number | null
  runtimeSchemaVersion?: number | null
}): IndependentSourceVerification {
  const manifest = input.buildManifest
    ? readBuildGeneratedManifest(input.buildManifest)
    : null

  if (!manifest) {
    return {
      status: "NOT_ESTABLISHED",
      reason: "build_generated_manifest_missing",
    }
  }

  if (!input.independentlyRecomputedDigest) {
    return {
      status: "NOT_ESTABLISHED",
      reason: "independent_source_recompute_missing",
    }
  }

  if (input.independentlyRecomputedDigest !== manifest.sourceDigest) {
    return {
      status: "NOT_ESTABLISHED",
      reason: "build_manifest_does_not_match_authorised_source",
    }
  }

  if (
    input.runtimeSourceFileCount != null &&
    input.runtimeSourceFileCount !== manifest.sourceFileCount
  ) {
    return {
      status: "NOT_ESTABLISHED",
      reason: "build_manifest_file_count_mismatch",
    }
  }

  if (
    input.runtimeSchemaVersion != null &&
    input.runtimeSchemaVersion !== manifest.schemaVersion
  ) {
    return {
      status: "NOT_ESTABLISHED",
      reason: "build_manifest_schema_mismatch",
    }
  }

  if (!input.runtimeDeploymentId || !input.expectedDeploymentId) {
    return {
      status: "NOT_ESTABLISHED",
      reason: "runtime_deployment_identity_unobserved",
    }
  }

  if (input.runtimeDeploymentId !== input.expectedDeploymentId) {
    return {
      status: "NOT_ESTABLISHED",
      reason: "runtime_deployment_identity_mismatch",
    }
  }

  // Supplied SHAs may corroborate after the digest and deployment checks.
  // Their presence alone never reaches this return.
  void input.suppliedGithubSha
  void input.directorSuppliedSha
  void input.localCheckoutSha

  return {
    status: "ESTABLISHED",
    sourceDigest: manifest.sourceDigest,
    deploymentId: input.runtimeDeploymentId,
  }
}

export function suppliedGithubMetadataAloneEstablishesVerification(
  suppliedGithubSha?: string | null,
): false {
  void suppliedGithubSha
  return false
}
