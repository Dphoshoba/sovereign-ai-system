/**
 * Unattended due-window classification (EV-OPS-08F).
 * Exact approved instants are compared in UTC. Early work is rejected.
 * A missed due window remains recoverable once and must not republish.
 */

export type UnattendedScheduleClass =
  | "early_rejected"
  | "due"
  | "missed_recovery"
  | "already_published"

export function classifyUnattendedSchedule(input: {
  now: Date
  scheduledFor: string
  publishedAt?: string | null
  recoveryWindowMs?: number
}):
  | {
      ok: true
      class: UnattendedScheduleClass
      scheduledFor: string
      mayExecute: boolean
    }
  | { ok: false; reason: string } {
  if (input.publishedAt) {
    return {
      ok: true,
      class: "already_published",
      scheduledFor: input.scheduledFor,
      mayExecute: false,
    }
  }

  const scheduledMs = Date.parse(input.scheduledFor)
  if (!Number.isFinite(scheduledMs)) {
    return { ok: false, reason: "invalid_approved_timestamp" }
  }

  const nowMs = input.now.getTime()
  if (nowMs < scheduledMs) {
    return {
      ok: true,
      class: "early_rejected",
      scheduledFor: input.scheduledFor,
      mayExecute: false,
    }
  }

  const recoveryWindowMs = input.recoveryWindowMs ?? 15 * 60 * 1000
  if (nowMs - scheduledMs > recoveryWindowMs) {
    return {
      ok: true,
      class: "missed_recovery",
      scheduledFor: input.scheduledFor,
      mayExecute: true,
    }
  }

  return {
    ok: true,
    class: "due",
    scheduledFor: input.scheduledFor,
    mayExecute: true,
  }
}
