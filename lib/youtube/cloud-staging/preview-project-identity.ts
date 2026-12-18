/**
 * Strict Preview project identity parsing (EV-OPS-08C-R1 M3).
 *
 * Exact host / user-token parse only — never substring includes().
 * Validates API URL and database URL independently; mixed/ambiguous fail closed.
 * Supports Preview pooler usernames `postgres.<ref>` with verified identity.
 * Never returns or logs secret values.
 */

import {
  APPROVED_PREVIEW_PROJECT_REF,
  PRODUCTION_SUPABASE_PROJECT_REF,
} from "./preview-isolation"

/** 20-char lowercase alphanumeric Supabase project refs. */
const PROJECT_REF_RE = /^[a-z0-9]{20}$/

export type ParsedProjectIdentity =
  | {
      ok: true
      projectRef: string
      source:
        | "api_host"
        | "storage_host"
        | "db_host"
        | "pooler_user"
        | "pooler_options"
    }
  | {
      ok: false
      code: "unparseable" | "invalid_ref_shape"
      detail: string
    }

export type StrictPreviewIdentityResult =
  | {
      ok: true
      projectRef: typeof APPROVED_PREVIEW_PROJECT_REF
      apiProjectRef: string
      databaseProjectRef: string
      detail: string
    }
  | {
      ok: false
      code:
        | "production_forbidden"
        | "unknown_project"
        | "mixed_identity"
        | "ambiguous_identity"
        | "missing_api_identity"
        | "missing_database_identity"
        | "unparseable_api"
        | "unparseable_database"
      detail: string
      apiProjectRef: string | null
      databaseProjectRef: string | null
    }

function isValidRefShape(ref: string): boolean {
  return PROJECT_REF_RE.test(ref)
}

/**
 * Parse project ref from a Supabase API / storage HTTPS URL.
 * Accepts only exact host forms:
 *   {ref}.supabase.co
 *   {ref}.storage.supabase.co
 */
export function parseProjectRefFromApiUrl(raw: string): ParsedProjectIdentity {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { ok: false, code: "unparseable", detail: "Empty API URL." }
  }
  let host: string
  try {
    host = new URL(trimmed).hostname.toLowerCase()
  } catch {
    return { ok: false, code: "unparseable", detail: "API URL is not a valid URL." }
  }

  const storage = host.match(/^([a-z0-9]{20})\.storage\.supabase\.co$/)
  if (storage) {
    const projectRef = storage[1]
    if (!isValidRefShape(projectRef)) {
      return { ok: false, code: "invalid_ref_shape", detail: "Invalid storage host ref." }
    }
    return { ok: true, projectRef, source: "storage_host" }
  }

  const api = host.match(/^([a-z0-9]{20})\.supabase\.co$/)
  if (api) {
    const projectRef = api[1]
    if (!isValidRefShape(projectRef)) {
      return { ok: false, code: "invalid_ref_shape", detail: "Invalid API host ref." }
    }
    return { ok: true, projectRef, source: "api_host" }
  }

  return {
    ok: false,
    code: "unparseable",
    detail: "API host is not an exact {ref}.supabase.co or {ref}.storage.supabase.co form.",
  }
}

/**
 * Parse project ref from a Postgres connection string.
 * Supports:
 *   db.{ref}.supabase.co
 *   pooler user `postgres.{ref}` / `{ref}`
 *   options `project=ref` / `project_ref=ref` (exact keys)
 * Never uses bare substring includes on the whole URL.
 */
export function parseProjectRefFromDatabaseUrl(
  raw: string,
): ParsedProjectIdentity {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { ok: false, code: "unparseable", detail: "Empty database URL." }
  }

  let url: URL
  try {
    // URL() accepts postgresql://
    url = new URL(trimmed)
  } catch {
    return {
      ok: false,
      code: "unparseable",
      detail: "Database URL is not a valid URL.",
    }
  }

  const host = url.hostname.toLowerCase()
  const dbHost = host.match(/^db\.([a-z0-9]{20})\.supabase\.co$/)
  if (dbHost) {
    const projectRef = dbHost[1]
    if (!isValidRefShape(projectRef)) {
      return { ok: false, code: "invalid_ref_shape", detail: "Invalid db host ref." }
    }
    return { ok: true, projectRef, source: "db_host" }
  }

  // Pooler hosts (aws-*.pooler.supabase.com) — identity from username / options only.
  const user = decodeURIComponent(url.username || "")
  const poolerUser = user.match(/^(?:postgres\.)?([a-z0-9]{20})$/i)
  if (poolerUser && /pooler\.supabase\.com$/i.test(host)) {
    const projectRef = poolerUser[1].toLowerCase()
    if (!isValidRefShape(projectRef)) {
      return {
        ok: false,
        code: "invalid_ref_shape",
        detail: "Invalid pooler username ref.",
      }
    }
    return { ok: true, projectRef, source: "pooler_user" }
  }

  // Explicit options query: project=<ref> or project_ref=<ref>
  const optionsRaw = url.searchParams.get("options") || ""
  const optProject =
    optionsRaw.match(/(?:^|\s)project=([a-z0-9]{20})(?:\s|$)/i) ||
    optionsRaw.match(/(?:^|\s)project_ref=([a-z0-9]{20})(?:\s|$)/i)
  if (optProject && /pooler\.supabase\.com$/i.test(host)) {
    const projectRef = optProject[1].toLowerCase()
    if (!isValidRefShape(projectRef)) {
      return {
        ok: false,
        code: "invalid_ref_shape",
        detail: "Invalid pooler options ref.",
      }
    }
    return { ok: true, projectRef, source: "pooler_options" }
  }

  const directProject = url.searchParams.get("project") || url.searchParams.get("project_ref")
  if (directProject && isValidRefShape(directProject.toLowerCase()) && /pooler\.supabase\.com$/i.test(host)) {
    return {
      ok: true,
      projectRef: directProject.toLowerCase(),
      source: "pooler_options",
    }
  }

  return {
    ok: false,
    code: "unparseable",
    detail:
      "Database URL host/user did not yield an exact Preview-capable project ref.",
  }
}

/**
 * Independently validate API + database identities as approved Preview only.
 */
export function verifyStrictPreviewIdentity(input: {
  apiUrl?: string | null
  databaseUrl?: string | null
}): StrictPreviewIdentityResult {
  const apiRaw = (input.apiUrl || "").trim()
  const dbRaw = (input.databaseUrl || "").trim()

  if (!apiRaw) {
    return {
      ok: false,
      code: "missing_api_identity",
      detail: "EV_PREVIEW_SUPABASE_URL absent — refuse.",
      apiProjectRef: null,
      databaseProjectRef: null,
    }
  }
  if (!dbRaw) {
    return {
      ok: false,
      code: "missing_database_identity",
      detail: "EV_PREVIEW_DATABASE_URL absent — refuse.",
      apiProjectRef: null,
      databaseProjectRef: null,
    }
  }

  const apiParsed = parseProjectRefFromApiUrl(apiRaw)
  if (!apiParsed.ok) {
    return {
      ok: false,
      code: "unparseable_api",
      detail: apiParsed.detail,
      apiProjectRef: null,
      databaseProjectRef: null,
    }
  }

  const dbParsed = parseProjectRefFromDatabaseUrl(dbRaw)
  if (!dbParsed.ok) {
    return {
      ok: false,
      code: "unparseable_database",
      detail: dbParsed.detail,
      apiProjectRef: apiParsed.projectRef,
      databaseProjectRef: null,
    }
  }

  if (apiParsed.projectRef !== dbParsed.projectRef) {
    return {
      ok: false,
      code: "mixed_identity",
      detail:
        "API and database project refs disagree — ambiguous/mixed identity refuse.",
      apiProjectRef: apiParsed.projectRef,
      databaseProjectRef: dbParsed.projectRef,
    }
  }

  const ref = apiParsed.projectRef
  if (ref === PRODUCTION_SUPABASE_PROJECT_REF) {
    return {
      ok: false,
      code: "production_forbidden",
      detail: "Production project identity forbidden.",
      apiProjectRef: ref,
      databaseProjectRef: ref,
    }
  }
  if (ref !== APPROVED_PREVIEW_PROJECT_REF) {
    return {
      ok: false,
      code: "unknown_project",
      detail: "Project ref is not the approved Preview identity.",
      apiProjectRef: ref,
      databaseProjectRef: ref,
    }
  }

  return {
    ok: true,
    projectRef: APPROVED_PREVIEW_PROJECT_REF,
    apiProjectRef: ref,
    databaseProjectRef: ref,
    detail:
      "Strict Preview identity PASS — API and database independently match emmzoeeaznhpwevqprkn.",
  }
}

/**
 * Classify a single observed ref without substring fallback.
 */
export function classifyExactProjectRef(ref: string | null | undefined): {
  kind: "preview" | "production" | "unknown" | "missing"
  projectRef: string | null
} {
  const trimmed = ref?.trim() || null
  if (!trimmed) return { kind: "missing", projectRef: null }
  if (!isValidRefShape(trimmed)) return { kind: "unknown", projectRef: trimmed }
  if (trimmed === APPROVED_PREVIEW_PROJECT_REF) {
    return { kind: "preview", projectRef: trimmed }
  }
  if (trimmed === PRODUCTION_SUPABASE_PROJECT_REF) {
    return { kind: "production", projectRef: trimmed }
  }
  return { kind: "unknown", projectRef: trimmed }
}
