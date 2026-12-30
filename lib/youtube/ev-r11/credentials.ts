/**
 * EV-R11 credential architecture and environment binding.
 * Staging writes and executor reads use separate bucket-scoped R2 Account API
 * Tokens. Nothing here creates, rotates, logs or returns a secret value.
 */

import { APPROVED_PREVIEW_PROJECT_REF, PRODUCTION_SUPABASE_PROJECT_REF } from "../cloud-staging/preview-isolation"
import { R11_PREVIEW_BUCKET, R11_PRODUCTION_BUCKET, R11_R2_ENDPOINT } from "./evidence"

export type R11Environment = "preview" | "production"
export type R2Role = "executor-read" | "staging-write"

export const R11_BINDINGS = Object.freeze({
  production: Object.freeze({
    bucket: R11_PRODUCTION_BUCKET,
    endpoint: R11_R2_ENDPOINT,
    databaseProjectRef: PRODUCTION_SUPABASE_PROJECT_REF,
    githubEnvironment: "ev-r11-youtube-production",
  }),
  preview: Object.freeze({
    bucket: R11_PREVIEW_BUCKET,
    endpoint: R11_R2_ENDPOINT,
    databaseProjectRef: APPROVED_PREVIEW_PROJECT_REF,
    githubEnvironment: "ev-r11-youtube-preview",
  }),
})

export const R11_SECRET_NAMES = Object.freeze({
  readAccessKeyId: "EV_R11_R2_READ_ACCESS_KEY_ID",
  readSecretAccessKey: "EV_R11_R2_READ_SECRET_ACCESS_KEY",
  readExpiresAt: "EV_R11_R2_READ_EXPIRES_AT",
  databaseUrl: "EV_R11_DATABASE_URL",
  oauthClient: "YOUTUBE_OAUTH_CLIENT_JSON",
  oauthToken: "YOUTUBE_TOKEN_JSON",
  stagingAccessKeyId: "EV_R11_R2_STAGING_ACCESS_KEY_ID",
  stagingSecretAccessKey: "EV_R11_R2_STAGING_SECRET_ACCESS_KEY",
  stagingExpiresAt: "EV_R11_R2_STAGING_EXPIRES_AT",
})

export const R11_CREDENTIAL_ARCHITECTURE = Object.freeze([
  Object.freeze({
    role: "executor-read" as R2Role,
    tokenType: "R2 Account API Token",
    permission: "Object Read only",
    scope: "single bucket",
    operations: ["HEAD", "GET"],
    store: "GitHub Actions environment secrets",
  }),
  Object.freeze({
    role: "staging-write" as R2Role,
    tokenType: "R2 Account API Token",
    permission: "Object Read & Write",
    scope: "single bucket",
    operations: ["HEAD", "GET", "PUT (If-None-Match: *)"],
    store: "separate staging secret store (Preview: GitHub environment ev-r11-youtube-staging), never the executor environment",
  }),
])

export type R2Credential = {
  role: R2Role
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  /** ISO-8601 expiry recorded when the token was issued. */
  expiresAt: string
  sessionToken?: string
}

export type CredentialFailureCode =
  | "credential_missing"
  | "credential_malformed"
  | "credential_expired"
  | "credential_role_mismatch"
  | "credential_scope_mismatch"

export function checkR2Credential(
  credential: R2Credential | null | undefined,
  expected: { role: R2Role; bucket: string },
  now: number,
): CredentialFailureCode | null {
  if (!credential || !credential.accessKeyId || !credential.secretAccessKey) return "credential_missing"
  if (!/^[A-Za-z0-9]{16,128}$/.test(credential.accessKeyId) || !/^[\x21-\x7e]{16,256}$/.test(credential.secretAccessKey)) {
    return "credential_malformed"
  }
  if (credential.role !== expected.role) return "credential_role_mismatch"
  if (credential.bucket !== expected.bucket) return "credential_scope_mismatch"
  const expiry = Date.parse(credential.expiresAt)
  if (!Number.isFinite(expiry)) return "credential_malformed"
  if (expiry <= now) return "credential_expired"
  return null
}

/**
 * Preview remediation only: drop whitespace around a pasted value when what
 * remains has the exact Cloudflare R2 shape. Anything else is returned unchanged.
 */
export function trimPastedR2Value(value: string, kind: "id" | "secret"): string {
  const trimmed = value.trim()
  return (kind === "id" ? /^[a-f0-9]{32}$/ : /^[a-f0-9]{64}$/).test(trimmed) ? trimmed : value
}

export function assertSeparateCredentials(read: R2Credential, write: R2Credential): void {
  if (read.accessKeyId === write.accessKeyId || read.secretAccessKey === write.secretAccessKey) {
    throw new Error("credential_reuse")
  }
}

export function resolveBinding(environment: string) {
  if (environment !== "preview" && environment !== "production") throw new Error("environment_unknown")
  return R11_BINDINGS[environment]
}

export type DatabaseTarget = { host: string; port: 5432; database: string; user: string; password: string }

export const R11_DATABASE_ROLE = "ev_r11_executor"
/** The session pooler approved for the Preview project in src/lib/preview-postgres.ts. */
export const R11_PREVIEW_DATABASE_HOST = "aws-0-ap-southeast-2.pooler.supabase.com"

function decodePart(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    throw new Error("database_binding_rejected")
  }
}

/** Accept only the dedicated executor role on the bound project's session endpoint. */
export function parseDatabaseTarget(raw: string | undefined, environment: R11Environment): DatabaseTarget {
  const binding = resolveBinding(environment)
  if (!raw) throw new Error("database_missing")
  if (/[\s\u0000-\u001f]/.test(raw)) throw new Error("database_binding_rejected")
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error("database_malformed")
  }
  const ref = binding.databaseProjectRef
  const other = environment === "production" ? APPROVED_PREVIEW_PROJECT_REF : PRODUCTION_SUPABASE_PROJECT_REF
  const user = decodePart(url.username)
  const host = url.hostname
  const direct = host === `db.${ref}.supabase.co` && user === R11_DATABASE_ROLE
  const pooled = /^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(host) && user === `${R11_DATABASE_ROLE}.${ref}`
  if (
    (url.protocol !== "postgresql:" && url.protocol !== "postgres:") ||
    host.includes(other) ||
    user.includes(other) ||
    !(direct || pooled) ||
    url.port !== "5432" ||
    url.pathname !== "/postgres" ||
    /[?#]/.test(raw) ||
    !url.password
  ) {
    throw new Error("database_binding_rejected")
  }
  return { host, port: 5432, database: "postgres", user, password: decodePart(url.password) }
}

const SAFE_SSLMODE = /^([^?#]+)\?sslmode=(require|verify-ca|verify-full)$/

/**
 * The one contract every EV-R11 executor path applies to EV_R11_DATABASE_URL.
 * Production accepts only the strict form. For Preview, a single exact trailing
 * `?sslmode=require|verify-ca|verify-full` is dropped before the strict parser
 * and the host is pinned to the approved session pooler. Callers receive
 * discrete fields and must connect with the pinned CA and rejectUnauthorized.
 */
export function resolveExecutorDatabase(raw: string | undefined, environment: R11Environment): { target: DatabaseTarget; droppedSslmode: string | null } {
  const match = environment === "preview" ? SAFE_SSLMODE.exec(raw ?? "") : null
  const target = parseDatabaseTarget(match ? match[1] : raw, environment)
  if (environment === "preview" && target.host !== R11_PREVIEW_DATABASE_HOST) throw new Error("database_binding_rejected")
  return { target, droppedSslmode: match ? match[2] : null }
}

/** The same transport contract for the operator URL used to queue packages. */
export function resolveOperatorDatabase(given: string | undefined, environment: R11Environment): DatabaseTarget {
  const ref = resolveBinding(environment).databaseProjectRef
  if (!given) throw new Error("database_missing")
  const raw = (environment === "preview" ? SAFE_SSLMODE.exec(given)?.[1] : undefined) ?? given
  if (/[?#\s\u0000-\u001f]/.test(raw)) throw new Error("database_binding_rejected")
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error("database_malformed")
  }
  const user = decodePart(url.username)
  const host = url.hostname
  const pooled = /^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(host) && user.endsWith(`.${ref}`)
  const bound = environment === "preview" ? pooled && host === R11_PREVIEW_DATABASE_HOST : pooled || host === `db.${ref}.supabase.co`
  if (!bound || !user || (url.protocol !== "postgresql:" && url.protocol !== "postgres:") || url.port !== "5432" || url.pathname !== "/postgres" || !url.password) {
    throw new Error("database_binding_rejected")
  }
  return { host, port: 5432, database: "postgres", user, password: decodePart(url.password) }
}

export type OAuthCredential = { client_id: string; client_secret: string; refresh_token: string }

export function parseOAuthCredential(clientJson: string | undefined, tokenJson: string | undefined): OAuthCredential {
  try {
    const client = JSON.parse(clientJson ?? "").installed
    const token = JSON.parse(tokenJson ?? "")
    const value = { client_id: client.client_id, client_secret: client.client_secret, refresh_token: token.refresh_token }
    if (Object.values(value).some((v) => typeof v !== "string" || !v)) throw new Error()
    return value
  } catch {
    throw new Error("oauth_credential_invalid")
  }
}

/** Load executor secrets from the process environment supplied by GitHub Actions. */
export function loadExecutorSecrets(env: Record<string, string | undefined>, environment: R11Environment) {
  const binding = resolveBinding(environment)
  const n = R11_SECRET_NAMES
  if (env[n.stagingAccessKeyId] || env[n.stagingSecretAccessKey]) throw new Error("staging_credential_in_executor")
  const r2: R2Credential = {
    role: "executor-read",
    bucket: binding.bucket,
    accessKeyId: env[n.readAccessKeyId] ?? "",
    secretAccessKey: env[n.readSecretAccessKey] ?? "",
    expiresAt: env[n.readExpiresAt] ?? "",
  }
  return {
    binding,
    r2,
    database: resolveExecutorDatabase(env[n.databaseUrl], environment).target,
    oauth: parseOAuthCredential(env[n.oauthClient], env[n.oauthToken]),
  }
}
