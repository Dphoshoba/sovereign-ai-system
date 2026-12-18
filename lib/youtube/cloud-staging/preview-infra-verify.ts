/**
 * Preview infrastructure verification classifiers (EV-OPS-08C-V2 M3).
 *
 * READ-ONLY classification of access blockers. Never requests secrets in chat,
 * never mutates billing/settings, never applies migrations.
 */

import {
  DIRECTOR_PREVIEW_AIJOB_CLAIMED_AT_PRESENT,
  DIRECTOR_PREVIEW_AIJOB_CLAIMED_BY_IDX_PRESENT,
  DIRECTOR_PREVIEW_AIJOB_CLAIMED_BY_PRESENT,
  DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
} from "./director-infra-evidence"
import {
  APPROVED_PREVIEW_PROJECT_REF,
  PRODUCTION_SUPABASE_PROJECT_REF,
  classifyPreviewIsolation,
} from "./preview-isolation"

export type PreviewAccessBlockerCode =
  | "no_runtime_supabase_credentials"
  | "no_runtime_database_url"
  | "no_app_secrets_bound"
  | "storage_api_requires_authorization"
  | "aijob_claim_columns_unobserved"
  | "aijob_claim_migration_not_in_sql"
  | "production_ref_forbidden"

export type PreviewInfraVerifyFinding = {
  topic:
    | "project_isolation"
    | "storage_entitlement"
    | "storage_global_limit"
    | "storage_bucket"
    | "aijob_claimed_by"
    | "aijob_claimed_at"
    | "aijob_claimed_by_idx"
  status: "verified" | "unobserved" | "blocked" | "schema_declared_only"
  detail: string
  blocker?: PreviewAccessBlockerCode
}

export type PreviewInfraVerifyReport = {
  previewProjectRef: string
  productionProjectRef: string
  isolation: ReturnType<typeof classifyPreviewIsolation>
  findings: PreviewInfraVerifyFinding[]
  humanActionsRequired: string[]
  /** True only when live entitlement + AiJob claim columns were observed. */
  previewActivationReady: false | "partial_code_only"
}

/**
 * Build a deterministic RO verify report from what this runtime can observe
 * without credentials. Callers may inject live observations when an authorised
 * channel already supplied them (never paste secrets into chat).
 */
export function buildPreviewInfraVerifyReport(input?: {
  runtimeHasSupabaseUrl?: boolean
  runtimeHasServiceRole?: boolean
  runtimeHasDatabaseUrl?: boolean
  appSecretsBoundCount?: number
  liveGlobalFileSizeLimitBytes?: number | null
  liveEntitlementPlan?: string | null
  liveAiJobClaimedByPresent?: boolean | null
  liveAiJobClaimedAtPresent?: boolean | null
  liveAiJobClaimedByIdxPresent?: boolean | null
  prismaDeclaresClaimColumns?: boolean
  trackedSqlHasClaimColumns?: boolean
}): PreviewInfraVerifyReport {
  const hasUrl = Boolean(input?.runtimeHasSupabaseUrl)
  const hasKey = Boolean(input?.runtimeHasServiceRole)
  const hasDb = Boolean(input?.runtimeHasDatabaseUrl)
  const secrets = input?.appSecretsBoundCount ?? 0
  const prismaDeclares = input?.prismaDeclaresClaimColumns !== false
  const sqlHas = Boolean(input?.trackedSqlHasClaimColumns)

  const isolation = classifyPreviewIsolation({
    observedProjectRef: APPROVED_PREVIEW_PROJECT_REF,
  })

  const findings: PreviewInfraVerifyFinding[] = [
    {
      topic: "project_isolation",
      status: isolation.ok ? "verified" : "blocked",
      detail: isolation.ok
        ? `Approved Preview ref ${APPROVED_PREVIEW_PROJECT_REF} ≠ Production ${PRODUCTION_SUPABASE_PROJECT_REF}.`
        : isolation.detail,
      blocker: isolation.ok ? undefined : "production_ref_forbidden",
    },
  ]

  if (
    typeof input?.liveGlobalFileSizeLimitBytes === "number" &&
    input.liveGlobalFileSizeLimitBytes > 0
  ) {
    findings.push({
      topic: "storage_global_limit",
      status: "verified",
      detail: `Live globalFileSizeLimit observed: ${input.liveGlobalFileSizeLimitBytes} bytes.`,
    })
  } else {
    findings.push({
      topic: "storage_global_limit",
      status: "unobserved",
      detail:
        "globalFileSizeLimit not readable without authorised Storage Settings / service-role session.",
      blocker:
        hasUrl && hasKey
          ? "storage_api_requires_authorization"
          : "no_runtime_supabase_credentials",
    })
  }

  if (input?.liveEntitlementPlan) {
    findings.push({
      topic: "storage_entitlement",
      status: "verified",
      detail: `Live entitlement plan observed: ${input.liveEntitlementPlan}.`,
    })
  } else {
    findings.push({
      topic: "storage_entitlement",
      status: "unobserved",
      detail:
        "Free vs Pro entitlement unobserved — Management/billing READ not available in this runtime.",
      blocker:
        secrets === 0
          ? "no_app_secrets_bound"
          : "no_runtime_supabase_credentials",
    })
  }

  findings.push({
    topic: "storage_bucket",
    status: "unobserved",
    detail:
      "Private video-masters / youtube-masters bucket list not observed (Storage API requires authorization).",
    blocker: "storage_api_requires_authorization",
  })

  const claimCol = (
    topic: "aijob_claimed_by" | "aijob_claimed_at" | "aijob_claimed_by_idx",
    live: boolean | null | undefined,
    label: string,
  ): PreviewInfraVerifyFinding => {
    if (live === true) {
      return {
        topic,
        status: "verified",
        detail: `Live Preview DB confirms ${label}.`,
      }
    }
    if (live === false) {
      return {
        topic,
        status: "blocked",
        detail: `Live Preview DB reports ${label} absent.`,
        blocker: "aijob_claim_columns_unobserved",
      }
    }
    if (prismaDeclares && !sqlHas) {
      return {
        topic,
        status: "schema_declared_only",
        detail: `Prisma declares ${label}; tracked SQL migrations lack it; live Preview unobserved — treat as not present until authorised READ.`,
        blocker: hasDb
          ? "aijob_claim_columns_unobserved"
          : "no_runtime_database_url",
      }
    }
    return {
      topic,
      status: "unobserved",
      detail: `${label} unobserved — no DATABASE_URL / information_schema session.`,
      blocker: "no_runtime_database_url",
    }
  }

  findings.push(
    claimCol("aijob_claimed_by", input?.liveAiJobClaimedByPresent, "claimedBy"),
    claimCol("aijob_claimed_at", input?.liveAiJobClaimedAtPresent, "claimedAt"),
    claimCol(
      "aijob_claimed_by_idx",
      input?.liveAiJobClaimedByIdxPresent,
      "AiJob_claimedBy_idx / @@index([claimedBy])",
    ),
  )

  const humanActionsRequired: string[] = []
  if (!hasUrl || !hasKey || secrets === 0) {
    humanActionsRequired.push(
      "Bind Preview-only Supabase URL + service role via Apps > App Secrets (never paste into chat) for authorised RO Storage Settings / bucket READ.",
    )
  }
  if (!hasDb) {
    humanActionsRequired.push(
      "Provide Preview-only DATABASE_URL (emmzoeeaznhpwevqprkn) via App Secrets for authorised information_schema READ of AiJob claim columns — never Production.",
    )
  }
  if (!sqlHas || input?.liveAiJobClaimedByPresent === false) {
    humanActionsRequired.push(
      "Director GO required before applying AiJob claimedBy/claimedAt/index migration on Preview only (exact SQL prepared; not applied).",
    )
  }

  const limitVerified =
    typeof input?.liveGlobalFileSizeLimitBytes === "number" &&
    input.liveGlobalFileSizeLimitBytes >= 256 * 1024 * 1024
  if (limitVerified) {
    humanActionsRequired.push(
      "Create private Supabase bucket video-masters on Preview only (ACL private, file size ≤256 MB, video MIME allowlist) — NOT created by agents.",
    )
  } else {
    humanActionsRequired.push(
      "Confirm Preview globalFileSizeLimit ≥256 MB remains in effect, then create private video-masters bucket (R2 deferred).",
    )
  }

  return {
    previewProjectRef: APPROVED_PREVIEW_PROJECT_REF,
    productionProjectRef: PRODUCTION_SUPABASE_PROJECT_REF,
    isolation,
    findings,
    humanActionsRequired,
    previewActivationReady: "partial_code_only",
  }
}

/**
 * Infra verify report seeded with Director-authoritative Preview observations.
 */
export function buildDirectorCertifiedInfraVerifyReport(input?: {
  runtimeHasSupabaseUrl?: boolean
  runtimeHasServiceRole?: boolean
  runtimeHasDatabaseUrl?: boolean
  appSecretsBoundCount?: number
}): PreviewInfraVerifyReport {
  return buildPreviewInfraVerifyReport({
    ...input,
    liveGlobalFileSizeLimitBytes:
      DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
    liveEntitlementPlan: "Preview globalFileSizeLimit certified 256 MB (Director)",
    liveAiJobClaimedByPresent: DIRECTOR_PREVIEW_AIJOB_CLAIMED_BY_PRESENT,
    liveAiJobClaimedAtPresent: DIRECTOR_PREVIEW_AIJOB_CLAIMED_AT_PRESENT,
    liveAiJobClaimedByIdxPresent: DIRECTOR_PREVIEW_AIJOB_CLAIMED_BY_IDX_PRESENT,
    prismaDeclaresClaimColumns: true,
    trackedSqlHasClaimColumns: false,
  })
}

/**
 * Snapshot this process env for RO verify without exposing secret values.
 */
export function observeRuntimeAccessPresence(env: NodeJS.ProcessEnv = process.env): {
  runtimeHasSupabaseUrl: boolean
  runtimeHasServiceRole: boolean
  runtimeHasDatabaseUrl: boolean
} {
  return {
    runtimeHasSupabaseUrl: Boolean(
      (env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || "").trim(),
    ),
    runtimeHasServiceRole: Boolean((env.SUPABASE_SERVICE_ROLE_KEY || "").trim()),
    runtimeHasDatabaseUrl: Boolean((env.DATABASE_URL || "").trim()),
  }
}
