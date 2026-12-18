/**
 * Private Cloudflare R2 option for YouTube masters (EV-OPS-08C-YT).
 *
 * Proposal only — does NOT create buckets, accounts, tokens, or spend.
 * Director approval required before any R2 resource is created.
 */

import { YOUTUBE_LONG_TARGET_BYTES } from "./storage-limits"

/** USD→AUD planning rate used in prior EV-OPS cost notes (~1.56). */
export const PLANNING_USD_AUD = 1.56

export type R2OptionProposal = {
  status: "proposal_only_pending_director_approval"
  resourcesCreated: false
  spendIncurredAud: 0
  bucketDesign: {
    nameSuggestion: "ev-preview-youtube-masters"
    visibility: "private"
    keyPrefix: "youtube-masters/{articleId}/"
    objectKinds: Array<"long" | "shorts" | "thumb">
    /** Approvals / AiJob / publishing rows remain on Supabase. */
    controlPlane: "supabase"
  }
  setupStepsRequiringApproval: string[]
  costEstimateAud: {
    notes: string
    freeTierufficientForSingleLongStaging: boolean
    storageUsdPerGbMonth: number
    classAUsdPerMillion: number
    classBUsdPerMillion: number
    egressUsd: 0
    oneLongObjectGb: number
    illustrativeMonthlyIfOutsideFreeTierUsd: number
    illustrativeMonthlyIfOutsideFreeTierAud: number
  }
  risks: string[]
}

/**
 * Build the R2 setup/cost packet for Director review. No side effects.
 */
export function buildPrivateR2OptionProposal(input?: {
  longBytes?: number
  usdAud?: number
}): R2OptionProposal {
  const longBytes = input?.longBytes ?? YOUTUBE_LONG_TARGET_BYTES
  const usdAud = input?.usdAud ?? PLANNING_USD_AUD
  const oneLongGb = longBytes / (1024 * 1024 * 1024)
  // List prices (Cloudflare R2 docs, Standard). Free tier: 10 GB-mo, 1M Class A, 10M Class B.
  const storageUsd = 0.015
  const classA = 4.5
  const classB = 0.36
  // Illustrative: one Long + Shorts + thumb ≈ 3 Class A puts + 3 Class B gets/month outside free.
  const illustrativeUsd = storageUsd * Math.max(oneLongGb, 0.001) + classA / 1_000_000 * 3 + classB / 1_000_000 * 3

  return {
    status: "proposal_only_pending_director_approval",
    resourcesCreated: false,
    spendIncurredAud: 0,
    bucketDesign: {
      nameSuggestion: "ev-preview-youtube-masters",
      visibility: "private",
      keyPrefix: "youtube-masters/{articleId}/",
      objectKinds: ["long", "shorts", "thumb"],
      controlPlane: "supabase",
    },
    setupStepsRequiringApproval: [
      "Create (or designate) a Cloudflare account / R2 subscription — Director GO required.",
      "Create private bucket ev-preview-youtube-masters (or approved name) — no public ACL.",
      "Mint least-privilege API token for Preview worker read/write under youtube-masters/ only.",
      "Store token in Preview secrets only — never Production reuse without separate GO.",
      "Wire MediaStagingStore R2 adapter behind a Preview flag (default off).",
      "Keep AiJob claims, approvals, OperationalEvent, and publishing records in Supabase.",
    ],
    costEstimateAud: {
      notes:
        "Cloudflare R2 Standard list prices (USD). Free tier includes 10 GB-month storage, 1M Class A, 10M Class B; egress $0. One ~122 MB Long + Shorts + thumb for Preview smoke fits free tier. Illustrative overage below assumes free-tier exhausted. AUD uses planning FX ~1.56 — not a live quote. No spend in this milestone.",
      freeTierufficientForSingleLongStaging: true,
      storageUsdPerGbMonth: storageUsd,
      classAUsdPerMillion: classA,
      classBUsdPerMillion: classB,
      egressUsd: 0,
      oneLongObjectGb: Number(oneLongGb.toFixed(6)),
      illustrativeMonthlyIfOutsideFreeTierUsd: Number(illustrativeUsd.toFixed(6)),
      illustrativeMonthlyIfOutsideFreeTierAud: Number(
        (illustrativeUsd * usdAud).toFixed(6),
      ),
    },
    risks: [
      "Creating R2 without GO violates EV-OPS-08C-YT spend/create freeze.",
      "Mixing Production Supabase credentials with Preview R2 breaks isolation.",
      "Object keys must stay cloud-relative (youtube-masters/…) — never laptop paths.",
    ],
  }
}
