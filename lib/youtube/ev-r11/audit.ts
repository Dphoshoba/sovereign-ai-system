/** Structured EV-R11 audit evidence. Only allowlisted, code-shaped fields are kept. */

import { randomUUID } from "node:crypto"
import type { Query } from "../cloud-executor/queue-pass"

export const R11_AUDIT_TYPE = "ev-r11.audit"

export type AuditEvent = {
  schema: "ev-r11/audit/v1"
  runId: string
  seq: number
  at: string
  environment: string
  event: string
  code: string
  jobId?: string
  kind?: string
  objectKey?: string
  sha256?: string
  byteLength?: number
  publishAt?: string
  attempt?: number
}

export type AuditFields = Partial<Pick<AuditEvent, "jobId" | "kind" | "objectKey" | "sha256" | "byteLength" | "publishAt" | "attempt">>

const CODE = /^[a-z0-9_]{1,64}$/
const ID = /^[\w-]{1,128}$/

export class AuditLog {
  readonly events: AuditEvent[] = []
  private flushed = 0

  constructor(
    readonly runId: string,
    private readonly environment: string,
    private readonly now: () => number,
    private readonly sink?: (event: AuditEvent) => void,
  ) {
    if (!ID.test(runId)) throw new Error("audit_run_id_invalid")
  }

  record(event: string, code: string, fields: AuditFields = {}): AuditEvent {
    const entry: AuditEvent = {
      schema: "ev-r11/audit/v1",
      runId: this.runId,
      seq: this.events.length + 1,
      at: new Date(this.now()).toISOString(),
      environment: this.environment,
      event: CODE.test(event) ? event : "unrecognised",
      code: CODE.test(code) ? code : "unrecognised",
    }
    if (fields.jobId && ID.test(fields.jobId)) entry.jobId = fields.jobId
    if (fields.kind && ID.test(fields.kind)) entry.kind = fields.kind
    if (fields.objectKey && /^youtube-masters\/[\w-]+\/(long|shorts)\.mp4$/.test(fields.objectKey)) entry.objectKey = fields.objectKey
    if (fields.sha256 && /^[a-f0-9]{64}$/.test(fields.sha256)) entry.sha256 = fields.sha256
    if (Number.isSafeInteger(fields.byteLength)) entry.byteLength = fields.byteLength
    if (fields.publishAt && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(fields.publishAt)) entry.publishAt = fields.publishAt
    if (Number.isSafeInteger(fields.attempt)) entry.attempt = fields.attempt
    this.events.push(entry)
    this.sink?.(entry)
    return entry
  }

  /** Append pending events. Call only outside an open queue transaction. */
  async flush(query: Query): Promise<void> {
    while (this.flushed < this.events.length) {
      const e = this.events[this.flushed]
      await query(
        `INSERT INTO "OperationalEvent" (id,type,source,title,severity,status,"entityType","entityId",payload,"createdAt","updatedAt")
         VALUES ($1,$2,'ev-r11-executor',$3,$4,'recorded','AiJob',$5,$6,$7,$7)`,
        [
          `ev-r11-${randomUUID()}`,
          R11_AUDIT_TYPE,
          `${e.event}:${e.code}`,
          AUDIT_OK.has(e.code) ? "info" : "warning",
          e.jobId ?? null,
          JSON.stringify(e),
          e.at,
        ],
      )
      this.flushed++
    }
  }
}

export const AUDIT_OK = new Set([
  "started",
  "finished",
  "approved",
  "verified",
  "scheduled_accepted",
  "processing",
  "scheduled_processed",
  "public_observed",
  "busy",
  "lost_race",
  "not_queued",
  "schedule_too_early",
])
