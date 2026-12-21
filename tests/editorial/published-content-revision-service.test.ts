import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  revisePublishedArticleContent,
  updateArticleUnderGovernanceLock,
} from "../../lib/publishing/article-lifecycle";
import {
  PUBLISHED_CONTENT_REVISED_ACTION,
  parsePublishedContentRevisionNote,
  parsePublishedContentRevisionRequest,
} from "../../lib/publishing/published-content-revision";
import { computeArticleAuditFingerprint } from "../../lib/research/article-audit-fingerprint";
import {
  RESEARCH_AUDIT_FINGERPRINT_ACTION,
  serializeArticleAuditAssociation,
} from "../../lib/research/article-audit-association";

const auditCreatedAt = new Date("2026-09-15T00:00:00.000Z");
const revisedAt = new Date("2026-12-10T08:40:00.000Z");
const sourceUrl = "https://www.biblegateway.com/passage/?search=Habakkuk+2%3A2&version=ESV";

const ORIGINAL_CONTENT =
  "---\nops: scaffolding\n---\n\nOriginal published body with scaffolding.";
const REVISED_CONTENT =
  "Reader-facing body only.\n\nWrite one sentence tonight: what vision will you pursue?\n\nScripture quotations are from the ESV.";

const publishedArticle = {
  id: "cmwytw0h8000007l3t7v45c5k",
  title: "Living Beyond the Present",
  excerpt: "Vision that outlasts the moment.",
  content: ORIGINAL_CONTENT,
  category: "faith",
  seoTitle: "Living Beyond the Present",
  seoDescription: "The power of a God-given vision.",
  seoKeywords: "vision, faith",
  featuredImage: "https://example.com/living-beyond.png",
  status: "published",
  scheduledFor: new Date("2026-12-09T20:00:00.000Z"),
  publishedAt: new Date("2026-12-09T20:30:14.866Z"),
  approvedAt: new Date("2026-12-09T12:00:00.000Z"),
  approvedBy: "director@echoesandvisions.com",
  editorialScore: 90,
  editorialGrade: "approval-candidate",
  editorialWarnings: [{ code: "tone" }],
  qualityScore: 85,
  qualityGrade: "good",
  seoScore: 80,
  seoGrade: "good",
  researchSources: [
    {
      title: "Habakkuk 2:2 ESV",
      url: sourceUrl,
      sourceType: "primary-text",
      authorityScore: 95,
      trustScore: 95,
    },
  ],
  researchAudits: [
    {
      id: "audit-current",
      articleId: "cmwytw0h8000007l3t7v45c5k",
      createdAt: auditCreatedAt,
    },
  ],
  reviewNotes: [] as Array<{ action: string; note: string | null }>,
  socialPosts: [
    {
      id: "social-x",
      platform: "x",
      status: "published",
      externalId: "2130762018412007858",
    },
  ],
  newsletters: [
    { id: "nl-1", status: "partially-sent" },
  ],
};

function currentAssociation(article = publishedArticle) {
  const fingerprint = computeArticleAuditFingerprint(article, [sourceUrl]);
  return {
    action: RESEARCH_AUDIT_FINGERPRINT_ACTION,
    note: serializeArticleAuditAssociation({
      auditId: "audit-current",
      contentFingerprint: fingerprint,
      createdAt: auditCreatedAt,
    }),
  };
}

function snapshotArticle(article: typeof publishedArticle) {
  return {
    ...article,
    researchSources: article.researchSources.map((source) => ({ ...source })),
    researchAudits: article.researchAudits.map((audit) => ({ ...audit })),
    reviewNotes: article.reviewNotes.map((note) => ({ ...note })),
    editorialWarnings: article.editorialWarnings
      ? [...article.editorialWarnings]
      : article.editorialWarnings,
    socialPosts: article.socialPosts.map((post) => ({ ...post })),
    newsletters: article.newsletters.map((row) => ({ ...row })),
  };
}

function createStore(
  article = snapshotArticle({
    ...publishedArticle,
    reviewNotes: [currentAssociation()],
  }),
  options: { failNote?: boolean } = {},
) {
  const calls: string[] = [];
  const createdNotes: Array<Record<string, unknown>> = [];
  const distributionTouched = { value: false };
  const tx = {
    $queryRaw: vi.fn(async () => {
      calls.push("lock");
      return [{ id: article.id }];
    }),
    article: {
      findUnique: vi.fn(async () => {
        calls.push("read");
        return article;
      }),
      update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        calls.push("update");
        Object.assign(article, data);
        return { ...article };
      }),
    },
    articleReviewNote: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        calls.push("note");
        if (options.failNote) {
          throw new Error("forced revision note failure");
        }
        createdNotes.push(data);
        article.reviewNotes.push({
          action: String(data.action),
          note: (data.note as string | null) ?? null,
        });
        return { id: `note-${createdNotes.length}` };
      }),
    },
    publishingQueue: {
      update: vi.fn(async () => {
        calls.push("queue");
        distributionTouched.value = true;
        return { id: "queue-1", status: "published" };
      }),
    },
    socialPost: {
      updateMany: vi.fn(async () => {
        distributionTouched.value = true;
        return { count: 0 };
      }),
    },
    newsletter: {
      updateMany: vi.fn(async () => {
        distributionTouched.value = true;
        return { count: 0 };
      }),
    },
  };
  const store = {
    $transaction: vi.fn(async (callback: (client: typeof tx) => unknown) => {
      const before = snapshotArticle(article);
      try {
        return await callback(tx);
      } catch (error) {
        Object.assign(article, before);
        article.researchSources.splice(
          0,
          article.researchSources.length,
          ...before.researchSources,
        );
        article.researchAudits.splice(
          0,
          article.researchAudits.length,
          ...before.researchAudits,
        );
        article.reviewNotes.splice(
          0,
          article.reviewNotes.length,
          ...before.reviewNotes,
        );
        article.socialPosts.splice(
          0,
          article.socialPosts.length,
          ...before.socialPosts,
        );
        article.newsletters.splice(
          0,
          article.newsletters.length,
          ...before.newsletters,
        );
        throw error;
      }
    }),
  };
  return { store, tx, calls, article, createdNotes, distributionTouched };
}

function approvalFor(expected: string, approved: string) {
  return {
    approverIdentity: "Director",
    approvedAt: "2026-12-10T08:30:00.000Z",
    boundExpectedCurrentFingerprint: expected,
    boundApprovedRevisionFingerprint: approved,
    statement:
      "Director-approved governed published revision for Living Beyond scaffolding correction.",
  };
}

describe("parsePublishedContentRevisionRequest", () => {
  it("accepts a bound Director revision approval", () => {
    const expected = "a".repeat(64);
    const approved = "b".repeat(64);
    const parsed = parsePublishedContentRevisionRequest({
      articleId: publishedArticle.id,
      reason: "Remove scaffolding from published body.",
      content: REVISED_CONTENT,
      expectedCurrentContentFingerprint: expected,
      approvedRevisionContentFingerprint: approved,
      directorRevisionApproval: approvalFor(expected, approved),
    });
    expect(parsed.ok).toBe(true);
  });

  it.each([
    [
      "missing approval",
      {
        articleId: "a",
        reason: "fix",
        content: "x",
        expectedCurrentContentFingerprint: "a".repeat(64),
        approvedRevisionContentFingerprint: "b".repeat(64),
      },
    ],
    [
      "fingerprint binding mismatch",
      {
        articleId: "a",
        reason: "fix",
        content: "x",
        expectedCurrentContentFingerprint: "a".repeat(64),
        approvedRevisionContentFingerprint: "b".repeat(64),
        directorRevisionApproval: approvalFor("c".repeat(64), "b".repeat(64)),
      },
    ],
    [
      "forbidden publishedAt",
      {
        articleId: "a",
        reason: "fix",
        content: "x",
        expectedCurrentContentFingerprint: "a".repeat(64),
        approvedRevisionContentFingerprint: "b".repeat(64),
        directorRevisionApproval: approvalFor("a".repeat(64), "b".repeat(64)),
        publishedAt: null,
      },
    ],
    [
      "forbidden title",
      {
        articleId: "a",
        reason: "fix",
        content: "x",
        title: "Nope",
        expectedCurrentContentFingerprint: "a".repeat(64),
        approvedRevisionContentFingerprint: "b".repeat(64),
        directorRevisionApproval: approvalFor("a".repeat(64), "b".repeat(64)),
      },
    ],
  ])("rejects %s", (_name, body) => {
    const parsed = parsePublishedContentRevisionRequest(body);
    expect(parsed).toMatchObject({
      ok: false,
      code: "invalid_request",
      articleUnchanged: true,
    });
  });
});

describe("revisePublishedArticleContent", () => {
  beforeEach(() => vi.clearAllMocks());

  it("revises published content in place without demoting publication or touching distribution", async () => {
    const { store, tx, calls, article, createdNotes, distributionTouched } =
      createStore();
    const expected = computeArticleAuditFingerprint(article, [sourceUrl]);
    const approved = computeArticleAuditFingerprint(
      { ...article, content: REVISED_CONTENT },
      [sourceUrl],
    );
    const socialBefore = structuredClone(article.socialPosts);
    const newsletterBefore = structuredClone(article.newsletters);
    const publishedAtBefore = article.publishedAt?.toISOString();
    const approvedAtBefore = article.approvedAt?.toISOString();
    const approvedByBefore = article.approvedBy;
    const scheduledForBefore = article.scheduledFor?.toISOString();

    const result = await revisePublishedArticleContent(
      {
        articleId: article.id,
        reason: "Remove scaffolding from published body.",
        content: REVISED_CONTENT,
        expectedCurrentContentFingerprint: expected,
        approvedRevisionContentFingerprint: approved,
        directorRevisionApproval: approvalFor(expected, approved),
        actor: "admin@example.com",
        now: revisedAt,
      },
      { prisma: store },
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.alreadyApplied).toBe(false);
    expect(result.previousFingerprint).toBe(expected);
    expect(result.newFingerprint).toBe(approved);
    expect(article.status).toBe("published");
    expect(article.content).toBe(REVISED_CONTENT);
    expect(article.publishedAt?.toISOString()).toBe(publishedAtBefore);
    expect(article.approvedAt?.toISOString()).toBe(approvedAtBefore);
    expect(article.approvedBy).toBe(approvedByBefore);
    expect(article.scheduledFor?.toISOString()).toBe(scheduledForBefore);
    expect(article.featuredImage).toBe(publishedArticle.featuredImage);
    expect(article.editorialScore).toBeNull();
    expect(article.socialPosts).toEqual(socialBefore);
    expect(article.newsletters).toEqual(newsletterBefore);
    expect(distributionTouched.value).toBe(false);
    expect(calls).toEqual(["lock", "read", "update", "note"]);
    expect(tx.publishingQueue.update).not.toHaveBeenCalled();

    expect(createdNotes).toHaveLength(1);
    expect(createdNotes[0]?.action).toBe(PUBLISHED_CONTENT_REVISED_ACTION);
    const note = parsePublishedContentRevisionNote(
      String(createdNotes[0]?.note),
    );
    expect(note).toMatchObject({
      kind: "published-content-revision",
      previousFingerprint: expected,
      newFingerprint: approved,
      previousContent: ORIGINAL_CONTENT,
      notANewPublication: true,
      redistributionBlocked: true,
      preservedPublication: {
        status: "published",
        publishedAt: publishedAtBefore,
        approvedBy: approvedByBefore,
      },
    });
  });

  it("rejects missing or mismatched Director revision approval binding", async () => {
    const { store, article } = createStore();
    const expected = computeArticleAuditFingerprint(article, [sourceUrl]);
    const approved = computeArticleAuditFingerprint(
      { ...article, content: REVISED_CONTENT },
      [sourceUrl],
    );

    const result = await revisePublishedArticleContent(
      {
        articleId: article.id,
        reason: "Remove scaffolding.",
        content: REVISED_CONTENT,
        expectedCurrentContentFingerprint: expected,
        approvedRevisionContentFingerprint: approved,
        directorRevisionApproval: approvalFor("c".repeat(64), approved),
        actor: "admin@example.com",
        now: revisedAt,
      },
      { prisma: store },
    );

    expect(result).toMatchObject({
      ok: false,
      code: "revision_approval_invalid",
      articleUnchanged: true,
    });
    expect(article.content).toBe(ORIGINAL_CONTENT);
  });

  it("rejects stale expected fingerprint", async () => {
    const { store, article } = createStore();
    const approved = computeArticleAuditFingerprint(
      { ...article, content: REVISED_CONTENT },
      [sourceUrl],
    );
    const staleExpected = "d".repeat(64);

    const result = await revisePublishedArticleContent(
      {
        articleId: article.id,
        reason: "Remove scaffolding.",
        content: REVISED_CONTENT,
        expectedCurrentContentFingerprint: staleExpected,
        approvedRevisionContentFingerprint: approved,
        directorRevisionApproval: approvalFor(staleExpected, approved),
        actor: "admin@example.com",
        now: revisedAt,
      },
      { prisma: store },
    );

    expect(result).toMatchObject({
      ok: false,
      code: "fingerprint_mismatch",
      articleUnchanged: true,
    });
  });

  it("rejects when proposed content FP does not match approved revision FP", async () => {
    const { store, article } = createStore();
    const expected = computeArticleAuditFingerprint(article, [sourceUrl]);
    const wrongApproved = "e".repeat(64);

    const result = await revisePublishedArticleContent(
      {
        articleId: article.id,
        reason: "Remove scaffolding.",
        content: REVISED_CONTENT,
        expectedCurrentContentFingerprint: expected,
        approvedRevisionContentFingerprint: wrongApproved,
        directorRevisionApproval: approvalFor(expected, wrongApproved),
        actor: "admin@example.com",
        now: revisedAt,
      },
      { prisma: store },
    );

    expect(result).toMatchObject({
      ok: false,
      code: "fingerprint_mismatch",
      articleUnchanged: true,
    });
  });

  it("is idempotent when the approved revision is already live", async () => {
    const revised = snapshotArticle({
      ...publishedArticle,
      content: REVISED_CONTENT,
      reviewNotes: [],
    });
    revised.reviewNotes = [currentAssociation(revised)];
    const { store, article, createdNotes } = createStore(revised);
    const approved = computeArticleAuditFingerprint(article, [sourceUrl]);

    const result = await revisePublishedArticleContent(
      {
        articleId: article.id,
        reason: "Remove scaffolding.",
        content: REVISED_CONTENT,
        expectedCurrentContentFingerprint: "f".repeat(64),
        approvedRevisionContentFingerprint: approved,
        directorRevisionApproval: approvalFor("f".repeat(64), approved),
        actor: "admin@example.com",
        now: revisedAt,
      },
      { prisma: store },
    );

    expect(result).toMatchObject({
      ok: true,
      alreadyApplied: true,
      articleUnchanged: true,
      newFingerprint: approved,
    });
    expect(createdNotes).toHaveLength(0);
    expect(article.status).toBe("published");
  });

  it("rolls back content when note creation fails (atomic failure)", async () => {
    const { store, article } = createStore(undefined, { failNote: true });
    const expected = computeArticleAuditFingerprint(article, [sourceUrl]);
    const approved = computeArticleAuditFingerprint(
      { ...article, content: REVISED_CONTENT },
      [sourceUrl],
    );

    await expect(
      revisePublishedArticleContent(
        {
          articleId: article.id,
          reason: "Remove scaffolding.",
          content: REVISED_CONTENT,
          expectedCurrentContentFingerprint: expected,
          approvedRevisionContentFingerprint: approved,
          directorRevisionApproval: approvalFor(expected, approved),
          actor: "admin@example.com",
          now: revisedAt,
        },
        { prisma: store },
      ),
    ).rejects.toThrow("forced revision note failure");

    expect(article.content).toBe(ORIGINAL_CONTENT);
    expect(article.status).toBe("published");
    expect(article.publishedAt?.toISOString()).toBe(
      publishedArticle.publishedAt.toISOString(),
    );
  });

  it("protects concurrent revisions with a row lock ordering", async () => {
    const { store, calls, article } = createStore();
    const expected = computeArticleAuditFingerprint(article, [sourceUrl]);
    const approved = computeArticleAuditFingerprint(
      { ...article, content: REVISED_CONTENT },
      [sourceUrl],
    );

    await revisePublishedArticleContent(
      {
        articleId: article.id,
        reason: "Remove scaffolding.",
        content: REVISED_CONTENT,
        expectedCurrentContentFingerprint: expected,
        approvedRevisionContentFingerprint: approved,
        directorRevisionApproval: approvalFor(expected, approved),
        actor: "admin@example.com",
        now: revisedAt,
      },
      { prisma: store },
    );

    expect(calls[0]).toBe("lock");
    expect(calls[1]).toBe("read");
  });

  it("leaves ordinary published_immutable behaviour intact", async () => {
    const { store, article } = createStore();
    const result = await updateArticleUnderGovernanceLock(
      {
        articleId: article.id,
        changes: { content: REVISED_CONTENT },
        actor: "admin@example.com",
      },
      { prisma: store },
    );
    expect(result).toMatchObject({
      ok: false,
      code: "published_immutable",
      articleUnchanged: true,
    });
    expect(article.content).toBe(ORIGINAL_CONTENT);
  });

  it("rejects non-published articles", async () => {
    const draft = snapshotArticle({
      ...publishedArticle,
      status: "approved",
      reviewNotes: [currentAssociation()],
    });
    const { store, article } = createStore(draft);
    const expected = computeArticleAuditFingerprint(article, [sourceUrl]);
    const approved = computeArticleAuditFingerprint(
      { ...article, content: REVISED_CONTENT },
      [sourceUrl],
    );

    const result = await revisePublishedArticleContent(
      {
        articleId: article.id,
        reason: "Remove scaffolding.",
        content: REVISED_CONTENT,
        expectedCurrentContentFingerprint: expected,
        approvedRevisionContentFingerprint: approved,
        directorRevisionApproval: approvalFor(expected, approved),
        actor: "admin@example.com",
        now: revisedAt,
      },
      { prisma: store },
    );

    expect(result).toMatchObject({
      ok: false,
      code: "invalid_article_status",
      articleUnchanged: true,
    });
  });
});
