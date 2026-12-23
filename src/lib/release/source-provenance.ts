/**
 * Release identity classes for controlled Preview deployments.
 * Supplied GitHub metadata alone cannot establish independent source verification.
 */

import releaseManifest from "./release-manifest.json"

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
  if (manifest?.kind !== "build-generated-release-manifest") return null
  if (!/^[0-9a-f]{64}$/.test(manifest.sourceDigest || "")) return null
  if (!Number.isInteger(manifest.sourceFileCount) || manifest.sourceFileCount < 1) {
    return null
  }
  return manifest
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
