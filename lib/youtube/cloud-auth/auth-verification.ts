/**
 * Read-only YouTube authentication verification (EV-OPS-08J).
 *
 * Offline inspection is always available. Live Google/YouTube calls stay
 * refused unless a later Director GO sets EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE=1
 * and supplies a provider. Default remains refused.
 * Results never include tokens, client secrets, or raw provider payloads.
 */

import { inspectEnvOAuthJson, type EnvOAuthJsonInspection } from "./env-oauth-json"

export const AUTH_VERIFY_LIVE_ENV = "EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE"

export const DIRECTOR_NAMED_CHANNEL = "Echoes & Visions"
export const HISTORICAL_CHANNEL_TITLE = "The Automation Architect"
export const HISTORICAL_CHANNEL_ID = "UCmbd1bGgHpnV7RNXd6qG5hg"
export const HISTORICAL_CHANNEL_CUSTOM_URL = "@automationarchitectlab"

export type AuthFailureClass =
  | "ok_offline"
  | "client_json_absent"
  | "token_json_absent"
  | "client_json_malformed"
  | "token_json_malformed"
  | "client_fields_missing"
  | "refresh_token_missing"
  | "upload_scope_missing"
  | "readonly_scope_missing"
  | "invalid_grant"
  | "insufficient_permission"
  | "live_verification_not_authorised"
  | "provider_error_suppressed"
  | "channel_identity_recorded_unconfirmed"

export type PublicChannelObservation = {
  title: string
  id: string
  customUrl: string | null
}

export type AuthVerificationProvider = {
  refreshAccessToken: () => Promise<
    | { ok: true; scope: string }
    | { ok: false; code: "invalid_grant" | "insufficient_permission" | "provider_error" }
  >
  readOwnChannel: () => Promise<
    | { ok: true; channel: PublicChannelObservation }
    | { ok: false; code: "insufficient_permission" | "provider_error" }
  >
}

export type AuthVerificationResult = {
  liveCalled: boolean
  liveCredentialValidity: "UNVERIFIED" | "PASS" | "FAIL"
  channelLiveConfirmed: false
  directorNamedChannel: typeof DIRECTOR_NAMED_CHANNEL
  historicalChannel: {
    title: typeof HISTORICAL_CHANNEL_TITLE
    id: typeof HISTORICAL_CHANNEL_ID
    customUrl: typeof HISTORICAL_CHANNEL_CUSTOM_URL
  }
  inspection: EnvOAuthJsonInspection
  classes: AuthFailureClass[]
  observedChannel: PublicChannelObservation | null
  matchesDirectorNamedTitle: boolean | null
  matchesHistoricalRecord: boolean | null
}

export function isAuthVerifyLiveAuthorised(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env[AUTH_VERIFY_LIVE_ENV] === "1"
}

function offlineClasses(inspection: EnvOAuthJsonInspection): AuthFailureClass[] {
  const classes: AuthFailureClass[] = []
  if (!inspection.clientJsonPresent) classes.push("client_json_absent")
  if (!inspection.tokenJsonPresent) classes.push("token_json_absent")
  if (inspection.clientJsonMalformed) classes.push("client_json_malformed")
  if (inspection.tokenJsonMalformed) classes.push("token_json_malformed")
  if (
    inspection.clientJsonPresent &&
    !inspection.clientJsonMalformed &&
    (!inspection.clientIdPresent || !inspection.clientSecretPresent || !inspection.redirectUriPresent)
  ) {
    classes.push("client_fields_missing")
  }
  if (inspection.tokenJsonPresent && !inspection.tokenJsonMalformed && !inspection.refreshTokenPresent) {
    classes.push("refresh_token_missing")
  }
  if (inspection.tokenJsonPresent && !inspection.tokenJsonMalformed && !inspection.scopeHasUpload) {
    classes.push("upload_scope_missing")
  }
  if (inspection.tokenJsonPresent && !inspection.tokenJsonMalformed && !inspection.scopeHasReadonly) {
    classes.push("readonly_scope_missing")
  }
  if (classes.length === 0) classes.push("ok_offline")
  return classes
}

function publicChannel(channel: PublicChannelObservation): PublicChannelObservation {
  return {
    title: channel.title.replace(/\s+/g, " ").trim(),
    id: channel.id,
    customUrl: channel.customUrl,
  }
}

export async function runYoutubeAuthVerification(input: {
  env?: NodeJS.ProcessEnv
  requestLive?: boolean
  provider?: AuthVerificationProvider
}): Promise<AuthVerificationResult> {
  const env = input.env ?? process.env
  const inspection = inspectEnvOAuthJson(env)
  const classes = offlineClasses(inspection)
  const base: AuthVerificationResult = {
    liveCalled: false,
    liveCredentialValidity: "UNVERIFIED",
    channelLiveConfirmed: false,
    directorNamedChannel: DIRECTOR_NAMED_CHANNEL,
    historicalChannel: {
      title: HISTORICAL_CHANNEL_TITLE,
      id: HISTORICAL_CHANNEL_ID,
      customUrl: HISTORICAL_CHANNEL_CUSTOM_URL,
    },
    inspection,
    classes,
    observedChannel: null,
    matchesDirectorNamedTitle: null,
    matchesHistoricalRecord: null,
  }

  if (input.requestLive !== true) return base

  if (!isAuthVerifyLiveAuthorised(env) || !input.provider) {
    return {
      ...base,
      classes: [...classes.filter((item) => item !== "ok_offline"), "live_verification_not_authorised"],
    }
  }

  if (classes.some((item) => item !== "ok_offline")) {
    return { ...base, liveCredentialValidity: "FAIL" }
  }

  const refreshed = await input.provider.refreshAccessToken()
  if (!refreshed.ok) {
    const failure: AuthFailureClass =
      refreshed.code === "invalid_grant"
        ? "invalid_grant"
        : refreshed.code === "insufficient_permission"
          ? "insufficient_permission"
          : "provider_error_suppressed"
    return {
      ...base,
      liveCalled: true,
      liveCredentialValidity: "FAIL",
      classes: [failure],
    }
  }

  const refreshedScope = refreshed.scope
  if (!refreshedScope.includes("youtube.upload")) {
    return {
      ...base,
      liveCalled: true,
      liveCredentialValidity: "FAIL",
      classes: ["upload_scope_missing"],
    }
  }
  if (!refreshedScope.includes("youtube.readonly")) {
    return {
      ...base,
      liveCalled: true,
      liveCredentialValidity: "FAIL",
      classes: ["readonly_scope_missing"],
    }
  }

  const channelResult = await input.provider.readOwnChannel()
  if (!channelResult.ok) {
    return {
      ...base,
      liveCalled: true,
      liveCredentialValidity: "FAIL",
      classes: [
        channelResult.code === "insufficient_permission"
          ? "insufficient_permission"
          : "provider_error_suppressed",
      ],
    }
  }

  const observed = publicChannel(channelResult.channel)
  const matchesDirector = observed.title === DIRECTOR_NAMED_CHANNEL
  const matchesHistorical =
    observed.id === HISTORICAL_CHANNEL_ID ||
    observed.customUrl === HISTORICAL_CHANNEL_CUSTOM_URL ||
    observed.title === HISTORICAL_CHANNEL_TITLE

  return {
    ...base,
    liveCalled: true,
    liveCredentialValidity: "PASS",
    classes: ["channel_identity_recorded_unconfirmed"],
    observedChannel: observed,
    matchesDirectorNamedTitle: matchesDirector,
    matchesHistoricalRecord: matchesHistorical,
  }
}

export function formatAuthVerificationReport(result: AuthVerificationResult): string {
  return JSON.stringify({
    liveCalled: result.liveCalled,
    liveCredentialValidity: result.liveCredentialValidity,
    channelLiveConfirmed: result.channelLiveConfirmed,
    directorNamedChannel: result.directorNamedChannel,
    historicalChannel: result.historicalChannel,
    inspection: result.inspection,
    classes: result.classes,
    observedChannel: result.observedChannel,
    matchesDirectorNamedTitle: result.matchesDirectorNamedTitle,
    matchesHistoricalRecord: result.matchesHistoricalRecord,
  })
}
