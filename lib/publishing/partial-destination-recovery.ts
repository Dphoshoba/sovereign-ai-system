/**
 * Partial-failure recovery for eight destinations (EV-OPS-08G).
 * Successful publications with receipts are preserved and never repeated.
 * UNKNOWN and ambiguous destinations are not blind-retried.
 */

import { classifyDestinationOutcome, type DestinationClass } from "./destination-outcome"

export type PartialRecoveryRow = {
  destination: string
  outcome?: string | null
  providerReceiptId?: string | null
  simulated?: boolean
}

export type PartialRecoveryPlan = {
  preserve: string[]
  retryEligible: string[]
  reconcileOnly: string[]
  doNotRetryUnknown: string[]
}

export function planPartialDestinationRecovery(
  rows: PartialRecoveryRow[],
): PartialRecoveryPlan {
  const preserve: string[] = []
  const retryEligible: string[] = []
  const reconcileOnly: string[] = []
  const doNotRetryUnknown: string[] = []

  for (const row of rows) {
    const classified = classifyDestinationOutcome(row)
    if (classified.class === "SUCCESS" && row.providerReceiptId) {
      preserve.push(row.destination)
      continue
    }
    if (classified.class === "UNKNOWN") {
      doNotRetryUnknown.push(row.destination)
      continue
    }
    if (classified.class === "BLOCKED") {
      reconcileOnly.push(row.destination)
      continue
    }
    if (classified.class === "FAILED" || classified.class === "UNAVAILABLE") {
      retryEligible.push(row.destination)
      continue
    }
    reconcileOnly.push(row.destination)
  }

  return { preserve, retryEligible, reconcileOnly, doNotRetryUnknown }
}

export function successfulPublicationMustNotRepeat(
  plan: PartialRecoveryPlan,
  destination: string,
): boolean {
  return plan.preserve.includes(destination) && !plan.retryEligible.includes(destination)
}

export type { DestinationClass }
