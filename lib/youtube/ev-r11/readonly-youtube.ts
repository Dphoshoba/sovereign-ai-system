/**
 * Isolated Preview YouTube verification. Read-only scope only.
 * This adapter never uploads, modifies, deletes or publishes.
 */

import type { OAuthCredential } from "./credentials"

export const R11_READONLY_SCOPE = "https://www.googleapis.com/auth/youtube.readonly"
export const R11_DESTINATION_CHANNEL_ID = "UCmbd1bGgHpnV7RNXd6qG5hg"
export const R11_DESTINATION_CHANNEL_TITLE = "The Automation Architect"
export const R11_DESTINATION_CUSTOM_URL = "@automationarchitectlab"

const FORBIDDEN_SCOPES = [
  "https://www.googleapis.com/auth/youtube",
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube.force-ssl",
  "https://www.googleapis.com/auth/youtubepartner",
]

export type ReadonlyYouTubeResult = {
  classification: "VERIFIED"
  scope: typeof R11_READONLY_SCOPE
  channelId: string
  title: string
  customUrl: string
}

function grantedScopes(raw: unknown): string[] {
  return String(raw ?? "")
    .split(/\s+/)
    .map((scope) => scope.trim())
    .filter(Boolean)
}

export function assertExactReadonlyScope(raw: unknown): void {
  const granted = grantedScopes(raw)
  if (granted.length !== 1 || granted[0] !== R11_READONLY_SCOPE) throw new Error("oauth_scope_rejected")
  if (granted.some((scope) => FORBIDDEN_SCOPES.includes(scope))) throw new Error("oauth_scope_rejected")
}

export async function verifyReadonlyYouTube(
  request: typeof fetch,
  credential: OAuthCredential,
): Promise<ReadonlyYouTubeResult> {
  const tokenResponse = await request("https://oauth2.googleapis.com/token", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
    body: new URLSearchParams({
      client_id: credential.client_id,
      client_secret: credential.client_secret,
      refresh_token: credential.refresh_token,
      grant_type: "refresh_token",
    }),
  })
  if (!tokenResponse.ok) throw new Error("oauth_refresh_rejected")
  const token = (await tokenResponse.json()) as { token_type?: string; access_token?: string; scope?: string }
  if (token.token_type !== "Bearer" || !token.access_token) throw new Error("oauth_refresh_rejected")
  assertExactReadonlyScope(token.scope)
  const channelResponse = await request("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
    method: "GET",
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
    headers: { Authorization: `Bearer ${token.access_token}` },
  })
  if (!channelResponse.ok) throw new Error("youtube_identity_rejected")
  const info = (await channelResponse.json()) as {
    nextPageToken?: string
    items?: { id?: string; snippet?: { title?: string; customUrl?: string } }[]
  }
  if (info.nextPageToken || info.items?.length !== 1) throw new Error("youtube_identity_rejected")
  const channel = info.items[0]
  const title = channel.snippet?.title?.trim().replace(/\s+/g, " ") ?? ""
  const customUrl = channel.snippet?.customUrl?.toLowerCase() ?? ""
  if (
    channel.id !== R11_DESTINATION_CHANNEL_ID ||
    title !== R11_DESTINATION_CHANNEL_TITLE ||
    customUrl !== R11_DESTINATION_CUSTOM_URL
  ) {
    throw new Error("youtube_channel_rejected")
  }
  return {
    classification: "VERIFIED",
    scope: R11_READONLY_SCOPE,
    channelId: channel.id,
    title,
    customUrl,
  }
}

/** Simulated upload boundary. A live upload URL is never constructed. */
export function refuseLiveUpload(kind: "long" | "shorts"): { kind: "long" | "shorts"; classification: "SIMULATED"; code: "upload_simulated" } {
  return { kind, classification: "SIMULATED", code: "upload_simulated" }
}
