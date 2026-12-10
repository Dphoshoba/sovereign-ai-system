import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { AUTHENTICATION_REQUIRED_BODY } from "../../lib/publishing/require-editor-auth";

const mockGetUser = vi.fn();
const revisePublishedArticleContent = vi.fn();
const updateArticleUnderGovernanceLock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
  })),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {},
}));

vi.mock("../../lib/publishing/article-lifecycle", () => ({
  revisePublishedArticleContent: (...args: unknown[]) =>
    revisePublishedArticleContent(...args),
  updateArticleUnderGovernanceLock: (...args: unknown[]) =>
    updateArticleUnderGovernanceLock(...args),
}));

const articleId = "cmwytw0h8000007l3t7v45c5k";
const expected = "a".repeat(64);
const approved = "b".repeat(64);

function approval() {
  return {
    approverIdentity: "Director",
    approvedAt: "2026-12-10T08:30:00.000Z",
    boundExpectedCurrentFingerprint: expected,
    boundApprovedRevisionFingerprint: approved,
    statement: "Director-approved governed published revision.",
  };
}

function validBody() {
  return {
    articleId,
    reason: "Remove scaffolding from published body.",
    content: "Clean reader-facing body.",
    expectedCurrentContentFingerprint: expected,
    approvedRevisionContentFingerprint: approved,
    directorRevisionApproval: approval(),
  };
}

function post(body: unknown) {
  return new NextRequest(
    "http://localhost/api/articles/revise-published-content",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

describe("POST /api/articles/revise-published-content", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockResolvedValue({
      data: {
        user: {
          id: "admin-1",
          email: "admin@example.com",
          app_metadata: { role: "admin" },
        },
      },
      error: null,
    });
    revisePublishedArticleContent.mockResolvedValue({
      ok: true,
      alreadyApplied: false,
      articleUnchanged: false,
      article: {
        id: articleId,
        status: "published",
        publishedAt: new Date("2026-12-09T20:30:14.866Z"),
        approvedAt: new Date("2026-12-09T12:00:00.000Z"),
        approvedBy: "director@echoesandvisions.com",
        scheduledFor: new Date("2026-12-09T20:00:00.000Z"),
        title: "Living Beyond the Present",
        featuredImage: "https://example.com/img.png",
      },
      previousFingerprint: expected,
      newFingerprint: approved,
      note: "{}",
    });
  });

  it("rejects unauthenticated callers without invoking revision", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
    const { POST } = await import(
      "../../app/api/articles/revise-published-content/route"
    );
    const response = await POST(post(validBody()));
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual(AUTHENTICATION_REQUIRED_BODY);
    expect(revisePublishedArticleContent).not.toHaveBeenCalled();
  });

  it("rejects missing Director revision approval without service write", async () => {
    const { POST } = await import(
      "../../app/api/articles/revise-published-content/route"
    );
    const body = validBody() as Record<string, unknown>;
    delete body.directorRevisionApproval;
    const response = await POST(post(body));
    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      code: "invalid_request",
      articleUnchanged: true,
    });
    expect(revisePublishedArticleContent).not.toHaveBeenCalled();
  });

  it("delegates a valid revision to the locked service using the authenticated actor", async () => {
    const { POST } = await import(
      "../../app/api/articles/revise-published-content/route"
    );
    const response = await POST(post(validBody()));
    expect(response.status).toBe(200);
    expect(revisePublishedArticleContent).toHaveBeenCalledWith(
      {
        articleId,
        reason: "Remove scaffolding from published body.",
        content: "Clean reader-facing body.",
        expectedCurrentContentFingerprint: expected,
        approvedRevisionContentFingerprint: approved,
        directorRevisionApproval: approval(),
        actor: "admin@example.com",
      },
      expect.objectContaining({ prisma: expect.anything() }),
    );
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      alreadyApplied: false,
      previousFingerprint: expected,
      newFingerprint: approved,
      article: { id: articleId, status: "published" },
    });
  });

  it("maps fingerprint mismatch to 409", async () => {
    revisePublishedArticleContent.mockResolvedValue({
      ok: false,
      code: "fingerprint_mismatch",
      error: "Live content fingerprint does not match.",
      articleUnchanged: true,
    });
    const { POST } = await import(
      "../../app/api/articles/revise-published-content/route"
    );
    const response = await POST(post(validBody()));
    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      code: "fingerprint_mismatch",
      articleUnchanged: true,
    });
  });
});

describe("generic PATCH remains unable to revise published content", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockResolvedValue({
      data: {
        user: {
          id: "admin-1",
          email: "admin@example.com",
          app_metadata: { role: "admin" },
        },
      },
      error: null,
    });
    updateArticleUnderGovernanceLock.mockResolvedValue({
      ok: false,
      code: "published_immutable",
      error: "Published article content cannot be edited in place.",
      articleUnchanged: true,
    });
  });

  it("still returns published_immutable for ordinary audited content edits", async () => {
    const { PATCH } = await import("../../app/api/articles/[id]/route");
    const response = await PATCH(
      new Request(`http://localhost/api/articles/${articleId}`, {
        method: "PATCH",
        body: JSON.stringify({ content: "Clean reader-facing body." }),
      }),
      { params: Promise.resolve({ id: articleId }) },
    );
    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      code: "published_immutable",
      articleUnchanged: true,
    });
    expect(updateArticleUnderGovernanceLock).toHaveBeenCalled();
    expect(revisePublishedArticleContent).not.toHaveBeenCalled();
  });
});
