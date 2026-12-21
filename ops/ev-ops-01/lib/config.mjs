/**
 * EV-OPS-01 Production monitoring configuration.
 * Callers: ops/ev-ops-01/run-check.mjs, simulate-alerts.mjs, GitHub Actions workflow.
 * Existing health endpoints are public read-only; no privileged diagnostics.
 * User instruction: establish persistent Production monitoring with alerts and evidence.
 */

export const MONITORING_PROGRAM = "EV-OPS-01"

export const DEFAULT_CONFIG = {
  baseUrl: "https://www.echoesandvisions.com",
  // LIVE authorised Production pin (M10-A sealed release, EV-ATLAS-FINAL-018;
  // Release Closure directive 2026-12-22 includes the Atlas in monitoring).
  // Confirmed live Production: dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w
  // @ 9e00891f (PR #27 merge; Biblical Atlas editor-only surfaces live).
  // Immediate Ready rollback: dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD @ 19ff97b7 (prior production).
  // Prior Ready: dpl_4BCZQTQxMPdH2WyzAhtpdLTvhuwj @ bd42b8b8.
  expectedDeploymentId: "dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w",
  // /api/health no longer exposes buildTime; deployment id alone pins identity.
  // When non-null, observed buildTime must match exactly (missing observed fails).
  // Keep null so missing buildTime does not weaken or fail identity verification.
  expectedBuildTime: null,
  expectedShaPrefix: "9e00891f",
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
    // M10-A sealed release: Biblical Atlas editor-only fail-closed invariants.
    // Any 200 here = publication-guard breach (abort criterion, re-HOLD).
    atlasHubGate: {
      path: "/biblical-atlas",
      method: "GET",
      redirect: "manual",
      expectStatus: [307],
    },
    atlasArtworkGate: {
      path: "/api/biblical-atlas/artwork/image2.png",
      method: "GET",
      expectStatus: [404],
    },
    atlasResourceGate: {
      path: "/api/biblical-atlas/resources/regen-master-collection-v1",
      method: "GET",
      expectStatus: [404],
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
