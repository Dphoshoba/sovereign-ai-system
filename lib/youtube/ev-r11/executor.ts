/**
 * EV-R11 autonomous YouTube executor.
 *
 * Composes the EV-OPS-09 queue, reservation, signed review and provider with
 * private R2 retrieval. All transports are injected; the live entry point is
 * ops/ev-r11/run-executor.ts and stays disabled until a Director GO.
 */

import { leadMs, type Ports } from "../cloud-executor/approved-dispatch"
import { monitor } from "../cloud-executor/monitor"
import { queuePass, type Query } from "../cloud-executor/queue-pass"
import { provider } from "../cloud-executor/scheduled-provider"
import { AUDIT_OK, AuditLog, type AuditEvent } from "./audit"
import { resolveBinding, type OAuthCredential, type R11Environment, type R2Credential } from "./credentials"
import type { ApprovedMediaBaseline } from "./integrity"
import { createR2ExecutorReader, R2Error, type R2RetryPolicy } from "./r2-storage"
import { readReviewRecord, verifyReviewRecord } from "./review-store"

export const R11_LOCK_ID = "357062661911"
export const R11_AUTH_ATTEMPTS = 3
/** Upload is attempted no earlier than this long before the approved publishAt. */
export const R11_MAX_ADVANCE_MS = 24 * 60 * 60_000

export type ExecutorHost = {
  environment: R11Environment
  runId: string
  query: Query
  r2: R2Credential
  storageRequest: typeof fetch
  googleRequest: typeof fetch
  loadOAuth: () => Promise<OAuthCredential>
  now?: () => number
  sleep?: (ms: number) => Promise<void>
  retry?: R2RetryPolicy
  tempRoot?: string
  auditSink?: (event: AuditEvent) => void
}

export type ExecutorReport = {
  runId: string
  environment: R11Environment
  ok: boolean
  results: { id: string; code: string }[]
  audit: AuditEvent[]
}

export function scheduleWindow(publishAt: string, now: number): "open" | "too_early" | "window_closed" | "invalid" {
  const due = Date.parse(publishAt)
  if (!Number.isFinite(due) || new Date(due).toISOString() !== publishAt) return "invalid"
  if (due <= now + leadMs) return "window_closed"
  if (due - now > R11_MAX_ADVANCE_MS) return "too_early"
  return "open"
}

const IDENTITY_URLS = new Set([
  "https://oauth2.googleapis.com/token",
  "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
])

/** Bounded retries for identity calls only. Upload requests pass through once. */
function identityRetry(request: typeof fetch, audit: AuditLog, sleep: (ms: number) => Promise<void>): typeof fetch {
  return async (input, init) => {
    if (!IDENTITY_URLS.has(String(input))) return request(input, init)
    for (let attempt = 1; ; attempt++) {
      let response: Response | undefined
      try {
        response = await request(input, { ...init, signal: AbortSignal.timeout(20_000) })
        if (response.status !== 429 && response.status < 500) return response
      } catch (error) {
        if (attempt >= R11_AUTH_ATTEMPTS) throw error
      }
      if (attempt >= R11_AUTH_ATTEMPTS) return response as Response
      await response?.body?.cancel().catch(() => undefined)
      audit.record("auth_retry", response ? `http_${response.status}` : "network", { attempt })
      await sleep(500 * 2 ** (attempt - 1))
    }
  }
}

const FATAL_STORAGE = new Set(["credential_rejected", "credential_expired", "credential_invalid"])

export async function runExecutorTick(host: ExecutorHost): Promise<ExecutorReport> {
  const binding = resolveBinding(host.environment)
  const now = host.now ?? Date.now
  const sleep = host.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)))
  const q = host.query
  const audit = new AuditLog(host.runId, host.environment, now, host.auditSink)
  const results: { id: string; code: string }[] = []
  const report = (): ExecutorReport => ({
    runId: host.runId,
    environment: host.environment,
    ok: results.every((r) => AUDIT_OK.has(r.code)),
    results,
    audit: audit.events,
  })

  const lock = await q(`SELECT pg_try_advisory_lock(${R11_LOCK_ID}) AS held`, [])
  if (lock.rows[0]?.held !== true) {
    audit.record("tick", "busy")
    results.push({ id: "worker", code: "busy" })
    return report()
  }

  try {
    await q("SET TIME ZONE 'UTC'", [])
    audit.record("tick", "started")
    // Prove the audit trail is writable before any job is touched.
    await audit.flush(q)

    const reader = createR2ExecutorReader({
      environment: host.environment,
      credential: host.r2,
      request: host.storageRequest,
      now,
      sleep,
      retry: host.retry,
      tempRoot: host.tempRoot,
      onRetry: ({ attempt, reason }) => audit.record("storage_retry", reason, { attempt }),
    })

    const google = identityRetry(host.googleRequest, audit, sleep)
    const observed = await monitor({ query: q, googleRequest: google, load: host.loadOAuth }, now)
    for (const r of observed) {
      results.push(r)
      audit.record("observation", r.code, { jobId: r.id })
    }
    if (observed.some((r) => !["processing", "scheduled_processed", "public_observed"].includes(r.code))) {
      return await finish()
    }
    const outstanding = await q(
      `SELECT id FROM "AiJob" WHERE payload->>'executor'='EV-OPS-09'
        AND (status='reconcile_required' OR result->>'observation' IN ('provider_failure','reconcile_required')) LIMIT 1`,
      [],
    )
    if (outstanding.rows.length) {
      const id = String(outstanding.rows[0].id)
      results.push({ id, code: "hold_for_review" })
      audit.record("hold", "hold_for_review", { jobId: id })
      return await finish()
    }

    const baselines = new Map<string, Readonly<ApprovedMediaBaseline>>()
    const jobs = new Map<string, { kind: string; publishAt: string; objectKey: string }>()
    const deferred = new Map<string, string>()
    const storageFailures = new Map<string, string>()
    let storageHalted = false

    const review = async (id: string) => {
      if (storageHalted && !jobs.has(id)) {
        deferred.set(id, "storage_halted")
        return null
      }
      let verified
      try {
        verified = await verifyReviewRecord(
          id,
          await readReviewRecord(q, id),
          { environment: host.environment, bucket: binding.bucket },
          now,
        )
      } catch {
        verified = null
      }
      if (!verified) return null
      const { approval, baseline } = verified
      if (!jobs.has(id)) {
        const window = scheduleWindow(approval.publishAt, now())
        if (window !== "open") {
          deferred.set(id, `schedule_${window}`)
          return null
        }
        jobs.set(id, { kind: approval.kind, publishAt: approval.publishAt, objectKey: approval.objectKey })
        audit.record("review", "approved", { jobId: id, kind: approval.kind, publishAt: approval.publishAt })
      }
      const previous = baselines.get(approval.objectKey)
      if (previous && JSON.stringify(previous) !== JSON.stringify(baseline)) return null
      baselines.set(approval.objectKey, baseline)
      return approval
    }

    const media: Ports["media"] = {
      async readBytes(key) {
        const baseline = baselines.get(key)
        const jobId = [...jobs].find(([, j]) => j.objectKey === key)?.[0]
        if (!baseline) throw new R2Error("approved_baseline_missing", 0)
        try {
          const { bytes } = await reader.retrieveVerified(baseline)
          audit.record("media", "verified", {
            jobId,
            kind: baseline.kind,
            objectKey: key,
            sha256: baseline.approvedSha256,
            byteLength: bytes.byteLength,
          })
          return bytes
        } catch (error) {
          const code = error instanceof R2Error ? error.code : "invalid_response"
          storageFailures.set(key, code)
          if (FATAL_STORAGE.has(code)) storageHalted = true
          audit.record("media", code, {
            jobId,
            objectKey: key,
            attempt: error instanceof R2Error ? error.attempts : undefined,
          })
          throw error
        }
      },
    }

    const authenticate = provider(google, host.loadOAuth, now)
    const refresh: Ports["refresh"] = async () => {
      try {
        return await authenticate()
      } catch (error) {
        audit.record("auth", "auth_failed")
        throw error
      }
    }

    const passed = await queuePass({ query: q, review, now, refresh, media })
    for (const r of passed) {
      const job = jobs.get(r.id)
      const code = deferred.get(r.id) ?? r.code
      const storage = job && r.code === "media_unavailable" ? storageFailures.get(job.objectKey) : undefined
      results.push({ id: r.id, code: storage ?? code })
      audit.record("job", storage ?? code, { jobId: r.id, kind: job?.kind, publishAt: job?.publishAt, objectKey: job?.objectKey })
    }
    return await finish()
  } catch (error) {
    const code = error instanceof R2Error ? error.code : error instanceof Error && /^[a-z_]{1,64}$/.test(error.message) ? error.message : "executor_error"
    results.push({ id: "worker", code })
    audit.record("tick", code)
    await audit.flush(q).catch(() => undefined)
    return report()
  } finally {
    await q(`SELECT pg_advisory_unlock(${R11_LOCK_ID})`, []).catch(() => undefined)
  }

  async function finish() {
    audit.record("tick", "finished")
    await audit.flush(q)
    return report()
  }
}
