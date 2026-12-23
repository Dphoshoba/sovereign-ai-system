/**
 * EV-OPS-08E M4 — independent source provenance.
 * Supplied GitHub metadata alone cannot establish verification.
 */
import { describe, expect, it } from "vitest"
import { computeReleaseSourceDigest } from "../../scripts/generate-release-manifest.mjs"
import {
  classifyReleaseIdentity,
  establishIndependentSourceVerification,
  consumeRuntimeReleaseManifest,
  readBuildGeneratedManifest,
  suppliedGithubMetadataAloneEstablishesVerification,
} from "../../src/lib/release/source-provenance"
import manifest from "../../src/lib/release/release-manifest.json"

describe("EV-OPS-08E M4 independent source provenance", () => {
  it("keeps Director, checkout, GitHub, build, and runtime classes distinct", () => {
    const classified = classifyReleaseIdentity({
      directorSuppliedSha: "director-supplied",
      localCheckoutSha: "local-checkout",
      suppliedGithubSha: "github-supplied",
      runtimeDeploymentId: "dpl_runtime",
      buildManifest: manifest,
    })
    expect(classified.directorSuppliedMetadata).toBe("director-supplied")
    expect(classified.localCheckoutIdentity).toBe("local-checkout")
    expect(classified.suppliedGithubMetadata).toBe("github-supplied")
    expect(classified.runtimeDeploymentIdentity).toBe("dpl_runtime")
    expect(classified.buildGeneratedSourceEvidence).toBe(manifest.sourceDigest)
  })

  it("refuses to treat supplied GitHub metadata as independent verification", () => {
    expect(suppliedGithubMetadataAloneEstablishesVerification("6c4fe0d7")).toBe(false)
    const result = establishIndependentSourceVerification({
      suppliedGithubSha: "6c4fe0d7bba7f65139707e505b235fdf032c86cd",
      directorSuppliedSha: "6c4fe0d7bba7f65139707e505b235fdf032c86cd",
      localCheckoutSha: "6c4fe0d7bba7f65139707e505b235fdf032c86cd",
    })
    expect(result.status).toBe("NOT_ESTABLISHED")
  })

  it("requires an independent recompute of the build-generated digest", () => {
    const missing = establishIndependentSourceVerification({
      buildManifest: manifest,
      runtimeDeploymentId: "dpl_PreviewIdentityFixture001",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(missing).toEqual({
      status: "NOT_ESTABLISHED",
      reason: "independent_source_recompute_missing",
    })

    const mismatch = establishIndependentSourceVerification({
      buildManifest: manifest,
      independentlyRecomputedDigest: "0".repeat(64),
      runtimeDeploymentId: "dpl_PreviewIdentityFixture001",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(mismatch.status).toBe("NOT_ESTABLISHED")
  })

  it("establishes verification only after digest recompute and deployment binding", async () => {
    const recomputed = computeReleaseSourceDigest()
    const liveManifest = {
      schemaVersion: 1,
      kind: "build-generated-release-manifest",
      sourceDigest: recomputed.sourceDigest,
      sourceFileCount: recomputed.sourceFileCount,
      generatedBy: "scripts/generate-release-manifest.mjs",
    }
    expect(readBuildGeneratedManifest(manifest)).not.toBeNull()
    expect(readBuildGeneratedManifest(liveManifest)?.sourceDigest).toBe(
      recomputed.sourceDigest,
    )

    const established = establishIndependentSourceVerification({
      suppliedGithubSha: "github-supplied-only",
      buildManifest: liveManifest,
      independentlyRecomputedDigest: recomputed.sourceDigest,
      runtimeDeploymentId: "dpl_PreviewIdentityFixture001",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(established).toEqual({
      status: "ESTABLISHED",
      sourceDigest: recomputed.sourceDigest,
      deploymentId: "dpl_PreviewIdentityFixture001",
    })

    const wrongDeploy = establishIndependentSourceVerification({
      buildManifest: liveManifest,
      independentlyRecomputedDigest: recomputed.sourceDigest,
      runtimeDeploymentId: "dpl_other",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(wrongDeploy.status).toBe("NOT_ESTABLISHED")

    const consumed = await consumeRuntimeReleaseManifest({
      manifest: liveManifest,
    })
    expect(consumed.status).toBe("CONSUMED")
    if (consumed.status === "CONSUMED") {
      expect(consumed.manifest.sourceDigest).toBe(recomputed.sourceDigest)
    }
  })
})
