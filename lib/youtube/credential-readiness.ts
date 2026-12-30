/**
 * Credential readiness checks for cloud YouTube execution (EV-OPS-08A).
 * Boolean FAIL only — no OAuth refresh, no secret values returned, no Google calls.
 */

import {
  inspectYouTubeOAuthReadiness,
  type YouTubeOAuthReadiness,
} from "./recovery/oauth-readiness"

export type CredentialGrantState =
  | "unknown"
  | "valid"
  | "invalid_grant"
  | "missing"

export type YoutubeCredentialReadinessInput = {
  /** Last observed grant state (e.g. from a prior dry-run / ops note). Never refreshed here. */
  lastKnownGrantState?: CredentialGrantState
  /** Cloud secret presence flags — booleans only, never values. */
  cloudSecrets?: {
    clientIdPresent?: boolean
    clientSecretPresent?: boolean
    refreshTokenPresent?: boolean
  }
  /** Optional file-based inspection (local/dev). */
  fileReadiness?: YouTubeOAuthReadiness
  cwd?: string
}

export type YoutubeCredentialReadinessResult = {
  pass: boolean
  /** True when any hard FAIL condition is met. */
  fail: boolean
  reasons: string[]
  checks: {
    clientIdPresent: boolean
    clientSecretPresent: boolean
    refreshTokenPresent: boolean
    scopeHasUpload: boolean
    scopeHasReadonly: boolean
    grantNotInvalid: boolean
    secretsComplete: boolean
  }
}

/**
 * FAIL closed on invalid_grant or missing secrets. Does not refresh tokens.
 */
export function assessYoutubeCredentialReadiness(
  input: YoutubeCredentialReadinessInput = {},
): YoutubeCredentialReadinessResult {
  const file =
    input.fileReadiness ??
    (input.cwd !== undefined
      ? inspectYouTubeOAuthReadiness(input.cwd)
      : null)

  const cloud = input.cloudSecrets
  const clientIdPresent = Boolean(
    cloud?.clientIdPresent ?? file?.clientIdPresent,
  )
  const clientSecretPresent = Boolean(
    cloud?.clientSecretPresent ?? file?.clientSecretPresent,
  )
  const refreshTokenPresent = Boolean(
    cloud?.refreshTokenPresent ?? file?.refreshTokenPresent,
  )
  const scopeHasUpload = file ? file.scopeHasUpload : true
  const scopeHasReadonly = file ? file.scopeHasReadonly : true

  const grantState = input.lastKnownGrantState ?? "unknown"
  const grantNotInvalid = grantState !== "invalid_grant"
  const secretsComplete =
    clientIdPresent && clientSecretPresent && refreshTokenPresent

  const reasons: string[] = []
  if (!clientIdPresent) reasons.push("YouTube client id missing from secret store.")
  if (!clientSecretPresent) {
    reasons.push("YouTube client secret missing from secret store.")
  }
  if (!refreshTokenPresent) {
    reasons.push("YouTube refresh token missing from secret store.")
  }
  if (file && !scopeHasUpload) {
    reasons.push("Stored scopes do not include youtube.upload.")
  }
  if (file && !scopeHasReadonly) {
    reasons.push("Stored scopes do not include youtube.readonly.")
  }
  if (!grantNotInvalid) {
    reasons.push(
      "Last known grant state is invalid_grant; FAIL closed — no refresh in this check.",
    )
  }
  if (grantState === "missing") {
    reasons.push("Grant state recorded as missing.")
  }

  const fail = reasons.length > 0
  return {
    pass: !fail,
    fail,
    reasons,
    checks: {
      clientIdPresent,
      clientSecretPresent,
      refreshTokenPresent,
      scopeHasUpload,
      scopeHasReadonly,
      grantNotInvalid,
      secretsComplete,
    },
  }
}

/** Convenience boolean for enqueue gates. */
export function youtubeCredentialsReadyForEnqueue(
  input: YoutubeCredentialReadinessInput = {},
): boolean {
  return assessYoutubeCredentialReadiness(input).pass
}
