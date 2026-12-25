/**
 * EV-OPS-08C controlled Preview preflight — fail closed.
 * Uses EV_PREVIEW_* names only (never bare DATABASE_URL).
 * Never opens Production. Never prints secret values.
 */

import {
  APPROVED_PREVIEW_PROJECT_REF,
  classifyPreviewIsolation,
} from "./preview-isolation"
import { DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES } from "./director-infra-evidence"
import {
  observeEvPreviewCredentials,
  type EvPreviewCredentialObservation,
} from "./preview-credentials"

export const PREVIEW_VIDEO_MASTERS_STAGING_FLAG = "PREVIEW_VIDEO_MASTERS_STAGING"

export type ControlledPreviewPreflightResult =
  | {
      ok: true
      projectRef: typeof APPROVED_PREVIEW_PROJECT_REF
      globalFileSizeLimitBytes: number
      stagingFlagDefaultOff: true
      stagingFlagArmed: boolean
      credentials: EvPreviewCredentialObservation
      detail: string
    }
  | {
      ok: false
      code:
        | "production_ref_forbidden"
        | "missing_preview_identity"
        | "missing_preview_credentials"
        | "production_credential_detected"
      detail: string
      credentials: EvPreviewCredentialObservation
    }

/**
 * Fail-closed preflight for controlled Preview operations.
 * @param requireCredentials — when true, missing EV_PREVIEW_* secrets fail.
 */
export function runControlledPreviewPreflight(input?: {
  env?: NodeJS.ProcessEnv
  requireCredentials?: boolean
  observedProjectRef?: string | null
}): ControlledPreviewPreflightResult {
  const env = input?.env ?? process.env
  const credentials = observeEvPreviewCredentials(env)
  const stagingFlagArmed = env[PREVIEW_VIDEO_MASTERS_STAGING_FLAG] === "1"

  if (credentials.looksLikeProduction) {
    return {
      ok: false,
      code: "production_credential_detected",
      detail:
        "EV_PREVIEW_* URL identifies Production project — refuse all Preview writes.",
      credentials,
    }
  }

  if (credentials.mixedIdentity) {
    return {
      ok: false,
      code: "production_credential_detected",
      detail:
        "EV_PREVIEW_* API and database project refs disagree — mixed identity refuse.",
      credentials,
    }
  }

  const isolation = classifyPreviewIsolation({
    observedProjectRef:
      input?.observedProjectRef ??
      credentials.inferredProjectRef ??
      APPROVED_PREVIEW_PROJECT_REF,
  })
  if (!isolation.ok) {
    return {
      ok: false,
      code:
        isolation.code === "production_ref"
          ? "production_ref_forbidden"
          : "missing_preview_identity",
      detail: isolation.detail,
      credentials,
    }
  }

  if (input?.requireCredentials) {
    if (!credentials.allPresent || !credentials.looksLikePreview) {
      return {
        ok: false,
        code: "missing_preview_credentials",
        detail:
          "EV_PREVIEW_SUPABASE_URL / EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY / EV_PREVIEW_DATABASE_URL absent or not Preview-scoped (strict exact identity). Bind via Apps > App Secrets (https://cursor.com/dashboard/apps/security/secrets) — never paste into chat. Never use Production or bare DATABASE_URL.",
        credentials,
      }
    }
  }

  return {
    ok: true,
    projectRef: APPROVED_PREVIEW_PROJECT_REF,
    globalFileSizeLimitBytes: DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
    stagingFlagDefaultOff: true,
    stagingFlagArmed,
    credentials,
    detail:
      "Preview isolation PASS (emmzoeeaznhpwevqprkn ≠ Production). Staging flag default OFF. EV_PREVIEW_* preferred.",
  }
}

/** True only when feature flag is explicitly armed. Default off. */
export function isPreviewVideoMastersStagingArmed(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env[PREVIEW_VIDEO_MASTERS_STAGING_FLAG] === "1"
}
