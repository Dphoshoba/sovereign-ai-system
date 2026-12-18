/**
 * Preview ≠ Production isolation helpers (EV-OPS-08C-V).
 * Classification only — never opens a database session or mutates billing.
 */

/** Production Supabase project — never target from Preview programmes. */
export const PRODUCTION_SUPABASE_PROJECT_REF = "kqptdgbttfuqkzxzbazw"

/** Approved Preview Supabase project (public identity; no secrets). */
export const APPROVED_PREVIEW_PROJECT_REF = "emmzoeeaznhpwevqprkn"

export type PreviewIsolationResult =
  | {
      ok: true
      projectRef: string
      detail: string
    }
  | {
      ok: false
      code: "production_ref" | "unknown_ref" | "missing_ref"
      projectRef: string | null
      detail: string
    }

/**
 * Classify whether an observed project ref is the approved Preview project.
 * Does not connect to Postgres or Storage.
 */
export function classifyPreviewIsolation(input: {
  observedProjectRef?: string | null
}): PreviewIsolationResult {
  const ref = input.observedProjectRef?.trim() || null
  if (!ref) {
    return {
      ok: false,
      code: "missing_ref",
      projectRef: null,
      detail: "No project ref observed; refuse to treat as Preview-isolated.",
    }
  }
  if (ref === PRODUCTION_SUPABASE_PROJECT_REF) {
    return {
      ok: false,
      code: "production_ref",
      projectRef: ref,
      detail: "Observed Production Supabase project — Preview isolation FAIL.",
    }
  }
  if (ref === APPROVED_PREVIEW_PROJECT_REF) {
    return {
      ok: true,
      projectRef: ref,
      detail: "Observed approved Preview Supabase project identity.",
    }
  }
  return {
    ok: false,
    code: "unknown_ref",
    projectRef: ref,
    detail: "Project ref is neither approved Preview nor known Production.",
  }
}
