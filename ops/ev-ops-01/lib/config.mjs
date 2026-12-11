/**
 * EV-OPS-01 Production monitoring configuration.
 * Callers: ops/ev-ops-01/run-check.mjs, simulate-alerts.mjs, GitHub Actions workflow.
 * Existing health endpoints are public read-only; no privileged diagnostics.
 * User instruction: establish persistent Production monitoring with alerts and evidence.
 */

export const MONITORING_PROGRAM = "EV-OPS-01"

export const DEFAULT_CONFIG = {
  baseUrl: "https://www.echoesandvisions.com",
  // LIVE authorised Production pin (Director EV-OPS-04 R4-B THREADS env redeploy).
  // Confirmed live Production: dpl_2o2SGGePhPe6TjDdQqfkqGj9JvAp
  // @ 2dff6403696c7608b0cd6ebdb3d9bfe8ce299fec (monitor pin + legal/Meta callbacks tip).
  // Immediate Ready rollback: dpl_7obeLmhBh6r5pWbKFPrQrdzV2smf @ 13f2fe5c.
  // Prior Ready: dpl_BNVE12G2AFXtZgUhgGpxLrtWxskd @ efcc1b53.
  expectedDeploymentId: "dpl_2o2SGGePhPe6TjDdQqfkqGj9JvAp",
  // /api/health no longer exposes buildTime; deployment id alone pins identity.
  // When non-null, observed buildTime must match exactly (missing observed fails).
  // Keep null so missing buildTime does not weaken or fail identity verification.
  expectedBuildTime: null,
  expectedShaPrefix: "2dff6403",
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
