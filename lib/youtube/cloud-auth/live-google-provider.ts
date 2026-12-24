/**
 * Live read-only Google provider for a later Director GO (EV-OPS-08J).
 *
 * Performs token refresh and channels.list mine=true only.
 * Does not upload, publish, or request additional scopes.
 * Does not return raw provider payloads or secret values.
 * Callers must refuse to construct this provider unless
 * EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE=1 after a later Director GO.
 */

import { google } from "googleapis"
import {
  YOUTUBE_OAUTH_CLIENT_JSON_ENV,
  YOUTUBE_TOKEN_JSON_ENV,
} from "./env-oauth-json"
import type { AuthVerificationProvider } from "./auth-verification"

function parseRecord(raw: string | undefined): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw || "")
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("oauth_json_unusable")
  }
  return parsed as Record<string, unknown>
}

function classifyProviderError(error: unknown): "invalid_grant" | "insufficient_permission" | "provider_error" {
  const text = error instanceof Error ? error.message : ""
  if (/invalid_grant/i.test(text)) return "invalid_grant"
  const status =
    typeof error === "object" && error && "code" in error
      ? Number((error as { code?: unknown }).code)
      : typeof error === "object" && error && "status" in error
        ? Number((error as { status?: unknown }).status)
        : NaN
  if (status === 401 || status === 403) return "insufficient_permission"
  if (/insufficient|forbidden|unauthorized/i.test(text)) return "insufficient_permission"
  return "provider_error"
}

export function createLiveGoogleAuthProvider(
  env: NodeJS.ProcessEnv = process.env,
): AuthVerificationProvider {
  const credentials = parseRecord(env[YOUTUBE_OAUTH_CLIENT_JSON_ENV])
  const tokens = parseRecord(env[YOUTUBE_TOKEN_JSON_ENV])
  const installed = credentials.installed
  const web = credentials.web
  const block =
    installed && typeof installed === "object" && !Array.isArray(installed)
      ? (installed as Record<string, unknown>)
      : web && typeof web === "object" && !Array.isArray(web)
        ? (web as Record<string, unknown>)
        : credentials
  const redirectUris = Array.isArray(block.redirect_uris) ? block.redirect_uris : []
  const oauth2Client = new google.auth.OAuth2(
    String(block.client_id || ""),
    String(block.client_secret || ""),
    String(redirectUris[0] || ""),
  )
  oauth2Client.setCredentials({
    refresh_token: typeof tokens.refresh_token === "string" ? tokens.refresh_token : undefined,
    access_token: typeof tokens.access_token === "string" ? tokens.access_token : undefined,
    expiry_date: typeof tokens.expiry_date === "number" ? tokens.expiry_date : undefined,
    scope: typeof tokens.scope === "string" ? tokens.scope : undefined,
  })

  return {
    async refreshAccessToken() {
      try {
        const refreshed = await oauth2Client.refreshAccessToken()
        const scope =
          typeof refreshed.credentials.scope === "string" && refreshed.credentials.scope.trim() !== ""
            ? refreshed.credentials.scope
            : typeof tokens.scope === "string"
              ? tokens.scope
              : ""
        return { ok: true as const, scope }
      } catch (error) {
        return { ok: false as const, code: classifyProviderError(error) }
      }
    },
    async readOwnChannel() {
      try {
        const youtube = google.youtube({ version: "v3", auth: oauth2Client })
        const response = await youtube.channels.list({
          part: ["snippet"],
          mine: true,
          maxResults: 1,
        })
        const item = response.data.items?.[0]
        const title = item?.snippet?.title
        const id = item?.id
        if (!title || !id) return { ok: false as const, code: "provider_error" as const }
        return {
          ok: true as const,
          channel: {
            title,
            id,
            customUrl: item?.snippet?.customUrl ?? null,
          },
        }
      } catch (error) {
        const code = classifyProviderError(error)
        return {
          ok: false as const,
          code: code === "invalid_grant" ? "provider_error" : code,
        }
      }
    },
  }
}
