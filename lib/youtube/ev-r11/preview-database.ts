/**
 * Preview-only diagnostics for EV_R11_DATABASE_URL.
 *
 * `parseDatabaseTarget` remains the single authority and is unchanged for the
 * live executor. Diagnostics contain only fixed codes and allowlisted names.
 */

import { APPROVED_PREVIEW_PROJECT_REF as PREVIEW, PRODUCTION_SUPABASE_PROJECT_REF as PRODUCTION } from "../cloud-staging/preview-isolation"
import { parseDatabaseTarget, R11_DATABASE_ROLE as ROLE, type DatabaseTarget } from "./credentials"

const QUERY_NAMES = new Set([
  "sslmode", "ssl", "sslrootcert", "sslcert", "sslkey", "sslaccept", "uselibpqcompat", "pgbouncer", "supa",
  "connection_limit", "pool_timeout", "connect_timeout", "schema", "options", "application_name", "search_path",
])
export const R11_SAFE_SSLMODES = ["require", "verify-ca", "verify-full"] as const

export type DatabaseDiagnosis = {
  reasons: string[]
  hostClass: string
  roleClass: string
  projectClass: string
  portClass: string
  queryNames: string[]
  sslmode?: string
}

export type PreviewDatabaseResolution =
  | { ok: true; target: DatabaseTarget; acceptedSslmode: string | null }
  | { ok: false; code: string; diagnosis: DatabaseDiagnosis }

function decode(value: string): string | null {
  try {
    return decodeURIComponent(value)
  } catch {
    return null
  }
}

/** Describe every contract rule the value breaks without echoing any of it. */
export function diagnoseDatabaseTarget(raw: string | undefined): DatabaseDiagnosis {
  const d: DatabaseDiagnosis = { reasons: [], hostClass: "unknown", roleClass: "unknown", projectClass: "unknown", portClass: "unknown", queryNames: [] }
  if (!raw) return { ...d, reasons: ["database_missing"] }
  const add = (reason: string) => {
    if (!d.reasons.includes(reason)) d.reasons.push(reason)
  }
  let text = raw
  if (text !== text.trim()) add("surrounding_whitespace")
  text = text.trim()
  if (/^[A-Z_][A-Z0-9_]*=/.test(text) || /^export\s/.test(text)) {
    add("assignment_prefix")
    text = text.replace(/^export\s+/, "").replace(/^[A-Z_][A-Z0-9_]*=/, "")
  }
  if (/^psql\s/.test(text)) {
    add("command_prefix")
    text = text.replace(/^psql\s+/, "")
  }
  if (/^["'`]/.test(text) || /["'`]$/.test(text)) {
    add("surrounding_quotes")
    text = text.replace(/^["'`]+|["'`]+$/g, "")
  }
  if (/\s/.test(text)) add("internal_whitespace")
  if (/^host=|^user=/.test(text)) add("keyword_format")
  if (text.startsWith("jdbc:")) {
    add("scheme_rejected")
    text = text.slice(5)
  }
  if (text.toLowerCase().includes(PRODUCTION)) add("production_ref_present")
  if (/\[YOUR[-_]?PASSWORD\]|<password>|\[PASSWORD\]/i.test(text)) add("password_placeholder")
  const authority = /^[^:]+:\/\/([^/?#]*)/.exec(text)?.[1] ?? ""
  const userinfo = authority.slice(0, Math.max(0, authority.lastIndexOf("@")))
  if ((text.match(/@/g)?.length ?? 0) > 1) add("unencoded_at_sign")
  if (/[[\]<>{}|\s]/.test(userinfo)) add("unencoded_userinfo_characters")

  let url: URL
  try {
    url = new URL(text)
  } catch {
    add(/^[a-z]+:\/\//i.test(text) ? "url_unparseable" : "scheme_rejected")
    return d
  }
  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") add("scheme_rejected")

  const host = url.hostname
  d.hostClass = /^db\.[a-z0-9]+\.supabase\.co$/.test(host)
    ? "direct"
    : /^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(host)
      ? "pooler"
      : host.endsWith(".supabase.co") || host.endsWith(".supabase.com")
        ? "other_supabase"
        : host
          ? "other"
          : "absent"
  if (d.hostClass !== "direct" && d.hostClass !== "pooler") add("host_class_rejected")

  const user = decode(url.username)
  if (user === null) add("user_encoding_invalid")
  const [role, ...rest] = (user ?? "").split(".")
  const suffix = rest.join(".")
  d.roleClass = role === ROLE ? ROLE : role === "postgres" ? "postgres" : role ? "other_role" : "absent"
  if (role !== ROLE) add("role_rejected")
  if (d.hostClass === "pooler" && !suffix) add("pooler_user_missing_project_suffix")
  if (d.hostClass === "direct" && suffix) add("direct_user_has_suffix")

  const ref = d.hostClass === "direct" ? host.split(".")[1] : suffix
  d.projectClass = ref === PREVIEW ? "preview" : ref === PRODUCTION ? "production" : /^[a-z]{20}$/.test(ref) ? "other_project" : ref ? "malformed" : "absent"
  if (ref !== PREVIEW) add("project_binding_rejected")

  d.portClass = url.port === "5432" ? "session_5432" : url.port === "6543" ? "transaction_pooler_6543" : url.port ? "other" : "absent"
  if (url.port !== "5432") add("port_rejected")
  if (url.pathname !== "/postgres") add(url.pathname === "" || url.pathname === "/" ? "database_path_absent" : "database_path_rejected")
  if (url.hash) add("fragment_present")
  if (!url.password) add("password_empty")
  else if (decode(url.password) === null) add("password_encoding_invalid")

  if (url.search) {
    add("query_present")
    for (const [name, value] of url.searchParams) {
      const safe = QUERY_NAMES.has(name) ? name : "unlisted"
      if (d.queryNames.length < 12) d.queryNames.push(safe)
      if (name === "sslmode") d.sslmode = (R11_SAFE_SSLMODES as readonly string[]).includes(value) ? value : "other"
    }
    if ([...url.searchParams.keys()].filter((k) => k === "sslmode").length > 1) d.sslmode = "repeated"
  }
  return d
}

/**
 * Resolve the Preview executor target. The only tolerated deviation is one
 * exact trailing `?sslmode=require|verify-ca|verify-full`. It is removed before
 * the strict parser runs, so pg receives discrete fields and the caller still
 * applies the pinned CA with rejectUnauthorized.
 */
export function resolvePreviewDatabase(raw: string | undefined): PreviewDatabaseResolution {
  const reject = (code: string): PreviewDatabaseResolution => ({ ok: false, code, diagnosis: diagnoseDatabaseTarget(raw) })
  if (!raw) return reject("database_missing")
  if (/\s/.test(raw) || /^["'`]|["'`]$/.test(raw)) return reject("database_binding_rejected")
  if (raw.toLowerCase().includes(PRODUCTION)) return reject("database_binding_rejected")
  const match = /^([^?#]+)\?sslmode=(require|verify-ca|verify-full)$/.exec(raw)
  try {
    const t = parseDatabaseTarget(match ? match[1] : raw, "preview")
    return {
      ok: true,
      acceptedSslmode: match ? match[2] : null,
      target: { host: t.host, port: 5432, database: t.database, user: t.user, password: t.password },
    }
  } catch (error) {
    return reject(error instanceof Error && error.message === "database_malformed" ? "database_malformed" : "database_binding_rejected")
  }
}

const CONNECTION_CODES: Record<string, string> = {
  "28P01": "database_auth_rejected",
  "28000": "database_auth_rejected",
  ETIMEDOUT: "database_timeout",
  ENOTFOUND: "database_dns",
  ENETUNREACH: "database_unreachable",
  EHOSTUNREACH: "database_unreachable",
  ECONNREFUSED: "database_unreachable",
  ECONNRESET: "database_interrupted",
  "57014": "database_statement_timeout",
  "53300": "database_connection_limit",
  SELF_SIGNED_CERT_IN_CHAIN: "database_tls_rejected",
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: "database_tls_rejected",
  UNABLE_TO_GET_ISSUER_CERT_LOCALLY: "database_tls_rejected",
  DEPTH_ZERO_SELF_SIGNED_CERT: "database_tls_rejected",
  CERT_HAS_EXPIRED: "database_tls_rejected",
  ERR_TLS_CERT_ALTNAME_INVALID: "database_tls_rejected",
}

export function safeCode(error: unknown, fallback: string): string {
  return error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : fallback
}

/** Map driver errors to fixed codes. Driver messages can contain user names. */
export function databaseErrorCode(error: unknown): string {
  const e = error as { code?: unknown; message?: unknown }
  const code = typeof e?.code === "string" ? e.code : ""
  if (CONNECTION_CODES[code]) return CONNECTION_CODES[code]
  const message = typeof e?.message === "string" ? e.message : ""
  if (/tenant or user not found/i.test(message)) return "database_pooler_tenant_rejected"
  if (/circuit breaker|too many authentication/i.test(message)) return "database_pooler_circuit_open"
  if (/password authentication failed|SASL/i.test(message)) return "database_auth_rejected"
  if (/timeout/i.test(message)) return "database_timeout"
  if (/^[0-9A-Z]{5}$/.test(code)) return `database_sqlstate_${code.toLowerCase()}`
  return safeCode(error, "database_error")
}
