/**
 * Preview-only credential presence helpers (EV-OPS-08C / R1).
 *
 * Prefer non-reserved names only:
 *   EV_PREVIEW_SUPABASE_URL
 *   EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY
 *   EV_PREVIEW_DATABASE_URL
 *
 * Never falls back to bare DATABASE_URL (platform-reserved).
 * Never returns secret values — presence + exact project-ref classification only.
 * R1: strict parsed identity (no substring includes).
 */

import {
  classifyExactProjectRef,
  parseProjectRefFromApiUrl,
  parseProjectRefFromDatabaseUrl,
  verifyStrictPreviewIdentity,
} from "./preview-project-identity"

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
  /** Project ref from exact API host parse (null if unparseable). */
  inferredProjectRef: string | null
  /** Independent database identity ref (null if absent/unparseable). */
  databaseProjectRef: string | null
  looksLikeProduction: boolean
  looksLikePreview: boolean
  /** True when API and DB refs disagree. */
  mixedIdentity: boolean
  appsSecretsBindUrl: "https://cursor.com/dashboard/apps/security/secrets"
  names: typeof EV_PREVIEW_SECRET_NAMES
}

/**
 * Observe EV_PREVIEW_* presence only — never bare DATABASE_URL / SUPABASE_*.
 * Uses exact URL parses — never substring includes().
 */
export function observeEvPreviewCredentials(
  env: NodeJS.ProcessEnv = process.env,
): EvPreviewCredentialObservation {
  const url = (env[EV_PREVIEW_SUPABASE_URL] || "").trim()
  const key = (env[EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY] || "").trim()
  const db = (env[EV_PREVIEW_DATABASE_URL] || "").trim()

  const apiParsed = url ? parseProjectRefFromApiUrl(url) : null
  const dbParsed = db ? parseProjectRefFromDatabaseUrl(db) : null

  const apiRef = apiParsed?.ok ? apiParsed.projectRef : null
  const dbRef = dbParsed?.ok ? dbParsed.projectRef : null

  const mixedIdentity = Boolean(apiRef && dbRef && apiRef !== dbRef)

  const apiClass = classifyExactProjectRef(apiRef)
  const dbClass = classifyExactProjectRef(dbRef)

  const looksLikeProduction =
    apiClass.kind === "production" || dbClass.kind === "production"

  const looksLikePreview =
    Boolean(apiRef && dbRef) &&
    !mixedIdentity &&
    apiClass.kind === "preview" &&
    dbClass.kind === "preview"

  return {
    hasUrl: Boolean(url),
    hasServiceRole: Boolean(key),
    hasDatabaseUrl: Boolean(db),
    allPresent: Boolean(url && key && db),
    inferredProjectRef: apiRef,
    databaseProjectRef: dbRef,
    looksLikeProduction,
    looksLikePreview,
    mixedIdentity,
    appsSecretsBindUrl: "https://cursor.com/dashboard/apps/security/secrets",
    names: EV_PREVIEW_SECRET_NAMES,
  }
}

/**
 * Load EV_PREVIEW_* bundle or fail closed.
 * Requires strict Preview identity on both API and database URLs.
 */
export function loadEvPreviewCredentials(
  env: NodeJS.ProcessEnv = process.env,
):
  | { ok: true; bundle: EvPreviewCredentialBundle }
  | {
      ok: false
      code:
        | "missing_credentials"
        | "production_forbidden"
        | "mixed_identity"
        | "unknown_project"
        | "unparseable_identity"
      detail: string
      observation: EvPreviewCredentialObservation
    } {
  const observation = observeEvPreviewCredentials(env)

  if (!observation.allPresent) {
    return {
      ok: false,
      code: "missing_credentials",
      detail:
        "Missing EV_PREVIEW_SUPABASE_URL / EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY / EV_PREVIEW_DATABASE_URL. Bind via Apps > App Secrets (never paste into chat). Cloud Agent VMs may still not receive App Secret values — ops host must inject EV_PREVIEW_* into the execution environment.",
      observation,
    }
  }

  const strict = verifyStrictPreviewIdentity({
    apiUrl: env[EV_PREVIEW_SUPABASE_URL],
    databaseUrl: env[EV_PREVIEW_DATABASE_URL],
  })

  if (!strict.ok) {
    if (strict.code === "production_forbidden") {
      return {
        ok: false,
        code: "production_forbidden",
        detail:
          "EV_PREVIEW_* identifies Production — refuse. Bind Preview-only values via Apps > App Secrets.",
        observation,
      }
    }
    if (strict.code === "mixed_identity" || strict.code === "ambiguous_identity") {
      return {
        ok: false,
        code: "mixed_identity",
        detail: strict.detail,
        observation,
      }
    }
    if (strict.code === "unknown_project") {
      return {
        ok: false,
        code: "unknown_project",
        detail: strict.detail,
        observation,
      }
    }
    return {
      ok: false,
      code: "unparseable_identity",
      detail: strict.detail,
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
