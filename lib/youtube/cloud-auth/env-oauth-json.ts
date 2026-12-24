/**
 * GitHub environment OAuth JSON inspection (EV-OPS-08J).
 * Reads YOUTUBE_OAUTH_CLIENT_JSON and YOUTUBE_TOKEN_JSON.
 * Returns presence booleans only. Never returns secret values.
 * Does not call Google or YouTube.
 */

export const YOUTUBE_OAUTH_CLIENT_JSON_ENV = "YOUTUBE_OAUTH_CLIENT_JSON"
export const YOUTUBE_TOKEN_JSON_ENV = "YOUTUBE_TOKEN_JSON"

export type EnvOAuthJsonInspection = {
  clientJsonPresent: boolean
  tokenJsonPresent: boolean
  clientJsonMalformed: boolean
  tokenJsonMalformed: boolean
  clientKind: "installed" | "web" | "unknown" | "absent"
  clientIdPresent: boolean
  clientSecretPresent: boolean
  redirectUriPresent: boolean
  refreshTokenPresent: boolean
  accessTokenPresent: boolean
  scopeHasUpload: boolean
  scopeHasReadonly: boolean
  accessTokenLooksExpired: boolean | null
}

function parseObject(raw: string | undefined): Record<string, unknown> | "absent" | "malformed" {
  if (raw == null || raw.trim() === "") return "absent"
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "malformed"
    return parsed as Record<string, unknown>
  } catch {
    return "malformed"
  }
}

function clientBlock(parsed: Record<string, unknown>): {
  kind: "installed" | "web" | "unknown"
  block: Record<string, unknown>
} {
  const installed = parsed.installed
  if (installed && typeof installed === "object" && !Array.isArray(installed)) {
    return { kind: "installed", block: installed as Record<string, unknown> }
  }
  const web = parsed.web
  if (web && typeof web === "object" && !Array.isArray(web)) {
    return { kind: "web", block: web as Record<string, unknown> }
  }
  return { kind: "unknown", block: parsed }
}

function presentString(value: unknown): boolean {
  return typeof value === "string" && value.trim() !== ""
}

/**
 * Inspect environment JSON without echoing values.
 * Caller must not log `env` or the returned object beyond the booleans.
 */
export function inspectEnvOAuthJson(
  env: NodeJS.ProcessEnv = process.env,
): EnvOAuthJsonInspection {
  const clientRaw = env[YOUTUBE_OAUTH_CLIENT_JSON_ENV]
  const tokenRaw = env[YOUTUBE_TOKEN_JSON_ENV]
  const clientParsed = parseObject(clientRaw)
  const tokenParsed = parseObject(tokenRaw)

  const empty: EnvOAuthJsonInspection = {
    clientJsonPresent: clientParsed !== "absent",
    tokenJsonPresent: tokenParsed !== "absent",
    clientJsonMalformed: clientParsed === "malformed",
    tokenJsonMalformed: tokenParsed === "malformed",
    clientKind: clientParsed === "absent" ? "absent" : "unknown",
    clientIdPresent: false,
    clientSecretPresent: false,
    redirectUriPresent: false,
    refreshTokenPresent: false,
    accessTokenPresent: false,
    scopeHasUpload: false,
    scopeHasReadonly: false,
    accessTokenLooksExpired: null,
  }

  if (clientParsed !== "absent" && clientParsed !== "malformed") {
    const { kind, block } = clientBlock(clientParsed)
    empty.clientKind = kind
    empty.clientIdPresent = presentString(block.client_id)
    empty.clientSecretPresent = presentString(block.client_secret)
    empty.redirectUriPresent = Array.isArray(block.redirect_uris) && block.redirect_uris.length > 0
  }

  if (tokenParsed !== "absent" && tokenParsed !== "malformed") {
    const scope = String(tokenParsed.scope || "")
    const expiry = typeof tokenParsed.expiry_date === "number" ? tokenParsed.expiry_date : null
    empty.refreshTokenPresent = presentString(tokenParsed.refresh_token)
    empty.accessTokenPresent = presentString(tokenParsed.access_token)
    empty.scopeHasUpload = scope.includes("youtube.upload")
    empty.scopeHasReadonly = scope.includes("youtube.readonly")
    empty.accessTokenLooksExpired = expiry === null ? null : expiry <= Date.now()
  }

  return empty
}

export function serialiseInspectionForLogs(inspection: EnvOAuthJsonInspection): string {
  return JSON.stringify(inspection)
}
