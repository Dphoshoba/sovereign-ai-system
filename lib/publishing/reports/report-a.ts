/**
 * Automated Report A preparation from fixtures (EV-OPS-08A).
 * Generates markdown/JSON only — no live HTTP publish.
 */

export type ReportAFixture = {
  articleId: string
  title: string
  slug: string
  scheduledForUtc: string
  adelaideWallClock: string
  contentFingerprint: string
  packageFingerprint: string
  destinations: string[]
  applicationPinCommit: string
  applicationDeploymentId: string
  stagingVerify: {
    longForm: boolean
    shorts: boolean
    thumbnail: boolean
  }
  boundScheduleFingerprint?: string
  l2Documented?: boolean
}

export type ReportADocument = {
  kind: "report-a"
  v: 1
  generatedAt: string
  decision: "PASS" | "HOLD"
  fixture: ReportAFixture
  checks: Array<{ name: string; ok: boolean; detail: string }>
  markdown: string
}

export function generateReportA(input: {
  fixture: ReportAFixture
  generatedAt?: string
}): ReportADocument {
  const generatedAt = input.generatedAt || new Date().toISOString()
  const f = input.fixture
  const checks = [
    {
      name: "schedule_utc",
      ok: Boolean(f.scheduledForUtc),
      detail: f.scheduledForUtc,
    },
    {
      name: "adelaide_wall",
      ok: Boolean(f.adelaideWallClock),
      detail: f.adelaideWallClock,
    },
    {
      name: "eight_destinations",
      ok: f.destinations.length === 8,
      detail: f.destinations.join(", "),
    },
    {
      name: "content_fingerprint",
      ok: f.contentFingerprint.length === 64,
      detail: f.contentFingerprint,
    },
    {
      name: "package_fingerprint",
      ok: f.packageFingerprint.length === 64,
      detail: f.packageFingerprint,
    },
    {
      name: "application_pin",
      ok: Boolean(f.applicationPinCommit && f.applicationDeploymentId),
      detail: `${f.applicationDeploymentId} @ ${f.applicationPinCommit}`,
    },
    {
      name: "staging_long",
      ok: f.stagingVerify.longForm,
      detail: f.stagingVerify.longForm ? "PASS" : "FAIL",
    },
    {
      name: "staging_shorts",
      ok: f.stagingVerify.shorts,
      detail: f.stagingVerify.shorts ? "PASS" : "FAIL",
    },
    {
      name: "staging_thumbnail",
      ok: f.stagingVerify.thumbnail,
      detail: f.stagingVerify.thumbnail ? "PASS" : "FAIL",
    },
  ]
  const decision = checks.every((c) => c.ok) ? "PASS" : "HOLD"
  const markdown = [
    `# Report A — scheduled and bound`,
    ``,
    `- Article: ${f.title} (\`${f.articleId}\`)`,
    `- Slug: \`${f.slug}\``,
    `- Adelaide: ${f.adelaideWallClock}`,
    `- UTC: \`${f.scheduledForUtc}\``,
    `- Content fingerprint: \`${f.contentFingerprint}\``,
    `- Package fingerprint: \`${f.packageFingerprint}\``,
    `- Pin: \`${f.applicationDeploymentId}\` @ \`${f.applicationPinCommit}\``,
    `- Destinations (${f.destinations.length}): ${f.destinations.join(", ")}`,
    `- Staging: long=${f.stagingVerify.longForm} shorts=${f.stagingVerify.shorts} thumb=${f.stagingVerify.thumbnail}`,
    `- Decision: **${decision}**`,
    `- Generated (fixture): ${generatedAt}`,
    ``,
    `_Automated Report A from fixtures — no live HTTP publish._`,
  ].join("\n")

  return {
    kind: "report-a",
    v: 1,
    generatedAt,
    decision,
    fixture: f,
    checks,
    markdown,
  }
}
