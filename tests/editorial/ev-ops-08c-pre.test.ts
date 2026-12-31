/**
 * EV-OPS-08C-PRE — Preview preparation tests.
 * Mocked only. No live providers, migrations, or deploys.
 */
import { afterEach, describe, expect, it } from "vitest"
import {
  claimNextYoutubeUploadJob,
  tryClaimSpecificYoutubeJob,
  workerOwnsRunningJob,
  YOUTUBE_UPLOAD_LONG_JOB,
} from "../../lib/youtube/cloud-jobs"
import {
  WEBSITE_INVITATION_ENFORCEMENT_ENV,
  websiteInvitationGateReason,
} from "../../lib/editorial/website-invitation"
import { transitionArticleLifecycle } from "../../lib/publishing/article-lifecycle"
import { computeArticleAuditFingerprint } from "../../lib/research/article-audit-fingerprint"
import {
  RESEARCH_AUDIT_FINGERPRINT_ACTION,
  serializeArticleAuditAssociation,
} from "../../lib/research/article-audit-association"
import type {
  YoutubeWorkerJob,
  YoutubeWorkerStore,
} from "../../lib/youtube/worker/media-worker"

const PKG_FP = "a".repeat(64)
const ART_ID = "art-08c-1"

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

/**
 * Store that mutates the job after a successful queued→running updateMany,
 * before the post-claim findFirst re-read — simulates ownership loss /
 * cancellation between claim and success return.
 */
function createMutatingPostClaimStore(
  seed: YoutubeWorkerJob[],
  mutate: (job: YoutubeWorkerJob) => void,
): YoutubeWorkerStore & { jobs: YoutubeWorkerJob[] } {
  const base = createJobStore(seed)
  let claimedOnce = false
  const originalUpdateMany = base.aiJob.updateMany
  base.aiJob.updateMany = async (args) => {
    const result = await originalUpdateMany(args)
    if (result.count === 1 && args.data.status === "running") {
      claimedOnce = true
    }
    return result
  }
  const originalFindFirst = base.aiJob.findFirst
  base.aiJob.findFirst = async (args) => {
    const job = await originalFindFirst(args)
    if (claimedOnce && job && args.where && (args.where as { id?: string }).id) {
      // Post-claim confirm re-reads by id only — apply mutation once.
      mutate(job)
      claimedOnce = false
    }
    return job
  }
  return base
}

describe("EV-OPS-08C-PRE M1 — post-claim ownership verification", () => {
  it("returns success only when workerOwnsRunningJob is true on re-read", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-ok", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const result = await tryClaimSpecificYoutubeJob({
      store,
      jobId: "job-ok",
      workerId: "worker-a",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(result.claimed).toBe(true)
    if (!result.claimed) return
    expect(workerOwnsRunningJob(store.jobs[0], "worker-a")).toBe(true)
    expect(result.claimedBy).toBe("worker-a")
    expect(result.status).toBe("running")
  })

  it("fails closed when ownership is reassigned before claim success returns", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createMutatingPostClaimStore(
      [authorisedUploadJob({ id: "job-steal", type: YOUTUBE_UPLOAD_LONG_JOB })],
      (job) => {
        job.claimedBy = "worker-other"
      },
    )
    const result = await tryClaimSpecificYoutubeJob({
      store,
      jobId: "job-steal",
      workerId: "worker-a",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(result.claimed).toBe(false)
    if (!result.claimed) {
      expect(result.code).toBe("post_claim_ownership_lost")
    }
    // Concurrent owner left intact.
    expect(store.jobs[0].claimedBy).toBe("worker-other")
    expect(store.jobs[0].status).toBe("running")
  })

  it("fails closed when job is cancelled before claim success returns", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createMutatingPostClaimStore(
      [authorisedUploadJob({ id: "job-cancel", type: YOUTUBE_UPLOAD_LONG_JOB })],
      (job) => {
        job.status = "cancelled"
        job.claimedBy = null
        job.claimedAt = null
      },
    )
    const result = await tryClaimSpecificYoutubeJob({
      store,
      jobId: "job-cancel",
      workerId: "worker-a",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(result.claimed).toBe(false)
    if (!result.claimed) {
      expect(result.code).toBe("post_claim_ownership_lost")
      expect(result.reason).toMatch(/cancelled/)
    }
    expect(workerOwnsRunningJob(store.jobs[0], "worker-a")).toBe(false)
  })

  it("claimNext skips when post-claim ownership is lost (concurrent state)", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createMutatingPostClaimStore(
      [authorisedUploadJob({ id: "job-next-lost", type: YOUTUBE_UPLOAD_LONG_JOB })],
      (job) => {
        job.status = "queued"
        job.claimedBy = null
        job.claimedAt = null
      },
    )
    const job = await claimNextYoutubeUploadJob({
      store,
      workerId: "worker-a",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    // Ownership lost → confirm fails → skip; no second candidate → null.
    expect(job).toBeNull()
    expect(workerOwnsRunningJob(store.jobs[0], "worker-a")).toBe(false)
  })
})

describe("EV-OPS-08C-PRE M4 — positive invitation on five entry points", () => {
  const prevInvitation = process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
  const validBody = `See [NIST](https://www.nist.gov/artificial-intelligence).\n\nFor more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).`
  const auditCreatedAt = new Date("2026-12-13T00:00:00.000Z")

  afterEach(() => {
    if (prevInvitation === undefined) {
      delete process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
    } else {
      process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = prevInvitation
    }
  })

  function buildArticle(content: string, status: string) {
    const articleState = {
      title: "08C invitation positive",
      excerpt: "Evidence-backed.",
      content,
      category: "ai-tools",
      seoTitle: "08C invitation",
      seoDescription: "Positive gate",
      seoKeywords: "invitation",
      featuredImage: null,
    }
    const sourceUrls = ["https://www.nist.gov/artificial-intelligence"]
    const fp = computeArticleAuditFingerprint(articleState, sourceUrls)
    return {
      id: "invite-08c",
      ...articleState,
      status,
      scheduledFor: null as Date | null,
      publishedAt: null as Date | null,
      approvedAt:
        status === "approved" || status === "scheduled" ? auditCreatedAt : null,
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
          id: "audit-08c",
          articleId: "invite-08c",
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
            auditId: "audit-08c",
            contentFingerprint: fp,
            createdAt: auditCreatedAt,
          }),
        },
      ] as Array<{ action: string; note: string | null }>,
    }
  }

  it("accepts valid invitation on approve/schedule/publish when enforcement is on", async () => {
    process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = "1"
    expect(websiteInvitationGateReason(validBody)).toBeNull()

    let article = buildArticle(validBody, "review-required")
    const store = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => {
        const tx = {
          $queryRaw: async () => [],
          article: {
            findUnique: async () => article,
            update: async ({ data }: { data: Record<string, unknown> }) => {
              article = { ...article, ...data } as typeof article
              return article
            },
          },
          articleReviewNote: {
            create: async ({ data }: { data: Record<string, unknown> }) => {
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

    const approved = await transitionArticleLifecycle(
      { articleId: "invite-08c", transition: "approve", actor: "director" },
      { prisma: store },
    )
    expect(approved.ok).toBe(true)
    expect(article.status).toBe("approved")

    const scheduled = await transitionArticleLifecycle(
      {
        articleId: "invite-08c",
        transition: "schedule",
        actor: "director",
        scheduledFor: new Date("2026-12-16T20:30:00.000Z"),
      },
      { prisma: store },
    )
    expect(scheduled.ok).toBe(true)
    expect(article.status).toBe("scheduled")

    const published = await transitionArticleLifecycle(
      {
        articleId: "invite-08c",
        transition: "publish",
        actor: "director",
        requireDueAt: new Date("2026-12-16T20:31:00.000Z"),
      },
      { prisma: store },
    )
    expect(published.ok).toBe(true)
    expect(article.status).toBe("published")
  })

  it("accepts valid invitation on prepare when enforcement is on", async () => {
    process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = "1"
    const { prepareArticleForReview } = await import(
      "../../lib/research/prepare-article-for-review"
    )
    const prepareArticle = {
      id: "prep-08c",
      title: "Prep positive",
      slug: "prep-08c",
      excerpt: null,
      content: validBody,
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
    let prepared = false
    const prepareStore = {
      article: {
        findUnique: async () => prepareArticle,
        update: async ({ data }: { data: Record<string, unknown> }) => {
          prepared = true
          Object.assign(prepareArticle, data)
          return prepareArticle
        },
      },
      researchSource: {
        deleteMany: async () => ({ count: 0 }),
        createMany: async () => {
          prepared = true
          return { count: 0 }
        },
      },
      researchAudit: {
        create: async () => {
          prepared = true
          return { id: "audit-new" }
        },
      },
      articleReviewNote: {
        create: async () => {
          prepared = true
          return {}
        },
      },
      $transaction: async <T>(fn: (tx: typeof prepareStore) => Promise<T>) =>
        fn(prepareStore),
    }
    const result = await prepareArticleForReview("prep-08c", {
      prisma: prepareStore as never,
      collectEvidence: async () =>
        ({ ok: true, evidence: [], diagnostics: [] }) as never,
    })
    // Invitation must not be the block; prepare may still fail later on evidence.
    if (!result.ok) {
      expect(result.code).not.toBe("website_invitation")
    } else {
      expect(prepared).toBe(true)
    }
  })

  it("accepts valid invitation on authorised revise when enforcement is on", async () => {
    process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = "1"
    const { revisePublishedArticleContent } = await import(
      "../../lib/publishing/article-lifecycle"
    )
    const published = buildArticle(validBody, "published")
    published.publishedAt = new Date("2026-12-16T20:30:14.000Z")
    const currentFp = computeArticleAuditFingerprint(published, [
      "https://www.nist.gov/artificial-intelligence",
    ])
    published.reviewNotes = [
      {
        action: RESEARCH_AUDIT_FINGERPRINT_ACTION,
        note: serializeArticleAuditAssociation({
          auditId: "audit-08c",
          contentFingerprint: currentFp,
          createdAt: auditCreatedAt,
        }),
      },
    ]
    const proposed = `${validBody}\n\nExtra closing reflection.`
    // Keep invitation as last reader paragraph before any sources.
    const proposedWithInvitation = `See [NIST](https://www.nist.gov/artificial-intelligence).\n\nExtra closing reflection.\n\nFor more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).`
    const approvedFp = computeArticleAuditFingerprint(
      { ...published, content: proposedWithInvitation },
      ["https://www.nist.gov/artificial-intelligence"],
    )
    let reviseUpdated = false
    const reviseStore = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => {
        const tx = {
          $queryRaw: async () => [],
          article: {
            findUnique: async () => published,
            update: async ({ data }: { data: Record<string, unknown> }) => {
              reviseUpdated = true
              Object.assign(published, data)
              return published
            },
          },
          articleReviewNote: {
            create: async () => {
              reviseUpdated = true
              return {}
            },
          },
          publishingQueue: { update: async () => ({}) },
        }
        return fn(tx)
      },
    }
    const revise = await revisePublishedArticleContent(
      {
        articleId: "invite-08c",
        reason: "08C positive revise with invitation",
        content: proposedWithInvitation,
        expectedCurrentContentFingerprint: currentFp,
        approvedRevisionContentFingerprint: approvedFp,
        directorRevisionApproval: {
          approverIdentity: "director",
          approvedAt: "2026-12-18T00:00:00.000Z",
          statement: "Authorised revision with valid invitation.",
          boundExpectedCurrentFingerprint: currentFp,
          boundApprovedRevisionFingerprint: approvedFp,
        },
        actor: "director",
      },
      { prisma: reviseStore },
    )
    expect(revise.ok === false && revise.code === "website_invitation").toBe(
      false,
    )
    if (revise.ok) {
      expect(reviseUpdated).toBe(true)
      expect(published.content).toBe(proposedWithInvitation)
    }
    void proposed
  })
})
