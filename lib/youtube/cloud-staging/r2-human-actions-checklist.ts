/**
 * Consolidated human-actions checklist for private Cloudflare R2
 * (EV-OPS-08C-V2 M4). Proposal / checklist only — no provision, no spend.
 */

import { buildPrivateR2OptionProposal } from "./r2-option-proposal"

export type R2HumanActionItem = {
  id: string
  owner: "Director" | "Operator"
  action: string
  requiresSpend: boolean
  createsResource: boolean
  status: "pending_human" | "accepted_in_principle"
}

export type R2HumanActionsChecklist = {
  status: "accepted_in_principle_pending_provision_go"
  resourcesCreated: false
  spendIncurredAud: 0
  controlPlane: "supabase"
  mediaPlanePreferred: "cloudflare_r2_private"
  items: R2HumanActionItem[]
  proposalSummary: ReturnType<typeof buildPrivateR2OptionProposal>
}

/**
 * One consolidated checklist for humans. Code does not create R2 resources.
 */
export function buildR2HumanActionsChecklist(): R2HumanActionsChecklist {
  const proposal = buildPrivateR2OptionProposal()
  return {
    status: "accepted_in_principle_pending_provision_go",
    resourcesCreated: false,
    spendIncurredAud: 0,
    controlPlane: "supabase",
    mediaPlanePreferred: "cloudflare_r2_private",
    items: [
      {
        id: "r2-1-accept-principle",
        owner: "Director",
        action:
          "ACCEPT private Cloudflare R2 in principle as preferred Preview video-storage fallback when Supabase Long support is unproven.",
        requiresSpend: false,
        createsResource: false,
        status: "accepted_in_principle",
      },
      {
        id: "r2-2-account",
        owner: "Director",
        action:
          "Designate Cloudflare account / enable R2 (separate GO before any billing).",
        requiresSpend: false,
        createsResource: true,
        status: "pending_human",
      },
      {
        id: "r2-3-bucket",
        owner: "Operator",
        action:
          "Create private bucket ev-preview-youtube-masters (no public ACL) after GO.",
        requiresSpend: false,
        createsResource: true,
        status: "pending_human",
      },
      {
        id: "r2-4-token",
        owner: "Operator",
        action:
          "Mint least-privilege API token scoped to youtube-masters/ read+write for Preview worker only.",
        requiresSpend: false,
        createsResource: true,
        status: "pending_human",
      },
      {
        id: "r2-5-secrets",
        owner: "Operator",
        action:
          "Bind R2 credentials via Apps > App Secrets / Preview env only — never paste into chat; never reuse Production without separate GO.",
        requiresSpend: false,
        createsResource: false,
        status: "pending_human",
      },
      {
        id: "r2-6-control-plane",
        owner: "Operator",
        action:
          "Keep approvals, AiJob claims, OperationalEvent, and publishing records in Supabase; R2 holds media bytes only.",
        requiresSpend: false,
        createsResource: false,
        status: "pending_human",
      },
      {
        id: "r2-7-adapter",
        owner: "Operator",
        action:
          "Wire MediaStagingStore R2 adapter behind Preview flag (default off) after secrets exist — separate engineering GO.",
        requiresSpend: false,
        createsResource: false,
        status: "pending_human",
      },
      {
        id: "r2-8-no-spend-now",
        owner: "Director",
        action:
          "Confirm AUD $0 spend and zero resources created until explicit provision GO.",
        requiresSpend: false,
        createsResource: false,
        status: "accepted_in_principle",
      },
    ],
    proposalSummary: proposal,
  }
}
