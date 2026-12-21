import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { revisePublishedArticleContent } from "../../../../lib/publishing/article-lifecycle";
import { parsePublishedContentRevisionRequest } from "../../../../lib/publishing/published-content-revision";
import { requireEditorAuth } from "../../../../lib/publishing/require-editor-auth";

const ERROR_STATUS: Record<string, number> = {
  invalid_request: 422,
  article_not_found: 404,
  invalid_article_status: 409,
  revision_approval_invalid: 422,
  fingerprint_mismatch: 409,
  public_body_leak: 422,
  no_effective_change: 422,
  revision_conflict: 409,
  revision_failed: 500,
};

/**
 * Governed published content revision. Does not publish, schedule, unpublish,
 * or invoke any distribution path.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireEditorAuth();
    if (!auth.ok) return auth.response;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: "invalid_request",
          error: "Request body must be valid JSON.",
          articleUnchanged: true,
        },
        { status: 400 },
      );
    }

    const parsed = parsePublishedContentRevisionRequest(body);
    if (!parsed.ok) {
      const status =
        parsed.error === "articleId is required." ||
        parsed.error === "Request body must be a JSON object."
          ? 400
          : 422;
      return NextResponse.json(parsed, { status });
    }

    const result = await revisePublishedArticleContent(
      {
        articleId: parsed.value.articleId,
        reason: parsed.value.reason,
        content: parsed.value.content,
        expectedCurrentContentFingerprint:
          parsed.value.expectedCurrentContentFingerprint,
        approvedRevisionContentFingerprint:
          parsed.value.approvedRevisionContentFingerprint,
        directorRevisionApproval: parsed.value.directorRevisionApproval,
        actor: auth.actor,
      },
      { prisma },
    );

    if (!result.ok) {
      return NextResponse.json(result, {
        status: ERROR_STATUS[result.code] ?? 400,
      });
    }

    return NextResponse.json({
      ok: true,
      alreadyApplied: result.alreadyApplied,
      articleUnchanged: result.articleUnchanged,
      article: {
        id: result.article.id,
        status: result.article.status,
        publishedAt: result.article.publishedAt,
        approvedAt: result.article.approvedAt,
        approvedBy: result.article.approvedBy,
        scheduledFor: result.article.scheduledFor,
        title: result.article.title,
        featuredImage: result.article.featuredImage,
      },
      previousFingerprint: result.previousFingerprint,
      newFingerprint: result.newFingerprint,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "revision_failed",
        error: "Published content revision failed.",
        articleUnchanged: true,
      },
      { status: 500 },
    );
  }
}
