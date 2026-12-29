/**
 * Isolated Preview YouTube verification with read-only scope.
 * It has no upload, modification, deletion or publication operation.
 */

import { parseOAuthCredential, type OAuthCredential } from "./credentials"

export const R11_READONLY_SCOPE = "https://www.googleapis.com/auth/youtube.readonly"
export const R11_DESTINATION_CHANNEL_ID = "UCmbd1bGgHpnV7RNXd6qG5hg"
export const R11_DESTINATION_CHANNEL_TITLE = "The Automation Architect"
export const R11_DESTINATION_CUSTOM_URL = "@automationarchitectlab"
export const R11_PREVIEW_GOOGLE_PROJECT = "ev-r11-youtube-preview"
export const R11_TOKEN_URL = "https://oauth2.googleapis.com/token"
export const R11_CHANNELS_URL = "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true"
/** Public client identifier pinned by cloud-executor/scheduled-provider.ts. */
export const R11_LIVE_OAUTH_CLIENT_ID = "357062661911-34258jpipbtmojhumj7cnvhhqq5p1bm0.apps.googleusercontent.com"

export type Diagnostic = Record<string, string | number | boolean | string[]>

export class ReadonlyYouTubeError extends Error {
  constructor(readonly code: string, readonly observed: Diagnostic = {}) {
    super(code)
    this.name = "ReadonlyYouTubeError"
  }
}

const AUTH = "https://www.googleapis.com/auth/"
const KNOWN_SCOPES = new Map<string, string>([
  ...["youtube", "youtube.readonly", "youtube.upload", "youtube.force-ssl", "youtube.channel-memberships.creator", "youtubepartner", "youtubepartner-channel-audit", "yt-analytics.readonly", "yt-analytics-monetary.readonly", "userinfo.email", "userinfo.profile"].map((s) => [AUTH + s, s] as [string, string]),
  ["openid", "openid"],
  ["email", "email"],
  ["profile", "profile"],
])
const OAUTH_ERRORS = new Set(["invalid_grant", "invalid_client", "invalid_request", "invalid_scope", "unauthorized_client", "unsupported_grant_type", "access_denied", "deleted_client", "disabled_client", "admin_policy_enforced", "org_internal"])
const API_REASONS = new Set(["accessNotConfigured", "forbidden", "insufficientPermissions", "authError", "quotaExceeded", "dailyLimitExceeded", "youtubeSignupRequired", "channelClosed", "channelSuspended", "authenticatedUserAccountSuspended", "ipRefererBlocked"])

/** Permit exactly the token exchange and the own-channel read. */
export function readonlyYouTubeRequest(request: typeof fetch): typeof fetch {
  return async (input, init) => {
    const allowed = (input === R11_TOKEN_URL && init?.method === "POST") || (input === R11_CHANNELS_URL && init?.method === "GET" && init.body === undefined)
    if (!allowed || init?.redirect !== "error") throw new Error("network_policy")
    return request(input, init)
  }
}

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v)
const filled = (v: unknown) => typeof v === "string" && v.length > 0

function parse(raw: string | undefined): unknown {
  try {
    return JSON.parse(raw ?? "")
  } catch {
    return undefined
  }
}

/** Fixed booleans describing why OAuth JSON could not be used. */
export function describeOAuthShape(clientJson: string | undefined, tokenJson: string | undefined): Diagnostic {
  const client = parse(clientJson)
  const token = parse(tokenJson)
  const c = isObj(client) ? client : {}
  const t = isObj(token) ? token : {}
  const inner = isObj(c.installed) ? c.installed : isObj(c.web) ? c.web : c
  return {
    client_present: Boolean(clientJson),
    client_is_json_object: isObj(client),
    client_has_installed: isObj(c.installed),
    client_has_web: isObj(c.web),
    client_is_flat: filled(c.client_id),
    client_has_client_id: filled(inner.client_id),
    client_has_client_secret: filled(inner.client_secret),
    client_has_project_id: filled(inner.project_id),
    token_present: Boolean(tokenJson),
    token_is_json_object: isObj(token),
    token_has_refresh_token: filled(t.refresh_token),
    token_has_installed: isObj(t.installed),
  }
}

/** Parse the Preview OAuth pair and refuse the live publication client. */
export function loadPreviewOAuth(clientJson: string | undefined, tokenJson: string | undefined): OAuthCredential {
  if (!clientJson || !tokenJson) throw new ReadonlyYouTubeError("oauth_credential_missing", describeOAuthShape(clientJson, tokenJson))
  let credential: OAuthCredential
  try {
    credential = parseOAuthCredential(clientJson, tokenJson)
  } catch {
    throw new ReadonlyYouTubeError("oauth_credential_invalid", describeOAuthShape(clientJson, tokenJson))
  }
  const installed = (parse(clientJson) as { installed: Obj }).installed
  const token = parse(tokenJson) as Obj
  assertSeparateClient(credential.client_id)
  if (installed.project_id !== R11_PREVIEW_GOOGLE_PROJECT) {
    throw new ReadonlyYouTubeError("oauth_project_rejected", { project_id_present: filled(installed.project_id) })
  }
  if (token.client_id !== undefined && token.client_id !== credential.client_id) throw new ReadonlyYouTubeError("oauth_token_client_mismatch")
  return credential
}

function assertSeparateClient(clientId: string) {
  if (clientId === R11_LIVE_OAUTH_CLIENT_ID || clientId.split("-")[0] === R11_LIVE_OAUTH_CLIENT_ID.split("-")[0]) {
    throw new ReadonlyYouTubeError("oauth_live_client_rejected")
  }
}

export function assertExactReadonlyScope(raw: unknown): void {
  const granted = (typeof raw === "string" ? raw : "").split(/\s+/).filter(Boolean)
  if (granted.length === 1 && granted[0] === R11_READONLY_SCOPE) return
  throw new ReadonlyYouTubeError("oauth_scope_rejected", {
    scope_count: granted.length,
    observed_scopes: [...new Set(granted.map((s) => KNOWN_SCOPES.get(s) ?? "unlisted"))].sort(),
  })
}

export type ReadonlyYouTubeResult = {
  scope: typeof R11_READONLY_SCOPE
  channelId: string
  refreshTokenExpiresInSeconds: number | null
  retries: number
}

async function json(response: Response): Promise<Obj> {
  const body: unknown = await response.json().catch(() => null)
  return isObj(body) ? body : {}
}

export async function verifyReadonlyYouTube(
  transport: typeof fetch,
  credential: OAuthCredential,
  options: { sleep?: (ms: number) => Promise<void>; timeoutMs?: number } = {},
): Promise<ReadonlyYouTubeResult> {
  assertSeparateClient(credential.client_id)
  const request = readonlyYouTubeRequest(transport)
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)))
  let retries = 0
  const call = async (url: string, init: RequestInit): Promise<Response> => {
    for (let attempt = 1; ; attempt++) {
      let response: Response | undefined
      try {
        response = await request(url, { ...init, redirect: "error", signal: AbortSignal.timeout(options.timeoutMs ?? 20_000) })
      } catch (error) {
        if (error instanceof Error && error.message === "network_policy") throw error
      }
      if (response && response.status !== 429 && response.status < 500) return response
      await response?.body?.cancel().catch(() => undefined)
      if (attempt >= 3) throw new ReadonlyYouTubeError("youtube_retry_exhausted", response ? { status: response.status } : { network: true })
      retries++
      await sleep(500 * 2 ** (attempt - 1))
    }
  }

  const tokenResponse = await call(R11_TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ client_id: credential.client_id, client_secret: credential.client_secret, refresh_token: credential.refresh_token, grant_type: "refresh_token" }),
  })
  const token = await json(tokenResponse)
  if (!tokenResponse.ok) {
    const code = typeof token.error === "string" && OAUTH_ERRORS.has(token.error) ? token.error : "unlisted"
    throw new ReadonlyYouTubeError("oauth_refresh_rejected", { status: tokenResponse.status, oauth_error: code })
  }
  if (token.token_type !== "Bearer" || typeof token.access_token !== "string" || !token.access_token) throw new ReadonlyYouTubeError("oauth_token_response_invalid")
  assertExactReadonlyScope(token.scope)

  const channelResponse = await call(R11_CHANNELS_URL, { method: "GET", headers: { Authorization: `Bearer ${token.access_token}` } })
  const info = await json(channelResponse)
  if (!channelResponse.ok) {
    const error = isObj(info.error) ? info.error : {}
    const first = Array.isArray(error.errors) && isObj(error.errors[0]) ? error.errors[0].reason : undefined
    throw new ReadonlyYouTubeError("youtube_identity_rejected", { status: channelResponse.status, reason: typeof first === "string" && API_REASONS.has(first) ? first : "unlisted" })
  }
  const items = Array.isArray(info.items) ? info.items.filter(isObj) : []
  if (info.nextPageToken || items.length !== 1) throw new ReadonlyYouTubeError("youtube_identity_rejected", { channel_count: items.length })
  const channel = items[0]
  const snippet = isObj(channel.snippet) ? channel.snippet : {}
  const idMatches = channel.id === R11_DESTINATION_CHANNEL_ID
  const titleMatches = typeof snippet.title === "string" && snippet.title.trim().replace(/\s+/g, " ") === R11_DESTINATION_CHANNEL_TITLE
  const handleMatches = typeof snippet.customUrl === "string" && snippet.customUrl.toLowerCase() === R11_DESTINATION_CUSTOM_URL
  if (!idMatches || !titleMatches || !handleMatches) {
    throw new ReadonlyYouTubeError("youtube_channel_rejected", {
      observed_channel_id: typeof channel.id === "string" && /^UC[\w-]{22}$/.test(channel.id) ? channel.id : "unrecognised",
      title_matches: titleMatches,
      handle_matches: handleMatches,
    })
  }
  const expires = token.refresh_token_expires_in
  return {
    scope: R11_READONLY_SCOPE,
    channelId: R11_DESTINATION_CHANNEL_ID,
    refreshTokenExpiresInSeconds: typeof expires === "number" && Number.isSafeInteger(expires) && expires >= 0 ? expires : null,
    retries,
  }
}
