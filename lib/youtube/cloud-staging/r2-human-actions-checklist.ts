/**
 * Cloudflare R2 checklist — DEFERRED after Director Infrastructure Update.
 * Primary media plane is private Supabase video-masters. No R2 provision/spend.
 */

import { buildPrivateR2OptionProposal } from "./r2-option-proposal"

export type R2HumanActionItem = {
  id: string
  owner: "Director" | "Operator"
  action: string
  requiresSpend: boolean
  createsResource: boolean
  status: "deferred" | "accepted_in_principle" | "pending_human"
}

export type R2HumanActionsChecklist = {
  status: "deferred_r2_prefer_supabase_video_masters"
  resourcesCreated: false
  spendIncurredAud: 0
  controlPlane: "supabase"
  mediaPlanePreferred: "supabase_private_video_masters"
  r2Provisioning: "deferred"
  items: R2HumanActionItem[]
  proposalSummary: ReturnType<typeof buildPrivateR2OptionProposal>
}

/**
 * R2 remains documented but deferred. Do not provision.
 */
export function buildR2HumanActionsChecklist(): R2HumanActionsChecklist {
  const proposal = buildPrivateR2OptionProposal()
  return {
    status: "deferred_r2_prefer_supabase_video_masters",
    resourcesCreated: false,
    spendIncurredAud: 0,
    controlPlane: "supabase",
    mediaPlanePreferred: "supabase_private_video_masters",
    r2Provisioning: "deferred",
    items: [
      {
        id: "r2-0-deferred",
        owner: "Director",
        action:
          "DEFER Cloudflare R2 provisioning. Prefer private Supabase video-masters after Preview globalFileSizeLimit raised to 256 MB.",
        requiresSpend: false,
        createsResource: false,
        status: "deferred",
      },
      {
        id: "r2-1-accept-principle",
        owner: "Director",
        action:
          "R2 remains an accepted-in-principle fallback only if video-masters later proves insufficient — separate GO required before any create.",
        requiresSpend: false,
        createsResource: false,
        status: "accepted_in_principle",
      },
      {
        id: "r2-8-no-spend-now",
        owner: "Director",
        action: "Confirm AUD $0 spend and zero R2 resources created.",
        requiresSpend: false,
        createsResource: false,
        status: "deferred",
      },
    ],
    proposalSummary: proposal,
  }
}
