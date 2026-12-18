/**
 * Preview-only credential presence helpers (EV-OPS-08C).
 *
 * Prefer non-reserved names only:
 *   EV_PREVIEW_SUPABASE_URL
 *   EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY
 *   EV_PREVIEW_DATABASE_URL
 *
 * Never falls back to bare DATABASE_URL (platform-reserved).
 * Never returns secret values — presence + project-ref classification only.
 */

import {
  APPROVED_PREVIEW_PROJECT_REF,
  PRODUCTION_SUPABASE_PROJECT_REF,
} from "./preview-isolation"

export const EV_PREVIEW_SUPABASE_URL = "EV_PREVIEW_SUPABASE_URL"
export const EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY =
  "EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY"
export const EV_PREVIEW_DATABASE_URL = "EV_PREVIEW_DATABASE_URL"

export const EV_PREVIEW_SECRET_NAMES = [
  EV_PREVIEW_SUPABASE_URL,
  EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY,
  EV_PREVIEW_DATABASE_URL,
] as const

export type EvPreviewCredentialBundle = {
  supabaseUrl: string
  serviceRoleKey: string
  databaseUrl: string
}

export type EvPreviewCredentialObservation = {
  hasUrl: boolean
  hasServiceRole: boolean
  hasDatabaseUrl: boolean
  allPresent: boolean
  /** Project ref inferred from URL strings without logging secrets. */
  inferredProjectRef: string | null
  looksLikeProduction: boolean
  looksLikePreview: boolean
  appsSecretsBindUrl: "https://cursor.com/dashboard/apps/security/secrets"
  names: typeof EV_PREVIEW_SECRET_NAMES
}

function extractProjectRef(url: string): string | null {
  const m = url.match(/https?:\/\/([a-z0-9]+)\.supabase\.co/i)
  if (m) return m[1]
  const db = url.match(
    /postgres(?:ql)?:\/\/[^@]+@db\.([a-z0-9]+)\.supabase\.co/i,
  )
  if (db) return db[1]
  if (url.includes(APPROVED_PREVIEW_PROJECT_REF)) {
    return APPROVED_PREVIEW_PROJECT_REF
  }
  if (url.includes(PRODUCTION_SUPABASE_PROJECT_REF)) {
    return PRODUCTION_SUPABASE_PROJECT_REF
  }
  return null
}

/**
 * Observe EV_PREVIEW_* presence only — never bare DATABASE_URL / SUPABASE_*.
 */
export function observeEvPreviewCredentials(
  env: NodeJS.ProcessEnv = process.env,
): EvPreviewCredentialObservation {
  const url = (env[EV_PREVIEW_SUPABASE_URL] || "").trim()
  const key = (env[EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY] || "").trim()
  const db = (env[EV_PREVIEW_DATABASE_URL] || "").trim()

  const refs = [url, db]
    .filter(Boolean)
    .map(extractProjectRef)
    .filter((r): r is string => Boolean(r))

  const looksLikeProduction = refs.some(
    (r) => r === PRODUCTION_SUPABASE_PROJECT_REF,
  )
  const looksLikePreview =
    refs.length > 0 && refs.every((r) => r === APPROVED_PREVIEW_PROJECT_REF)

  const inferred =
    refs.find((r) => r === APPROVED_PREVIEW_PROJECT_REF) ??
    refs.find((r) => r === PRODUCTION_SUPABASE_PROJECT_REF) ??
    refs[0] ??
    null

  return {
    hasUrl: Boolean(url),
    hasServiceRole: Boolean(key),
    hasDatabaseUrl: Boolean(db),
    allPresent: Boolean(url && key && db),
    inferredProjectRef: inferred,
    looksLikeProduction,
    looksLikePreview,
    appsSecretsBindUrl: "https://cursor.com/dashboard/apps/security/secrets",
    names: EV_PREVIEW_SECRET_NAMES,
  }
}

/**
 * Load EV_PREVIEW_* bundle or null. Never logs values.
 * Fail closed if Production identity detected.
 */
export function loadEvPreviewCredentials(
  env: NodeJS.ProcessEnv = process.env,
):
  | { ok: true; bundle: EvPreviewCredentialBundle }
  | {
      ok: false
      code: "missing_credentials" | "production_forbidden"
      detail: string
      observation: EvPreviewCredentialObservation
    } {
  const observation = observeEvPreviewCredentials(env)
  if (observation.looksLikeProduction) {
    return {
      ok: false,
      code: "production_forbidden",
      detail:
        "EV_PREVIEW_* URL identifies Production — refuse. Bind Preview-only values via Apps > App Secrets.",
      observation,
    }
  }
  if (!observation.allPresent) {
    return {
      ok: false,
      code: "missing_credentials",
      detail:
        "Missing EV_PREVIEW_SUPABASE_URL / EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY / EV_PREVIEW_DATABASE_URL. Bind via Apps > App Secrets (never paste into chat). Cloud Agent VMs may still not receive App Secret values — ops host must inject EV_PREVIEW_* into the execution environment.",
      observation,
    }
  }
  return {
    ok: true,
    bundle: {
      supabaseUrl: (env[EV_PREVIEW_SUPABASE_URL] || "").trim(),
      serviceRoleKey: (env[EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY] || "").trim(),
      databaseUrl: (env[EV_PREVIEW_DATABASE_URL] || "").trim(),
    },
  }
}
