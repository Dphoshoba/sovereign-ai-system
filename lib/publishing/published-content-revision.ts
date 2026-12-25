/**
 * Governed in-place published article content revision (EV-OPS-03).
 *
 * Publication ≠ revision. This path updates reader-facing Article.content on a
 * live published row under explicit Director revision approval bound to exact
 * fingerprints. It must never unpublish, clear publishedAt/approval, or invoke
 * distribution. Ordinary published_immutable remains for PATCH / generic edits.
 */

export const PUBLISHED_CONTENT_REVISED_ACTION =
  "published-content-revised" as const;

const FINGERPRINT_RE = /^[a-f0-9]{64}$/;

export type DirectorRevisionApproval = {
  approverIdentity: string;
  approvedAt: string;
  boundExpectedCurrentFingerprint: string;
  boundApprovedRevisionFingerprint: string;
  statement: string;
};

export type PublishedContentRevisionRequest = {
  articleId: string;
  reason: string;
  content: string;
  expectedCurrentContentFingerprint: string;
  approvedRevisionContentFingerprint: string;
  directorRevisionApproval: DirectorRevisionApproval;
};

export type PublishedContentRevisionNote = {
  version: 1;
  kind: "published-content-revision";
  articleId: string;
  reason: string;
  previousFingerprint: string;
  newFingerprint: string;
  expectedCurrentContentFingerprint: string;
  approvedRevisionContentFingerprint: string;
  revisedAt: string;
  revisedBy: string;
  authorisingApprover: string;
  approvalApprovedAt: string;
  approvalStatement: string;
  previousContent: string;
  preservedPublication: {
    status: "published";
    publishedAt: string | null;
    approvedAt: string | null;
    approvedBy: string | null;
    scheduledFor: string | null;
  };
  notANewPublication: true;
  redistributionBlocked: true;
};

export type PublishedContentRevisionFailure = {
  ok: false;
  code:
    | "article_not_found"
    | "invalid_request"
    | "invalid_article_status"
    | "revision_approval_invalid"
    | "fingerprint_mismatch"
    | "public_body_leak"
    | "website_invitation"
    | "no_effective_change"
    | "revision_conflict"
    | "revision_failed";
  error: string;
  articleUnchanged: true;
};

export type PublishedContentRevisionSuccess<TArticle> = {
  ok: true;
  article: TArticle;
  alreadyApplied: boolean;
  articleUnchanged: boolean;
  previousFingerprint: string;
  newFingerprint: string;
  note: string;
};

export type PublishedContentRevisionResult<TArticle> =
  | PublishedContentRevisionSuccess<TArticle>
  | PublishedContentRevisionFailure;

export type PublishedContentRevisionParseFailure = {
  ok: false;
  code: "invalid_request";
  error: string;
  articleUnchanged: true;
};

export type PublishedContentRevisionParseSuccess = {
  ok: true;
  value: PublishedContentRevisionRequest;
};

const TOP_LEVEL_KEYS = new Set([
  "articleId",
  "reason",
  "content",
  "expectedCurrentContentFingerprint",
  "approvedRevisionContentFingerprint",
  "directorRevisionApproval",
]);

const APPROVAL_KEYS = new Set([
  "approverIdentity",
  "approvedAt",
  "boundExpectedCurrentFingerprint",
  "boundApprovedRevisionFingerprint",
  "statement",
]);

const FORBIDDEN_FIELDS = new Set([
  "status",
  "approvedAt",
  "approvedBy",
  "scheduledFor",
  "publishedAt",
  "featuredImage",
  "slug",
  "title",
  "excerpt",
  "category",
  "seoTitle",
  "seoDescription",
  "seoKeywords",
  "changes",
  "editorialScore",
  "editorialGrade",
  "editorialWarnings",
  "qualityScore",
  "qualityGrade",
  "seoScore",
  "seoGrade",
  "researchSources",
  "sources",
  "ctaType",
  "ctaContent",
  "ctaDestination",
]);

const NOTE_KEYS = [
  "approvalApprovedAt",
  "approvalStatement",
  "approvedRevisionContentFingerprint",
  "articleId",
  "authorisingApprover",
  "expectedCurrentContentFingerprint",
  "kind",
  "newFingerprint",
  "notANewPublication",
  "preservedPublication",
  "previousContent",
  "previousFingerprint",
  "reason",
  "redistributionBlocked",
  "revisedAt",
  "revisedBy",
  "version",
] as const;

function failParse(error: string): PublishedContentRevisionParseFailure {
  return {
    ok: false,
    code: "invalid_request",
    error,
    articleUnchanged: true,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstUnexpectedKey(
  record: Record<string, unknown>,
  allowed: Set<string>,
  options: { enforceForbidden?: boolean } = {},
): { key: string; forbidden: boolean } | null {
  const enforceForbidden = options.enforceForbidden !== false;
  for (const key of Object.keys(record)) {
    if (enforceForbidden && FORBIDDEN_FIELDS.has(key)) {
      return { key, forbidden: true };
    }
    if (!allowed.has(key)) {
      return {
        key,
        forbidden: enforceForbidden && FORBIDDEN_FIELDS.has(key),
      };
    }
  }
  return null;
}

function parseFingerprint(
  field: string,
  value: unknown,
): string | PublishedContentRevisionParseFailure {
  if (typeof value !== "string" || !FINGERPRINT_RE.test(value)) {
    return failParse(
      `${field} must be a 64-character lowercase hex content fingerprint.`,
    );
  }
  return value;
}

function parseRequiredText(
  field: string,
  value: unknown,
): string | PublishedContentRevisionParseFailure {
  if (typeof value !== "string") {
    return failParse(`${field} must be a non-empty string.`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return failParse(`${field} must be a non-empty string.`);
  }
  return trimmed;
}

function parseIsoTimestamp(
  field: string,
  value: unknown,
): string | PublishedContentRevisionParseFailure {
  if (typeof value !== "string") {
    return failParse(`${field} must be an ISO-8601 timestamp.`);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString() !== value) {
    return failParse(`${field} must be an ISO-8601 timestamp.`);
  }
  return value;
}

export function parsePublishedContentRevisionRequest(
  body: unknown,
):
  | PublishedContentRevisionParseSuccess
  | PublishedContentRevisionParseFailure {
  if (!isPlainObject(body)) {
    return failParse("Request body must be a JSON object.");
  }

  const unexpected = firstUnexpectedKey(body, TOP_LEVEL_KEYS);
  if (unexpected) {
    return failParse(
      unexpected.forbidden
        ? `Forbidden field "${unexpected.key}" is not allowed.`
        : `Unknown field "${unexpected.key}" is not allowed.`,
    );
  }

  if (typeof body.articleId !== "string" || body.articleId.trim() === "") {
    return failParse("articleId is required.");
  }
  if (body.articleId.trim() !== body.articleId) {
    return failParse(
      "articleId must not include leading or trailing whitespace.",
    );
  }

  const reason = parseRequiredText("reason", body.reason);
  if (typeof reason !== "string") return reason;

  if (typeof body.content !== "string") {
    return failParse("content must be a non-empty string.");
  }
  if (body.content.trim() === "") {
    return failParse("content must be a non-empty string.");
  }

  const expectedCurrent = parseFingerprint(
    "expectedCurrentContentFingerprint",
    body.expectedCurrentContentFingerprint,
  );
  if (typeof expectedCurrent !== "string") return expectedCurrent;

  const approvedRevision = parseFingerprint(
    "approvedRevisionContentFingerprint",
    body.approvedRevisionContentFingerprint,
  );
  if (typeof approvedRevision !== "string") return approvedRevision;

  if (!isPlainObject(body.directorRevisionApproval)) {
    return failParse("directorRevisionApproval is required.");
  }
  const approvalUnexpected = firstUnexpectedKey(
    body.directorRevisionApproval,
    APPROVAL_KEYS,
    { enforceForbidden: false },
  );
  if (approvalUnexpected) {
    return failParse(
      approvalUnexpected.forbidden
        ? `Forbidden field "${approvalUnexpected.key}" is not allowed on directorRevisionApproval.`
        : `Unknown field "${approvalUnexpected.key}" is not allowed on directorRevisionApproval.`,
    );
  }

  const approverIdentity = parseRequiredText(
    "directorRevisionApproval.approverIdentity",
    body.directorRevisionApproval.approverIdentity,
  );
  if (typeof approverIdentity !== "string") return approverIdentity;

  const approvedAt = parseIsoTimestamp(
    "directorRevisionApproval.approvedAt",
    body.directorRevisionApproval.approvedAt,
  );
  if (typeof approvedAt !== "string") return approvedAt;

  const boundExpected = parseFingerprint(
    "directorRevisionApproval.boundExpectedCurrentFingerprint",
    body.directorRevisionApproval.boundExpectedCurrentFingerprint,
  );
  if (typeof boundExpected !== "string") return boundExpected;

  const boundApproved = parseFingerprint(
    "directorRevisionApproval.boundApprovedRevisionFingerprint",
    body.directorRevisionApproval.boundApprovedRevisionFingerprint,
  );
  if (typeof boundApproved !== "string") return boundApproved;

  const statement = parseRequiredText(
    "directorRevisionApproval.statement",
    body.directorRevisionApproval.statement,
  );
  if (typeof statement !== "string") return statement;

  if (boundExpected !== expectedCurrent || boundApproved !== approvedRevision) {
    return failParse(
      "directorRevisionApproval fingerprints must exactly match the request expected and approved revision fingerprints.",
    );
  }

  return {
    ok: true,
    value: {
      articleId: body.articleId,
      reason,
      content: body.content,
      expectedCurrentContentFingerprint: expectedCurrent,
      approvedRevisionContentFingerprint: approvedRevision,
      directorRevisionApproval: {
        approverIdentity,
        approvedAt,
        boundExpectedCurrentFingerprint: boundExpected,
        boundApprovedRevisionFingerprint: boundApproved,
        statement,
      },
    },
  };
}

function toIsoOrNull(value: Date | string | null | undefined): string | null {
  if (value == null) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.valueOf())) return null;
  return date.toISOString();
}

export function serializePublishedContentRevisionNote(
  note: PublishedContentRevisionNote,
): string {
  const record: PublishedContentRevisionNote = {
    version: 1,
    kind: "published-content-revision",
    articleId: note.articleId,
    reason: note.reason,
    previousFingerprint: note.previousFingerprint,
    newFingerprint: note.newFingerprint,
    expectedCurrentContentFingerprint: note.expectedCurrentContentFingerprint,
    approvedRevisionContentFingerprint: note.approvedRevisionContentFingerprint,
    revisedAt: note.revisedAt,
    revisedBy: note.revisedBy,
    authorisingApprover: note.authorisingApprover,
    approvalApprovedAt: note.approvalApprovedAt,
    approvalStatement: note.approvalStatement,
    previousContent: note.previousContent,
    preservedPublication: {
      status: "published",
      publishedAt: note.preservedPublication.publishedAt,
      approvedAt: note.preservedPublication.approvedAt,
      approvedBy: note.preservedPublication.approvedBy,
      scheduledFor: note.preservedPublication.scheduledFor,
    },
    notANewPublication: true,
    redistributionBlocked: true,
  };
  return JSON.stringify(record);
}

export function parsePublishedContentRevisionNote(
  raw: string | null,
): PublishedContentRevisionNote | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isPlainObject(value)) return null;
    const keys = Object.keys(value).sort();
    if (
      keys.length !== NOTE_KEYS.length ||
      !NOTE_KEYS.every((key, index) => key === keys[index])
    ) {
      return null;
    }
    if (
      value.version !== 1 ||
      value.kind !== "published-content-revision" ||
      typeof value.articleId !== "string" ||
      typeof value.reason !== "string" ||
      typeof value.previousFingerprint !== "string" ||
      typeof value.newFingerprint !== "string" ||
      typeof value.expectedCurrentContentFingerprint !== "string" ||
      typeof value.approvedRevisionContentFingerprint !== "string" ||
      typeof value.revisedAt !== "string" ||
      typeof value.revisedBy !== "string" ||
      typeof value.authorisingApprover !== "string" ||
      typeof value.approvalApprovedAt !== "string" ||
      typeof value.approvalStatement !== "string" ||
      typeof value.previousContent !== "string" ||
      value.notANewPublication !== true ||
      value.redistributionBlocked !== true ||
      !isPlainObject(value.preservedPublication) ||
      value.preservedPublication.status !== "published"
    ) {
      return null;
    }
    const revisedAt = new Date(value.revisedAt);
    if (
      Number.isNaN(revisedAt.valueOf()) ||
      revisedAt.toISOString() !== value.revisedAt
    ) {
      return null;
    }
    return {
      version: 1,
      kind: "published-content-revision",
      articleId: value.articleId,
      reason: value.reason,
      previousFingerprint: value.previousFingerprint,
      newFingerprint: value.newFingerprint,
      expectedCurrentContentFingerprint: value.expectedCurrentContentFingerprint,
      approvedRevisionContentFingerprint:
        value.approvedRevisionContentFingerprint,
      revisedAt: value.revisedAt,
      revisedBy: value.revisedBy,
      authorisingApprover: value.authorisingApprover,
      approvalApprovedAt: value.approvalApprovedAt,
      approvalStatement: value.approvalStatement,
      previousContent: value.previousContent,
      preservedPublication: {
        status: "published",
        publishedAt:
          typeof value.preservedPublication.publishedAt === "string" ||
          value.preservedPublication.publishedAt === null
            ? value.preservedPublication.publishedAt
            : null,
        approvedAt:
          typeof value.preservedPublication.approvedAt === "string" ||
          value.preservedPublication.approvedAt === null
            ? value.preservedPublication.approvedAt
            : null,
        approvedBy:
          typeof value.preservedPublication.approvedBy === "string" ||
          value.preservedPublication.approvedBy === null
            ? value.preservedPublication.approvedBy
            : null,
        scheduledFor:
          typeof value.preservedPublication.scheduledFor === "string" ||
          value.preservedPublication.scheduledFor === null
            ? value.preservedPublication.scheduledFor
            : null,
      },
      notANewPublication: true,
      redistributionBlocked: true,
    };
  } catch {
    return null;
  }
}

export function buildPreservedPublicationSnapshot(article: {
  publishedAt: Date | string | null;
  approvedAt: Date | string | null;
  approvedBy: string | null;
  scheduledFor: Date | string | null;
}): PublishedContentRevisionNote["preservedPublication"] {
  return {
    status: "published",
    publishedAt: toIsoOrNull(article.publishedAt),
    approvedAt: toIsoOrNull(article.approvedAt),
    approvedBy: article.approvedBy,
    scheduledFor: toIsoOrNull(article.scheduledFor),
  };
}
