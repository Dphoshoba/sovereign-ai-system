/**
 * Provider-confirmed publishAt must match the authorised scheduled instant
 * exactly before YouTube is marked scheduled (EV-OPS-08C-V M4).
 *
 * Synthetic / mocked only — no live YouTube calls.
 */

export type PublishAtConfirmFailureCode =
  | "missing_approved_publish_at"
  | "inconsistent_publish_at"
  | "unexpected_publish_at"

export type PublishAtConfirmResult =
  | { ok: true; approvedPublishAt: string; authorisedMs: number }
  | {
      ok: false
      code: PublishAtConfirmFailureCode
      detail: string
      authorisedMs: number | null
      providerMs: number | null
    }

/**
 * Exact instant match (millisecond equality after Date parse).
 * Rejects missing, unparseable, or mismatched provider confirmations.
 */
export function confirmPublishAtMatchesAuthorisedSchedule(input: {
  authorisedScheduledFor: Date | string
  providerApprovedPublishAt: string | null | undefined
}): PublishAtConfirmResult {
  const authorised = new Date(input.authorisedScheduledFor)
  const authorisedMs = authorised.getTime()
  if (!Number.isFinite(authorisedMs)) {
    return {
      ok: false,
      code: "unexpected_publish_at",
      detail: "Authorised scheduled instant is not a valid timestamp.",
      authorisedMs: null,
      providerMs: null,
    }
  }

  const raw = input.providerApprovedPublishAt
  if (raw == null || String(raw).trim() === "") {
    return {
      ok: false,
      code: "missing_approved_publish_at",
      detail:
        "Provider did not return an approved publishAt; refuse to mark scheduled.",
      authorisedMs,
      providerMs: null,
    }
  }

  const provider = new Date(raw)
  const providerMs = provider.getTime()
  if (!Number.isFinite(providerMs)) {
    return {
      ok: false,
      code: "unexpected_publish_at",
      detail: `Provider publishAt is not a valid timestamp: ${String(raw)}`,
      authorisedMs,
      providerMs: null,
    }
  }

  if (providerMs !== authorisedMs) {
    return {
      ok: false,
      code: "inconsistent_publish_at",
      detail: `Provider publishAt ${provider.toISOString()} does not exactly match authorised ${authorised.toISOString()}.`,
      authorisedMs,
      providerMs,
    }
  }

  return {
    ok: true,
    approvedPublishAt: provider.toISOString(),
    authorisedMs,
  }
}
