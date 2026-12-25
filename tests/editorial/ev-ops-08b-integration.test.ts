/**
 * EV-OPS-08B integration hardening (M1–M4).
 * Mocked / synthetic only. No live providers, credentials, or uploads.
 */
import { afterEach, describe, expect, it } from "vitest"
import { InMemoryMediaStagingStore } from "../../lib/youtube/cloud-staging"
import {
  claimNextYoutubeUploadJob,
  refuseForeignOwnershipTakeover,
  tryClaimSpecificYoutubeJob,
  workerOwnsRunningJob,
  YOUTUBE_UPLOAD_LONG_JOB,
  YOUTUBE_UPLOAD_SHORTS_JOB,
} from "../../lib/youtube/cloud-jobs"
import {
  isPrivatePublishAtPreferred,
  YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV,
} from "../../lib/youtube/publish-at-strategy"
import {
  WEBSITE_INVITATION_ENFORCEMENT_ENV,
  websiteInvitationGateReason,
} from "../../lib/editorial/website-invitation"
import { transitionArticleLifecycle } from "../../lib/publishing/article-lifecycle"
import { computeArticleAuditFingerprint } from "../../lib/research/article-audit-fingerprint"
import { computePackageFingerprint } from "../../lib/publishing/distribution-scope"
import {
  RESEARCH_AUDIT_FINGERPRINT_ACTION,
  serializeArticleAuditAssociation,
} from "../../lib/research/article-audit-association"
import {
  buildMockedPrivatePublishAtStatus,
  cloudMediaObjectKey,
  EIGHT_DESTINATION_IDS,
  isCloudRelativeObjectKey,
  runSyntheticCloudLifecycle,
} from "../../lib/publishing/synthetic-cloud-lifecycle"
import {
  decideAmbiguousNeverBlindRetries,
  runFailureMatrixSmoke,
} from "../../lib/publishing/synthetic-failure-matrix"
import type {
  YoutubeWorkerJob,
  YoutubeWorkerStore,
} from "../../lib/youtube/worker/media-worker"

const PKG_FP = "a".repeat(64)
const ART_ID = "art-08b-1"
const CONTENT_FP = "b".repeat(64)

function tinyBytes(label: string): Uint8Array {
  return new TextEncoder().encode(`ev-ops-08b-fixture:${label}`)
}

function matchesWhere(
  job: YoutubeWorkerJob,
  where: Record<string, unknown>,
): boolean {
  if (typeof where.id === "string" && job.id !== where.id) return false
  const notIn = (where.id as { notIn?: string[] } | undefined)?.notIn
  if (notIn && notIn.includes(job.id)) return false
  if (where.status !== undefined && job.status !== where.status) return false
  if (typeof where.type === "string" && job.type !== where.type) return false
  const types = (where.type as { in?: string[] } | undefined)?.in
  if (types && !types.includes(String(job.type))) return false
  const scheduledAt = (where.scheduledAt as { lte?: Date } | undefined)?.lte
  if (scheduledAt) {
    if (job.scheduledAt == null) return false
    if (new Date(job.scheduledAt).getTime() > scheduledAt.getTime()) return false
  }
  if (where.claimedBy !== undefined && job.claimedBy !== where.claimedBy) {
    return false
  }
  return true
}

function createJobStore(seed: YoutubeWorkerJob[]): YoutubeWorkerStore & {
  jobs: YoutubeWorkerJob[]
} {
  const jobs = seed.map((j) => ({
    ...j,
    payload: j.payload ? { ...j.payload } : j.payload,
  }))
  return {
    jobs,
    aiJob: {
      findFirst: async ({ where }) =>
        jobs.find((j) => matchesWhere(j, where)) ?? null,
      updateMany: async ({ where, data }) => {
        const job = jobs.find((j) => matchesWhere(j, where))
        if (!job) return { count: 0 }
        Object.assign(job, data)
        return { count: 1 }
      },
      update: async ({ where, data }) => {
        const job = jobs.find((j) => j.id === where.id)
        if (!job) throw new Error("missing")
        Object.assign(job, data)
        return job
      },
    },
    operationalEvent: { create: async () => ({}) },
  }
}

function authorisedUploadJob(
  overrides: Partial<YoutubeWorkerJob> & { id: string; type: string },
): YoutubeWorkerJob {
  return {
    status: "queued",
    scheduledAt: new Date("2026-12-16T20:30:00.000Z"),
    payload: {
      articleId: ART_ID,
      packageFingerprint: PKG_FP,
      authorised: true,
    },
    ...overrides,
    payload: {
      articleId: ART_ID,
      packageFingerprint: PKG_FP,
      authorised: true,
      ...(overrides.payload ?? {}),
    },
  }
}

describe("EV-OPS-08B M1 — ownership + invitation entry points", () => {
  const prevInvitation = process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
  const prevPublishAt = process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV]

  afterEach(() => {
    if (prevInvitation === undefined) {
      delete process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
    } else {
      process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = prevInvitation
    }
    if (prevPublishAt === undefined) {
      delete process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV]
    } else {
      process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV] = prevPublishAt
    }
  })

  it("sets running status and worker ownership on successful claim", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-own-1", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const result = await tryClaimSpecificYoutubeJob({
      store,
      jobId: "job-own-1",
      workerId: "worker-a",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(result.claimed).toBe(true)
    if (!result.claimed) return
    expect(result.status).toBe("running")
    expect(result.claimedBy).toBe("worker-a")
    expect(result.claimedAt).toEqual(now)
    expect(store.jobs[0].status).toBe("running")
    expect(store.jobs[0].claimedBy).toBe("worker-a")
    expect(store.jobs[0].claimedAt).toEqual(now)
    expect(workerOwnsRunningJob(store.jobs[0], "worker-a")).toBe(true)
    expect(workerOwnsRunningJob(store.jobs[0], "worker-b")).toBe(false)
  })

  it("refuses foreign ownership takeover while job is running", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-own-2", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const first = await tryClaimSpecificYoutubeJob({
      store,
      jobId: "job-own-2",
      workerId: "worker-a",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(first.claimed).toBe(true)

    const steal = await refuseForeignOwnershipTakeover({
      store,
      jobId: "job-own-2",
      workerId: "worker-b",
    })
    expect(steal.ok).toBe(false)
    if (!steal.ok) {
      expect(steal.code).toBe("ownership_held_by_other")
      expect(steal.claimedBy).toBe("worker-a")
    }
    // Owner still holds; status unchanged.
    expect(store.jobs[0].claimedBy).toBe("worker-a")
    expect(store.jobs[0].status).toBe("running")

    const ownerOk = await refuseForeignOwnershipTakeover({
      store,
      jobId: "job-own-2",
      workerId: "worker-a",
    })
    expect(ownerOk.ok).toBe(true)
  })

  it("concurrent race: exactly one worker owns the running claim", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-race", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const args = {
      store,
      jobId: "job-race",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    } as const
    const [a, b] = await Promise.all([
      tryClaimSpecificYoutubeJob({ ...args, workerId: "worker-a" }),
      tryClaimSpecificYoutubeJob({ ...args, workerId: "worker-b" }),
    ])
    const winners = [a, b].filter((r) => r.claimed)
    const losers = [a, b].filter((r) => !r.claimed)
    expect(winners).toHaveLength(1)
    expect(losers).toHaveLength(1)
    if (!winners[0].claimed || losers[0].claimed) return
    expect(winners[0].status).toBe("running")
    expect(["worker-a", "worker-b"]).toContain(winners[0].claimedBy)
    // Loser may see not_queued (validation after peer claim) or lost_race
    // (validation before peer's updateMany completes) — both are safe refusals.
    expect(["lost_race", "not_queued"]).toContain(losers[0].code)
    expect(store.jobs[0].status).toBe("running")
    expect(store.jobs[0].claimedBy).toBe(winners[0].claimedBy)
  })

  it("claimNext records ownership on returned running job", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-next", type: YOUTUBE_UPLOAD_SHORTS_JOB }),
    ])
    const job = await claimNextYoutubeUploadJob({
      store,
      workerId: "worker-c",
      kind: YOUTUBE_UPLOAD_SHORTS_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(job?.status).toBe("running")
    expect(job?.claimedBy).toBe("worker-c")
    expect(job?.claimedAt).toEqual(now)
  })

  it("invitation default-off leaves all five entry gates open; flag-on blocks missing", async () => {
    const missing = "Body without invitation."
    const valid = `See [NIST](https://www.nist.gov/artificial-intelligence).\n\nFor more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).`

    delete process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
    expect(websiteInvitationGateReason(missing)).toBeNull()
    expect(websiteInvitationGateReason(valid)).toBeNull()

    process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = "1"
    expect(websiteInvitationGateReason(missing)).toMatch(/missing_website_invitation/)
    expect(websiteInvitationGateReason(valid)).toBeNull()

    const auditCreatedAt = new Date("2026-12-13T00:00:00.000Z")
    function buildArticle(content: string, status: string) {
      const articleState = {
        title: "08B invitation",
        excerpt: "Evidence-backed.",
        content,
        category: "ai-tools",
        seoTitle: "08B invitation",
        seoDescription: "Gate coverage",
        seoKeywords: "invitation",
        featuredImage: null,
      }
      const sourceUrls = content.includes("nist.gov")
        ? ["https://www.nist.gov/artificial-intelligence"]
        : []
      const fp = computeArticleAuditFingerprint(articleState, sourceUrls)
      return {
        id: "invite-08b",
        ...articleState,
        status,
        scheduledFor: null as Date | null,
        publishedAt: null as Date | null,
        approvedAt:
          status === "approved" || status === "scheduled"
            ? auditCreatedAt
            : null,
        approvedBy:
          status === "approved" || status === "scheduled" ? "director" : null,
        researchSources: [] as Array<{
          title: string | null
          url: string | null
          sourceType: string | null
          authorityScore: number
          trustScore: number
        }>,
        researchAudits: [
          {
            id: "audit-08b",
            articleId: "invite-08b",
            createdAt: auditCreatedAt,
            consensusScore: 90,
            sourceQualityScore: 80,
            averageVerificationScore: 80,
            unverifiedCount: 0,
            publicationRecommendation: "publish-ready",
            specificationVersion: null,
            disputes: null,
            facts: [
              {
                verificationStatus: "verified",
                verificationMethod: "exact",
                verificationCount: 2,
                supportingSources: [
                  {
                    sourceUrl:
                      "https://www.nist.gov/itl/ai-risk-management-framework",
                  },
                  {
                    sourceUrl: "https://airc.nist.gov/airmf-resources/airmf/",
                  },
                ],
              },
            ],
          },
        ],
        reviewNotes: [
          {
            action: RESEARCH_AUDIT_FINGERPRINT_ACTION,
            note: serializeArticleAuditAssociation({
              auditId: "audit-08b",
              contentFingerprint: fp,
              createdAt: auditCreatedAt,
            }),
          },
        ] as Array<{ action: string; note: string | null }>,
      }
    }

    let article = buildArticle(missing, "review-required")
    let updated = false
    const store = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => {
        const tx = {
          $queryRaw: async () => [],
          article: {
            findUnique: async () => article,
            update: async ({ data }: { data: Record<string, unknown> }) => {
              updated = true
              article = { ...article, ...data } as typeof article
              return article
            },
          },
          articleReviewNote: {
            create: async ({ data }: { data: Record<string, unknown> }) => {
              updated = true
              article.reviewNotes = [
                ...article.reviewNotes,
                {
                  action: String(data.action),
                  note: (data.note as string) ?? null,
                },
              ]
              return data
            },
          },
          publishingQueue: { update: async () => ({}) },
        }
        return fn(tx)
      },
    }

    // Default-off behavioural: prepare / approve / schedule / publish proceed.
    delete process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
    updated = false
    article = buildArticle(missing, "review-required")
    expect(
      (
        await transitionArticleLifecycle(
          { articleId: "invite-08b", transition: "approve", actor: "director" },
          { prisma: store },
        )
      ).ok,
    ).toBe(true)

    article = buildArticle(missing, "approved")
    updated = false
    expect(
      (
        await transitionArticleLifecycle(
          {
            articleId: "invite-08b",
            transition: "schedule",
            actor: "director",
            scheduledFor: new Date("2026-12-16T20:30:00.000Z"),
          },
          { prisma: store },
        )
      ).ok,
    ).toBe(true)
    expect(updated).toBe(true)

    article = buildArticle(missing, "scheduled")
    article.scheduledFor = new Date("2026-12-16T20:30:00.000Z")
    updated = false
    expect(
      (
        await transitionArticleLifecycle(
          {
            articleId: "invite-08b",
            transition: "publish",
            actor: "director",
            requireDueAt: new Date("2026-12-16T20:31:00.000Z"),
          },
          { prisma: store },
        )
      ).ok,
    ).toBe(true)

    const { prepareArticleForReview } = await import(
      "../../lib/research/prepare-article-for-review"
    )
    const prepareArticle = {
      id: "prep-08b",
      title: "Prep",
      slug: "prep-08b",
      excerpt: null,
      content: missing,
      category: "ai-tools",
      seoTitle: null,
      seoDescription: null,
      seoKeywords: null,
      featuredImage: null,
      status: "draft",
      researchSources: [],
      researchAudits: [],
      reviewNotes: [],
    }
    let prepareUpdated = false
    const prepareStore = {
      article: {
        findUnique: async () => prepareArticle,
        update: async () => {
          prepareUpdated = true
          return prepareArticle
        },
      },
      researchSource: {
        deleteMany: async () => {
          prepareUpdated = true
          return { count: 0 }
        },
        createMany: async () => {
          prepareUpdated = true
          return { count: 0 }
        },
      },
      researchAudit: {
        create: async () => {
          prepareUpdated = true
          return { id: "x" }
        },
      },
      articleReviewNote: {
        create: async () => {
          prepareUpdated = true
          return {}
        },
      },
      $transaction: async <T>(fn: (tx: typeof prepareStore) => Promise<T>) =>
        fn(prepareStore),
    }
    // Default-off prepare may proceed past invitation (may fail later on evidence).
    const prepOff = await prepareArticleForReview("prep-08b", {
      prisma: prepareStore as never,
      collectEvidence: async () =>
        ({ ok: true, evidence: [], diagnostics: [] }) as never,
    })
    expect(prepOff.ok === false && prepOff.code === "website_invitation").toBe(
      false,
    )

    // Flag-on: each entry blocks missing invitation without persistence.
    process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = "1"
    prepareUpdated = false
    const prepOn = await prepareArticleForReview("prep-08b", {
      prisma: prepareStore as never,
      collectEvidence: async () =>
        ({ ok: true, evidence: [], diagnostics: [] }) as never,
    })
    expect(prepOn.ok).toBe(false)
    if (!prepOn.ok) expect(prepOn.code).toBe("website_invitation")
    expect(prepareUpdated).toBe(false)

    for (const transition of ["approve", "schedule", "publish"] as const) {
      article =
        transition === "approve"
          ? buildArticle(missing, "review-required")
          : transition === "schedule"
            ? buildArticle(missing, "approved")
            : buildArticle(missing, "scheduled")
      if (transition === "publish") {
        article.scheduledFor = new Date("2026-12-16T20:30:00.000Z")
      }
      updated = false
      const blocked = await transitionArticleLifecycle(
        {
          articleId: "invite-08b",
          transition,
          actor: "director",
          scheduledFor:
            transition === "schedule"
              ? new Date("2026-12-16T20:30:00.000Z")
              : undefined,
          requireDueAt:
            transition === "publish"
              ? new Date("2026-12-16T20:31:00.000Z")
              : undefined,
        },
        { prisma: store },
      )
      expect(blocked.ok).toBe(false)
      if (!blocked.ok) expect(blocked.code).toBe("website_invitation")
      expect(updated).toBe(false)
    }

    // Revise: default-off accepts missing; flag-on blocks without persistence.
    const { revisePublishedArticleContent } = await import(
      "../../lib/publishing/article-lifecycle"
    )
    const published = buildArticle(valid, "published")
    published.publishedAt = new Date("2026-12-16T20:30:14.000Z")
    const currentFp = computeArticleAuditFingerprint(published, [
      "https://www.nist.gov/artificial-intelligence",
    ])
    published.reviewNotes = [
      {
        action: RESEARCH_AUDIT_FINGERPRINT_ACTION,
        note: serializeArticleAuditAssociation({
          auditId: "audit-08b",
          contentFingerprint: currentFp,
          createdAt: auditCreatedAt,
        }),
      },
    ]
    const proposed = `See [NIST](https://www.nist.gov/artificial-intelligence).\n\nNo invitation.`
    const approvedFp = computeArticleAuditFingerprint(
      { ...published, content: proposed },
      ["https://www.nist.gov/artificial-intelligence"],
    )
    const reviseStore = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => {
        const tx = {
          $queryRaw: async () => [],
          article: {
            findUnique: async () => published,
            update: async ({ data }: { data: Record<string, unknown> }) => {
              Object.assign(published, data)
              return published
            },
          },
          articleReviewNote: { create: async () => ({}) },
          publishingQueue: { update: async () => ({}) },
        }
        return fn(tx)
      },
    }
    delete process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
    const reviseOff = await revisePublishedArticleContent(
      {
        articleId: "invite-08b",
        reason: "08B default-off revise",
        content: proposed,
        expectedCurrentContentFingerprint: currentFp,
        approvedRevisionContentFingerprint: approvedFp,
        directorRevisionApproval: {
          approverIdentity: "director",
          approvedAt: "2026-12-18T00:00:00.000Z",
          statement: "Authorised revision for default-off test.",
          boundExpectedCurrentFingerprint: currentFp,
          boundApprovedRevisionFingerprint: approvedFp,
        },
        actor: "director",
      },
      { prisma: reviseStore },
    )
    expect(reviseOff.ok === false && reviseOff.code === "website_invitation").toBe(
      false,
    )

    // Reset published content for flag-on block.
    published.content = valid
    process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = "1"
    const before = published.content
    const reviseOn = await revisePublishedArticleContent(
      {
        articleId: "invite-08b",
        reason: "08B flag-on revise",
        content: proposed,
        expectedCurrentContentFingerprint: currentFp,
        approvedRevisionContentFingerprint: approvedFp,
        directorRevisionApproval: {
          approverIdentity: "director",
          approvedAt: "2026-12-18T00:00:00.000Z",
          statement: "Authorised revision for flag-on test.",
          boundExpectedCurrentFingerprint: currentFp,
          boundApprovedRevisionFingerprint: approvedFp,
        },
        actor: "director",
      },
      { prisma: reviseStore },
    )
    expect(reviseOn.ok).toBe(false)
    if (!reviseOn.ok) expect(reviseOn.code).toBe("website_invitation")
    expect(published.content).toBe(before)
  })

  it("does not change fingerprint hashers", () => {
    const body = {
      title: "Hasher stability",
      excerpt: "x",
      content: "Body\n\nFor more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).",
      category: "ai-tools",
      seoTitle: "Hasher",
      seoDescription: "stable",
      seoKeywords: "a",
      featuredImage: null,
    }
    const a = computeArticleAuditFingerprint(body, [])
    const b = computeArticleAuditFingerprint(body, [])
    expect(a).toBe(b)
    expect(a).toHaveLength(64)
    const pkgInput = {
      articleId: "hasher-08b",
      contentFingerprint: a,
      featuredImage: null,
      seoTitle: "Hasher",
      seoDescription: "stable",
      seoKeywords: "a",
      xContent: null,
      linkedinContent: null,
      newsletterSubject: null,
      newsletterPreview: null,
      newsletterBody: null,
      channels: ["x"] as const,
      scheduledFor: null,
    }
    const pkg = computePackageFingerprint(pkgInput)
    expect(pkg).toHaveLength(64)
    expect(computePackageFingerprint(pkgInput)).toBe(pkg)
  })
})

describe("EV-OPS-08B M2 — full synthetic lifecycle", () => {
  it("runs Prepare→Report for all eight destinations independently (mocked)", async () => {
    const staging = new InMemoryMediaStagingStore()
    const now = new Date("2026-12-16T20:30:00.000Z")
    const ytStore = createJobStore([
      authorisedUploadJob({
        id: "job-long-m2",
        type: YOUTUBE_UPLOAD_LONG_JOB,
        payload: { articleId: ART_ID, packageFingerprint: PKG_FP, authorised: true },
      }),
      authorisedUploadJob({
        id: "job-shorts-m2",
        type: YOUTUBE_UPLOAD_SHORTS_JOB,
        payload: { articleId: ART_ID, packageFingerprint: PKG_FP, authorised: true },
      }),
    ])

    const result = await runSyntheticCloudLifecycle({
      staging,
      youtubeStore: ytStore,
      workerId: "m2-worker",
      preferPrivatePublishAt: true,
      fixture: {
        articleId: ART_ID,
        title: "Synthetic eight",
        slug: "synthetic-eight",
        contentFingerprint: CONTENT_FP,
        packageFingerprint: PKG_FP,
        scheduledForUtc: "2026-12-16T20:30:00.000Z",
        adelaideWallClock: "Thursday 17 December 2026, 7:00 am ACDT",
        applicationPinCommit: "19ff97b7",
        applicationDeploymentId: "dpl_synthetic_08b",
        monitorCheckoutSha: "297352d2",
        destinations: [...EIGHT_DESTINATION_IDS],
        closingInvitationPresent: true,
        media: {
          longForm: tinyBytes("long"),
          shorts: tinyBytes("shorts"),
          thumbnail: tinyBytes("thumb"),
        },
        providerReceipts: {
          website: "site-ok",
          x: "tweet-1",
          newsletter: "nl-1",
          linkedin: "li-1",
          threads: "th-1",
          facebook: "fb-1",
        },
        // YT remain UNKNOWN without live provider — six SUCCESS preserved pattern.
        youtube: {
          longOutcome: "UNKNOWN",
          shortsOutcome: "UNKNOWN",
        },
        now,
      },
    })

    expect(result.phases).toEqual([
      "prepare",
      "audit",
      "approval",
      "staging",
      "schedule",
      "dispatch",
      "publication",
      "reconciliation",
      "report_a",
      "report_b",
    ])
    expect(result.destinations).toHaveLength(8)
    expect(result.staging.longForm && result.staging.shorts && result.staging.thumbnail).toBe(
      true,
    )
    expect(result.youtubeClaims.longJobId).toBe("job-long-m2")
    expect(result.youtubeClaims.shortsJobId).toBe("job-shorts-m2")
    expect(result.youtubeClaims.longOwnedBy).toBe("m2-worker")
    expect(result.youtubeClaims.shortsOwnedBy).toBe("m2-worker-shorts")
    expect(result.summaryDestinationCount).toBe(8)
    expect(result.reportADecision).toBe("PASS")
    // YT UNKNOWN → not full PASS on Report B
    expect(result.reportBDecision).not.toBe("PASS")
    const success = result.destinations.filter((d) => d.outcome === "SUCCESS")
    expect(success).toHaveLength(6)
    const yt = result.destinations.filter((d) =>
      d.id.startsWith("youtube"),
    )
    expect(yt.every((d) => d.outcome === "UNKNOWN")).toBe(true)
  })

  it("treats each destination outcome independently", async () => {
    const staging = new InMemoryMediaStagingStore()
    const result = await runSyntheticCloudLifecycle({
      staging,
      fixture: {
        articleId: "art-partial",
        title: "Partial",
        slug: "partial",
        contentFingerprint: CONTENT_FP,
        packageFingerprint: PKG_FP,
        scheduledForUtc: "2026-12-16T20:30:00.000Z",
        adelaideWallClock: "Thursday 17 December 2026, 7:00 am ACDT",
        applicationPinCommit: "19ff97b7",
        applicationDeploymentId: "dpl_partial",
        monitorCheckoutSha: "297352d2",
        destinations: [...EIGHT_DESTINATION_IDS],
        closingInvitationPresent: true,
        media: {
          longForm: tinyBytes("l"),
          shorts: tinyBytes("s"),
          thumbnail: tinyBytes("t"),
        },
        providerReceipts: {
          website: "ok",
          x: "tweet",
          newsletter: null,
          linkedin: "li",
          threads: "th",
          facebook: "fb",
        },
        youtube: {
          longOutcome: "UNKNOWN",
          shortsOutcome: "blocked",
        },
      },
    })
    expect(
      result.destinations.find((d) => d.id === "newsletter")?.outcome,
    ).toBe("missing_provider_receipt")
    expect(result.destinations.find((d) => d.id === "x")?.outcome).toBe(
      "SUCCESS",
    )
    expect(
      result.destinations.find((d) => d.id === "youtube-shorts")?.outcome,
    ).toBe("blocked")
  })
})

describe("EV-OPS-08B M3 — failure / recovery matrix", () => {
  it("covers required failure scenarios without blind-retrying ambiguous", () => {
    const matrix = runFailureMatrixSmoke()
    const ids = new Set(matrix.map((m) => m.scenario))
    for (const required of [
      "interrupted_upload",
      "acceptance_without_receipt",
      "duplicate_scheduler",
      "expired_credentials",
      "missing_media",
      "corrupt_media",
      "stale_package_fp",
      "reschedule",
      "cancel",
      "missing_invitation",
      "delayed_execution",
      "txn_rollback",
      "partial_destination_success",
    ] as const) {
      expect(ids.has(required)).toBe(true)
    }
    expect(matrix.every((m) => m.blindRetryForbidden)).toBe(true)
    const ambiguous = decideAmbiguousNeverBlindRetries()
    expect(ambiguous.action).toBe("block_retry")
    expect(ambiguous.blindRetryForbidden).toBe(true)
  })

  it("concurrent workers lose the race safely", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-cw", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const [a, b, c] = await Promise.all([
      tryClaimSpecificYoutubeJob({
        store,
        jobId: "job-cw",
        workerId: "w1",
        kind: YOUTUBE_UPLOAD_LONG_JOB,
        expectedArticleId: ART_ID,
        expectedPackageFingerprint: PKG_FP,
        now,
      }),
      tryClaimSpecificYoutubeJob({
        store,
        jobId: "job-cw",
        workerId: "w2",
        kind: YOUTUBE_UPLOAD_LONG_JOB,
        expectedArticleId: ART_ID,
        expectedPackageFingerprint: PKG_FP,
        now,
      }),
      tryClaimSpecificYoutubeJob({
        store,
        jobId: "job-cw",
        workerId: "w3",
        kind: YOUTUBE_UPLOAD_LONG_JOB,
        expectedArticleId: ART_ID,
        expectedPackageFingerprint: PKG_FP,
        now,
      }),
    ])
    expect([a, b, c].filter((r) => r.claimed)).toHaveLength(1)
  })

  it("stale package fingerprint refuses claim on both entry points", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-stale", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const specific = await tryClaimSpecificYoutubeJob({
      store,
      jobId: "job-stale",
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: "f".repeat(64),
      now,
    })
    expect(specific.claimed).toBe(false)
    if (!specific.claimed) {
      expect(specific.code).toBe("package_identity_mismatch")
    }
    const next = await claimNextYoutubeUploadJob({
      store,
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: "f".repeat(64),
      now,
    })
    expect(next).toBeNull()
  })
})

describe("EV-OPS-08B M4 — laptop independence", () => {
  afterEach(() => {
    delete process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV]
  })

  it("stages synthetic media with cloud-relative keys only", async () => {
    const key = cloudMediaObjectKey("art-1", "long")
    expect(isCloudRelativeObjectKey(key)).toBe(true)
    expect(isCloudRelativeObjectKey("C:\\\\Users\\\\David\\\\video.mp4")).toBe(
      false,
    )
    expect(isCloudRelativeObjectKey("/Users/david/video.mp4")).toBe(false)
    expect(isCloudRelativeObjectKey("\\\\NAS\\\\share\\\\v.mp4")).toBe(false)

    const staging = new InMemoryMediaStagingStore()
    const result = await runSyntheticCloudLifecycle({
      staging,
      fixture: {
        articleId: "art-laptop",
        title: "Laptop free",
        slug: "laptop-free",
        contentFingerprint: CONTENT_FP,
        packageFingerprint: PKG_FP,
        scheduledForUtc: "2026-12-16T20:30:00.000Z",
        adelaideWallClock: "Thursday 17 December 2026, 7:00 am ACDT",
        applicationPinCommit: "19ff97b7",
        applicationDeploymentId: "dpl_laptop",
        monitorCheckoutSha: "297352d2",
        destinations: ["website", "youtube-long", "youtube-shorts"],
        closingInvitationPresent: true,
        media: {
          longForm: tinyBytes("long"),
          shorts: tinyBytes("shorts"),
          thumbnail: tinyBytes("thumb"),
        },
        youtube: { longOutcome: "UNKNOWN", shortsOutcome: "UNKNOWN" },
      },
    })
    expect(result.laptopIndependentPaths).toBe(true)
    expect(result.staging.objectKeys.every(isCloudRelativeObjectKey)).toBe(true)
  })

  it("keeps Long and Shorts independent under private+publishAt mocks", async () => {
    expect(isPrivatePublishAtPreferred()).toBe(false)
    const long = buildMockedPrivatePublishAtStatus({
      scheduledFor: "2026-12-16T20:30:00.000Z",
      preferPrivatePublishAt: true,
    })
    const shorts = buildMockedPrivatePublishAtStatus({
      scheduledFor: "2026-12-16T20:30:00.000Z",
      preferPrivatePublishAt: true,
    })
    expect(long.privacyStatus).toBe("private")
    expect(long.publishAt).toBe("2026-12-16T20:30:00.000Z")
    expect(shorts.privacyStatus).toBe("private")
    expect(shorts.publishAt).toBe("2026-12-16T20:30:00.000Z")

    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-l", type: YOUTUBE_UPLOAD_LONG_JOB }),
      authorisedUploadJob({ id: "job-s", type: YOUTUBE_UPLOAD_SHORTS_JOB }),
    ])
    const longClaim = await claimNextYoutubeUploadJob({
      store,
      workerId: "long-worker",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    const shortsClaim = await claimNextYoutubeUploadJob({
      store,
      workerId: "shorts-worker",
      kind: YOUTUBE_UPLOAD_SHORTS_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(longClaim?.id).toBe("job-l")
    expect(shortsClaim?.id).toBe("job-s")
    expect(longClaim?.claimedBy).toBe("long-worker")
    expect(shortsClaim?.claimedBy).toBe("shorts-worker")
  })
})
