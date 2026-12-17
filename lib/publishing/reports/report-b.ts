/**
 * Automated Report B preparation from fixtures (EV-OPS-08A / R1).
 * Generates markdown/JSON only — no live HTTP publish, no retry of UNKNOWN.
 *
 * PASS is never granted from eight SUCCESS destination rows alone.
 * Website availability, canonical identity, closing invitation, publication
 * evidence, fingerprint integrity, and absence of unresolved/ambiguous
 * receipts are all required. Missing evidence is HOLD/PARTIAL — not a
 * confirmed destination failure.
 */

import {
  eightDestinationReportRows,
  type ScheduledPublishSummary,
} from "../scheduled-publish-summary"

export type ReportBFixture = {
  articleId: string
  title: string
  slug: string
  canonicalUrl: string
  /** Expected canonical host+path identity (defaults to www blog URL for slug). */
  expectedCanonicalUrl?: string
  publishedAt?: string | null
  applicationPinCommit: string
  applicationDeploymentId: string
  monitorCheckoutSha: string
  websiteHttpStatus?: number | null
  closingInvitationPresent: boolean
  /** Observed content fingerprint from live/bound evidence. */
  contentFingerprint?: string | null
  /** Observed package fingerprint from live/bound evidence. */
  packageFingerprint?: string | null
  /**
   * Expected bound content fingerprint — required for PASS.
   * Missing expected FP is missing evidence (not a confirmed failure).
   */
  expectedContentFingerprint?: string | null
  /**
   * Expected bound package fingerprint — required for PASS.
   * Missing expected FP is missing evidence (not a confirmed failure).
   */
  expectedPackageFingerprint?: string | null
  summary: ScheduledPublishSummary
}

export type ReportBEvidenceCheck = {
  name: string
  ok: boolean
  /** When false, evidence is missing rather than a confirmed negative. */
  missingEvidence?: boolean
  detail: string
}

export type ReportBDocument = {
  kind: "report-b"
  v: 1
  generatedAt: string
  decision: "PASS" | "PARTIAL" | "HOLD"
  destinations: Array<{ destination: string; outcome: string; detail?: string }>
  evidenceChecks: ReportBEvidenceCheck[]
  fixture: ReportBFixture
  markdown: string
}

const UNRESOLVED_OUTCOMES = new Set([
  "UNKNOWN",
  "blocked",
  "ambiguous",
  "missing_provider_receipt",
])

function expectedCanonicalFor(fixture: ReportBFixture): string {
  return (
    fixture.expectedCanonicalUrl ||
    `https://www.echoesandvisions.com/blog/${fixture.slug}`
  )
}

function isHexFingerprint(value: string | null | undefined): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/i.test(value)
}

/** True when publishedAt parses to a real finite instant (not Invalid Date). */
export function isValidPublicationTimestamp(
  value: string | null | undefined,
): boolean {
  if (value == null || String(value).trim() === "") return false
  const ms = Date.parse(String(value))
  return Number.isFinite(ms)
}

export function evaluateReportBEvidence(
  fixture: ReportBFixture,
  destinations: Array<{ destination: string; outcome: string }>,
): ReportBEvidenceCheck[] {
  const expectedCanonical = expectedCanonicalFor(fixture)
  const unresolved = destinations.filter((d) =>
    UNRESOLVED_OUTCOMES.has(d.outcome),
  )
  const successCount = destinations.filter((d) => d.outcome === "SUCCESS").length

  const websiteStatus = fixture.websiteHttpStatus
  const websiteOk = websiteStatus === 200
  const websiteMissing = websiteStatus == null

  const contentFp = fixture.contentFingerprint
  const packageFp = fixture.packageFingerprint
  const expectedContent = fixture.expectedContentFingerprint
  const expectedPackage = fixture.expectedPackageFingerprint
  const contentPresent = isHexFingerprint(contentFp)
  const packagePresent = isHexFingerprint(packageFp)
  const expectedContentPresent = isHexFingerprint(expectedContent)
  const expectedPackagePresent = isHexFingerprint(expectedPackage)
  const contentMatch =
    expectedContentPresent && contentPresent && contentFp === expectedContent
  const packageMatch =
    expectedPackagePresent && packagePresent && packageFp === expectedPackage

  const publishedMissing = fixture.publishedAt == null || fixture.publishedAt === ""
  const publishedValid = isValidPublicationTimestamp(fixture.publishedAt)

  return [
    {
      name: "destination_success_count",
      ok: successCount === 8,
      detail: `${successCount}/8 SUCCESS`,
    },
    {
      name: "website_availability",
      ok: websiteOk,
      missingEvidence: websiteMissing,
      detail: websiteMissing
        ? "Website HTTP not probed (missing evidence)"
        : `Website HTTP ${websiteStatus}`,
    },
    {
      name: "canonical_identity",
      ok: fixture.canonicalUrl === expectedCanonical,
      detail: `canonical=${fixture.canonicalUrl}; expected=${expectedCanonical}`,
    },
    {
      name: "closing_invitation",
      ok: fixture.closingInvitationPresent === true,
      detail: fixture.closingInvitationPresent
        ? "Closing invitation present in reader body"
        : "Closing invitation absent",
    },
    {
      name: "publication_evidence",
      ok: publishedValid,
      missingEvidence: publishedMissing,
      detail: publishedMissing
        ? "publishedAt missing (missing evidence)"
        : publishedValid
          ? `publishedAt=${fixture.publishedAt}`
          : `publishedAt is not a valid timestamp: ${fixture.publishedAt}`,
    },
    {
      name: "fingerprint_integrity",
      ok:
        contentPresent &&
        packagePresent &&
        expectedContentPresent &&
        expectedPackagePresent &&
        contentMatch &&
        packageMatch,
      missingEvidence:
        !contentPresent ||
        !packagePresent ||
        !expectedContentPresent ||
        !expectedPackagePresent,
      detail: !expectedContentPresent || !expectedPackagePresent
        ? "Expected bound content/package fingerprint missing (missing evidence)"
        : !contentPresent || !packagePresent
          ? "Observed content/package fingerprint missing (missing evidence)"
          : !contentMatch || !packageMatch
            ? "Fingerprint mismatch vs expected bound values"
            : `content=${contentFp}; package=${packageFp}`,
    },
    {
      name: "no_unresolved_receipts",
      ok: unresolved.length === 0,
      detail:
        unresolved.length === 0
          ? "No UNKNOWN/ambiguous/blocked receipts"
          : `Unresolved: ${unresolved.map((u) => `${u.destination}=${u.outcome}`).join(", ")}`,
    },
    {
      name: "application_pin_identity",
      ok: Boolean(
        fixture.applicationPinCommit && fixture.applicationDeploymentId,
      ),
      missingEvidence: !(
        fixture.applicationPinCommit && fixture.applicationDeploymentId
      ),
      detail: `${fixture.applicationDeploymentId || "missing-dpl"} @ ${fixture.applicationPinCommit || "missing-sha"}`,
    },
  ]
}

export function decideReportB(
  evidenceChecks: ReportBEvidenceCheck[],
  successCount: number,
): ReportBDocument["decision"] {
  const allPassEvidence = evidenceChecks.every((c) => c.ok)
  if (allPassEvidence) return "PASS"

  // Eight SUCCESS alone must never become PASS when evidence is incomplete.
  if (successCount === 8 && !allPassEvidence) {
    const onlyMissing = evidenceChecks
      .filter((c) => !c.ok)
      .every((c) => c.missingEvidence)
    return onlyMissing ? "HOLD" : "HOLD"
  }

  if (successCount > 0) return "PARTIAL"
  return "HOLD"
}

export function generateReportB(input: {
  fixture: ReportBFixture
  generatedAt?: string
}): ReportBDocument {
  const generatedAt = input.generatedAt || new Date().toISOString()
  const f = input.fixture
  const destinations = eightDestinationReportRows(f.summary, f.articleId)
  const successCount = destinations.filter((d) => d.outcome === "SUCCESS").length
  const evidenceChecks = evaluateReportBEvidence(f, destinations)
  const decision = decideReportB(evidenceChecks, successCount)
  const unknownOrBlocked = destinations.filter((d) =>
    UNRESOLVED_OUTCOMES.has(d.outcome),
  )

  const markdown = [
    `# Report B — publication and delivery`,
    ``,
    `- Article: ${f.title} (\`${f.articleId}\`)`,
    `- Canonical: ${f.canonicalUrl}`,
    `- Published at: ${f.publishedAt ?? "UNKNOWN (missing evidence)"}`,
    `- Application pin: \`${f.applicationDeploymentId}\` @ \`${f.applicationPinCommit}\``,
    `- Monitor checkout (distinct): \`${f.monitorCheckoutSha}\``,
    `- Website HTTP: ${f.websiteHttpStatus ?? "not probed (missing evidence)"}`,
    `- Closing invitation in reader body: ${f.closingInvitationPresent ? "yes" : "no"}`,
    `- Content fingerprint: \`${f.contentFingerprint ?? "missing"}\``,
    `- Package fingerprint: \`${f.packageFingerprint ?? "missing"}\``,
    `- Invocation: \`${f.summary.invocationId}\``,
    ``,
    `## Eight destinations`,
    ``,
    ...destinations.map(
      (d) =>
        `- ${d.destination}: **${d.outcome}**${d.detail ? ` — ${d.detail}` : ""}`,
    ),
    ``,
    `## Evidence checks`,
    ``,
    ...evidenceChecks.map(
      (c) =>
        `- ${c.name}: **${c.ok ? "ok" : c.missingEvidence ? "missing evidence" : "fail"}** — ${c.detail}`,
    ),
    ``,
    `- Decision: **${decision}** (${successCount}/8 SUCCESS; ${unknownOrBlocked.length} unresolved)`,
    `- Eight SUCCESS alone does not grant PASS without website, canonical, invitation, publication, fingerprint, and receipt evidence.`,
    `- Missing evidence is not a confirmed destination failure; do not retry UNKNOWN / ambiguous to discover state.`,
    `- YouTube Long and Shorts remain independent.`,
    `- Generated (fixture): ${generatedAt}`,
    ``,
    `_Automated Report B from fixtures — no live HTTP publish._`,
  ].join("\n")

  return {
    kind: "report-b",
    v: 1,
    generatedAt,
    decision,
    destinations,
    evidenceChecks,
    fixture: f,
    markdown,
  }
}
