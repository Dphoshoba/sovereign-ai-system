/**
 * Automated Report B preparation from fixtures (EV-OPS-08A).
 * Generates markdown/JSON only — no live HTTP publish, no retry of UNKNOWN.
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
  publishedAt?: string | null
  applicationPinCommit: string
  applicationDeploymentId: string
  monitorCheckoutSha: string
  websiteHttpStatus?: number | null
  closingInvitationPresent: boolean
  summary: ScheduledPublishSummary
}

export type ReportBDocument = {
  kind: "report-b"
  v: 1
  generatedAt: string
  decision: "PASS" | "PARTIAL" | "HOLD"
  destinations: Array<{ destination: string; outcome: string; detail?: string }>
  fixture: ReportBFixture
  markdown: string
}

export function generateReportB(input: {
  fixture: ReportBFixture
  generatedAt?: string
}): ReportBDocument {
  const generatedAt = input.generatedAt || new Date().toISOString()
  const f = input.fixture
  const destinations = eightDestinationReportRows(f.summary, f.articleId)

  const successCount = destinations.filter((d) => d.outcome === "SUCCESS").length
  const unknownOrBlocked = destinations.filter((d) =>
    ["UNKNOWN", "blocked", "ambiguous", "missing_provider_receipt"].includes(
      d.outcome,
    ),
  )
  let decision: ReportBDocument["decision"] = "HOLD"
  if (successCount === 8) decision = "PASS"
  else if (successCount > 0) decision = "PARTIAL"

  const markdown = [
    `# Report B — publication and delivery`,
    ``,
    `- Article: ${f.title} (\`${f.articleId}\`)`,
    `- Canonical: ${f.canonicalUrl}`,
    `- Published at: ${f.publishedAt ?? "UNKNOWN"}`,
    `- Application pin: \`${f.applicationDeploymentId}\` @ \`${f.applicationPinCommit}\``,
    `- Monitor checkout (distinct): \`${f.monitorCheckoutSha}\``,
    `- Website HTTP: ${f.websiteHttpStatus ?? "not probed (fixture)"}`,
    `- Closing invitation in reader body: ${f.closingInvitationPresent ? "yes" : "no"}`,
    `- Invocation: \`${f.summary.invocationId}\``,
    ``,
    `## Eight destinations`,
    ``,
    ...destinations.map(
      (d) =>
        `- ${d.destination}: **${d.outcome}**${d.detail ? ` — ${d.detail}` : ""}`,
    ),
    ``,
    `- Decision: **${decision}** (${successCount}/8 SUCCESS; ${unknownOrBlocked.length} unresolved)`,
    `- Do not retry UNKNOWN / ambiguous to discover state.`,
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
    fixture: f,
    markdown,
  }
}
