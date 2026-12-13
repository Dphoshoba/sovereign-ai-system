/**
 * EV-OPS-01 Production monitoring configuration.
 * Callers: ops/ev-ops-01/run-check.mjs, simulate-alerts.mjs, GitHub Actions workflow.
 * Existing health endpoints are public read-only; no privileged diagnostics.
 * User instruction: establish persistent Production monitoring with alerts and evidence.
 */

export const MONITORING_PROGRAM = "EV-OPS-01"

export const DEFAULT_CONFIG = {
  baseUrl: "https://www.echoesandvisions.com",
  // LIVE authorised Production pin (Director EV-BIBLE-AUTHORITY-FINAL Option A).
  // Confirmed live Production: dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD
  // @ 19ff97b7022c3176fa336ce132d375543752a68b (BA L2 Cat B/D pastoral eligibility).
  // Immediate Ready rollback: dpl_4BCZQTQxMPdH2WyzAhtpdLTvhuwj @ bd42b8b8.
  // Prior Ready: dpl_HRYS2tdhc6tXirksgDjrco31iXYF @ d0814d26.
  // Engine entrypoints retained (run-check.mjs) from facebook-live pin branch.
  expectedDeploymentId: "dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD",
  // /api/health no longer exposes buildTime; deployment id alone pins identity.
  // When non-null, observed buildTime must match exactly (missing observed fails).
  // Keep null so missing buildTime does not weaken or fail identity verification.
  expectedBuildTime: null,
  expectedShaPrefix: "19ff97b7",
  intervalMinutes: 60,
  criticalFailureThreshold: 2,
  slowResponseThreshold: 3,
  slowResponseMs: 5000,
  retentionDays: 30,
  // Adelaide calendar day key for once-daily operational summary.
  dailySummaryTimezone: "Australia/Adelaide",
  userAgent: "EchoesVisions-EV-OPS-01-Monitor/1.0",
  checks: {
    homepage: { path: "/", method: "GET", expectStatus: [200] },
    health: { path: "/api/health", method: "GET", expectStatus: [200] },
    healthDb: { path: "/api/health/db", method: "GET", expectStatus: [200] },
    directorAuth: {
      path: "/api/agents/director",
      method: "POST",
      expectStatus: [401],
      body: "{}",
      headers: { "content-type": "application/json" },
    },
    cronPipelineAuth: {
      path: "/api/cron/run-pipeline",
      method: "GET",
      expectStatus: [401],
    },
    cronPublishAuth: {
      path: "/api/cron/publish-scheduled",
      method: "GET",
      expectStatus: [401],
    },
    socialTwitterAuth: {
      path: "/api/social/publish/twitter",
      method: "POST",
      expectStatus: [401],
      body: "{}",
      headers: { "content-type": "application/json" },
    },
  },
}

export function loadConfig(overrides = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...overrides,
    checks: { ...DEFAULT_CONFIG.checks, ...(overrides.checks || {}) },
  }
}
