/**
 * Destination outcome classification (EV-OPS-08F).
 * Scheduling, queued work, and a successful worker exit are never SUCCESS.
 * Simulated receipts stay marked simulated and cannot grant live Report B PASS.
 */

export type DestinationClass =
  | "SUCCESS"
  | "PENDING"
  | "FAILED"
  | "BLOCKED"
  | "UNAVAILABLE"
  | "UNKNOWN"

export type ClassifiedDestinationOutcome = {
  class: DestinationClass
  simulated: boolean
  liveSuccess: boolean
  raw: string
}

const PENDING = new Set([
  "pending",
  "queued",
  "scheduled",
  "claimed",
  "in_progress",
  "worker_exit_ok",
])

const FAILED = new Set(["failed", "FAILED", "error"])

const BLOCKED = new Set([
  "blocked",
  "blocked_duplicate",
  "skipped_already_published",
  "ambiguous",
  "ambiguous_unresolved",
])

const UNAVAILABLE = new Set([
  "unavailable",
  "expired_credentials",
  "invalid_grant",
  "offline",
  "missing_media",
  "temporary_outage",
])

const UNKNOWN = new Set([
  "UNKNOWN",
  "unknown",
  "missing_provider_receipt",
  "missing",
])

export function classifyDestinationOutcome(input: {
  outcome?: string | null
  providerReceiptId?: string | null
  simulated?: boolean
}): ClassifiedDestinationOutcome {
  const raw = (input.outcome ?? "UNKNOWN").trim() || "UNKNOWN"
  const simulated = input.simulated === true
  const receipt = input.providerReceiptId?.trim()

  if (raw === "SUCCESS" && receipt) {
    return {
      class: "SUCCESS",
      simulated,
      liveSuccess: !simulated,
      raw,
    }
  }

  if (raw === "SUCCESS" && !receipt) {
    return { class: "UNKNOWN", simulated, liveSuccess: false, raw }
  }

  if (PENDING.has(raw)) {
    return { class: "PENDING", simulated, liveSuccess: false, raw }
  }
  if (FAILED.has(raw)) {
    return { class: "FAILED", simulated, liveSuccess: false, raw }
  }
  if (BLOCKED.has(raw)) {
    return { class: "BLOCKED", simulated, liveSuccess: false, raw }
  }
  if (UNAVAILABLE.has(raw)) {
    return { class: "UNAVAILABLE", simulated, liveSuccess: false, raw }
  }
  if (UNKNOWN.has(raw)) {
    return { class: "UNKNOWN", simulated, liveSuccess: false, raw }
  }

  return { class: "UNKNOWN", simulated, liveSuccess: false, raw }
}

export function reportBMayPassFromClassifiedOutcomes(
  rows: ClassifiedDestinationOutcome[],
): boolean {
  return (
    rows.length === 8 &&
    rows.every((row) => row.class === "SUCCESS" && row.liveSuccess && !row.simulated)
  )
}
