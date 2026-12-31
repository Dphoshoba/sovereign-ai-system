/**
 * EV-OPS-08C activation — Director infra update (256 MB / video-masters / deferred R2).
 * No live uploads, migrations, bucket creates, or spend.
 */
import { describe, expect, it } from "vitest"
import {
  AIJOB_CLAIM_MIGRATION_APPLIED,
  PREVIEW_AIJOB_CLAIM_OWNERSHIP_MIGRATION_SQL,
  STORAGE_ROUTE_SUPABASE_PRIVATE,
  VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
  YOUTUBE_LONG_TARGET_BYTES,
  buildAijobClaimMigrationPacket,
  buildDirectorCertifiedInfraVerifyReport,
  buildDirectorCertifiedStorageProbe,
  buildDirectorInfraEvidenceRegister,
  buildR2HumanActionsChecklist,
  buildVideoMastersBucketConfig,
  gateStagingCapacityAndPolicy,
  planResumableMediaStaging,
  requireApprovedMediaSha256,
} from "../../lib/youtube/cloud-staging"

describe("EV-OPS-08C activation — Director infra evidence", () => {
  it("registers 256 MB limit, video-masters primary, R2 deferred, AiJob absences", () => {
    const reg = buildDirectorInfraEvidenceRegister()
    expect(reg.globalFileSizeLimitBytes).toBe(VIDEO_MASTERS_DESIGN_LIMIT_BYTES)
    expect(reg.fiftyMbRestrictionResolved).toBe(true)
    expect(reg.preferredMediaPlane).toBe("supabase_private_video_masters")
    expect(reg.r2Provisioning).toBe("deferred")
    expect(reg.aijob.claimedByPresent).toBe(false)
    expect(reg.aijob.claimedAtPresent).toBe(false)
    expect(reg.aijob.claimedByIdxPresent).toBe(false)
    expect(reg.chosenRoute).toBe(STORAGE_ROUTE_SUPABASE_PRIVATE)
    expect(reg.migrationApplied).toBe(false)
    expect(reg.bucketCreated).toBe(false)
    expect(reg.liveStageExecuted).toBe(false)
  })

  it("Director-certified storage probe chooses private video-masters", async () => {
    const probe = await buildDirectorCertifiedStorageProbe()
    expect(probe.evidence.liveGlobalFileSizeLimitBytes).toBe(
      VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
    )
    expect(probe.longMasterSupported).toBe(true)
    expect(probe.chosenRoute).toBe(STORAGE_ROUTE_SUPABASE_PRIVATE)
  })

  it("Director-certified infra verify marks AiJob claim objects absent", () => {
    const report = buildDirectorCertifiedInfraVerifyReport({
      appSecretsBoundCount: 0,
    })
    expect(
      report.findings.find((f) => f.topic === "storage_global_limit")?.status,
    ).toBe("verified")
    expect(
      report.findings.find((f) => f.topic === "aijob_claimed_by")?.status,
    ).toBe("blocked")
    expect(
      report.findings.find((f) => f.topic === "aijob_claimed_at")?.status,
    ).toBe("blocked")
    expect(
      report.findings.find((f) => f.topic === "aijob_claimed_by_idx")?.status,
    ).toBe("blocked")
  })
})

describe("EV-OPS-08C activation — capacity gates + resumable plan", () => {
  const approved = "a".repeat(64)

  it("allows Long under 256 MB global + bucket with approved SHA", () => {
    const gate = gateStagingCapacityAndPolicy({
      plannedBytes: YOUTUBE_LONG_TARGET_BYTES,
      objectKey: "youtube-masters/art-1/long.bin",
      approvedSha256: approved,
      contentType: "video/mp4",
      globalFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
      bucketFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
    })
    expect(gate.ok).toBe(true)
  })

  it("blocks oversize, bad MIME, laptop path, and missing approved hash", () => {
    expect(
      gateStagingCapacityAndPolicy({
        plannedBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES + 1,
        objectKey: "youtube-masters/art-1/long.bin",
        approvedSha256: approved,
        contentType: "video/mp4",
        globalFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
        bucketFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
      }).ok,
    ).toBe(false)

    expect(
      gateStagingCapacityAndPolicy({
        plannedBytes: 1000,
        objectKey: "youtube-masters/art-1/long.bin",
        approvedSha256: approved,
        contentType: "text/plain",
        globalFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
        bucketFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
      }).ok,
    ).toBe(false)

    expect(
      gateStagingCapacityAndPolicy({
        plannedBytes: 1000,
        objectKey: "C:\\\\Users\\\\video.mp4",
        approvedSha256: approved,
        contentType: "video/mp4",
        globalFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
        bucketFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
      }).ok,
    ).toBe(false)

    expect(
      gateStagingCapacityAndPolicy({
        plannedBytes: 1000,
        objectKey: "youtube-masters/art-1/long.bin",
        approvedSha256: null,
        contentType: "video/mp4",
        globalFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
        bucketFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
      }).ok,
    ).toBe(false)
  })

  it("plans resumable staging without live upload and preserves approved SHA", () => {
    const result = planResumableMediaStaging({
      articleId: "art-activate-1",
      kind: "long-form",
      totalBytes: YOUTUBE_LONG_TARGET_BYTES,
      approvedSha256: approved,
      contentType: "video/mp4",
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.plan.liveStageExecuted).toBe(false)
    expect(result.plan.status).toBe("planned_not_executed")
    expect(result.plan.bucketName).toBe("video-masters")
    expect(result.plan.approvedSha256).toBe(approved)
    expect(result.plan.chunks.length).toBeGreaterThan(1)
    expect(requireApprovedMediaSha256(result.plan.approvedSha256).ok).toBe(true)
  })

  it("refuses resumable plan when capacity gate fails", () => {
    const result = planResumableMediaStaging({
      articleId: "art-activate-over",
      kind: "long-form",
      totalBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES + 10,
      approvedSha256: approved,
    })
    expect(result.ok).toBe(false)
  })
})

describe("EV-OPS-08C activation — migration SQL + bucket instructions (not applied/created)", () => {
  it("exposes exact Preview-only migration SQL and applied=false", () => {
    const packet = buildAijobClaimMigrationPacket()
    expect(packet.applied).toBe(false)
    expect(AIJOB_CLAIM_MIGRATION_APPLIED).toBe(false)
    expect(packet.sql).toContain('ADD COLUMN IF NOT EXISTS "claimedBy"')
    expect(packet.sql).toContain('ADD COLUMN IF NOT EXISTS "claimedAt"')
    expect(packet.sql).toContain("AiJob_claimedBy_idx")
    expect(packet.sql).toBe(PREVIEW_AIJOB_CLAIM_OWNERSHIP_MIGRATION_SQL)
    expect(packet.productionProjectRefForbidden).toBe("kqptdgbttfuqkzxzbazw")
  })

  it("bucket config is private with creation instructions and bucketCreated=false", () => {
    const cfg = buildVideoMastersBucketConfig()
    expect(cfg.bucketCreated).toBe(false)
    expect(cfg.public).toBe(false)
    expect(cfg.acl).toBe("private")
    expect(cfg.fileSizeLimitBytes).toBe(VIDEO_MASTERS_DESIGN_LIMIT_BYTES)
    expect(cfg.creationInstructions.length).toBeGreaterThan(5)
  })

  it("R2 checklist is deferred with video-masters preferred", () => {
    const checklist = buildR2HumanActionsChecklist()
    expect(checklist.r2Provisioning).toBe("deferred")
    expect(checklist.mediaPlanePreferred).toBe("supabase_private_video_masters")
    expect(checklist.resourcesCreated).toBe(false)
    expect(checklist.spendIncurredAud).toBe(0)
  })
})
