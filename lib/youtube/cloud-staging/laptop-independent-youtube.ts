/**
 * Laptop-independent YouTube readiness packet (EV-OPS-08F).
 * Evaluation and local planning only. Creates no R2 resources, credentials,
 * Actions jobs, or provider uploads.
 */

import { buildPrivateR2OptionProposal } from "./r2-option-proposal"
import { YOUTUBE_LONG_TARGET_BYTES } from "./storage-limits"

export type LaptopIndependentYoutubePlan = {
  laptopRequiredAtPublication: false
  resourcesCreated: false
  spendIncurredAud: 0
  primaryStaging: "private_supabase_video_masters"
  r2: ReturnType<typeof buildPrivateR2OptionProposal>
  approvedMediaSha256Required: true
  duplicateUploadPrevention: "existing_video_id_and_claim_guards"
  receiptVerification: "independent_provider_video_id"
  genuineExternalDecisions: string[]
  optionalEnhancements: string[]
}

export function buildLaptopIndependentYoutubePlan(): LaptopIndependentYoutubePlan {
  const r2 = buildPrivateR2OptionProposal({ longBytes: YOUTUBE_LONG_TARGET_BYTES })
  return {
    laptopRequiredAtPublication: false,
    resourcesCreated: false,
    spendIncurredAud: 0,
    primaryStaging: "private_supabase_video_masters",
    r2,
    approvedMediaSha256Required: true,
    duplicateUploadPrevention: "existing_video_id_and_claim_guards",
    receiptVerification: "independent_provider_video_id",
    genuineExternalDecisions: [
      "Whether to keep private Supabase video-masters as the only Preview staging path, which is the current authorised pathway.",
      "Whether to later provision private Cloudflare R2. That remains deferred and is not required while the Preview 256 MB limit holds.",
      "Whether to later authorise a managed executor or GitHub Actions YouTube job. No such workflow exists on this branch, and creating one would be a separate live-executor decision.",
      "Whether to later grant live YouTube credentials and a live-provider GO. Credentials must not be requested or created in this milestone.",
    ],
    optionalEnhancements: [
      "R2 free-tier staging for objects above the current Preview limit, after a separate Director GO and with AUD 0 until that GO.",
      "A GitHub Actions reconcile-only job that never uploads until live publication is separately authorised.",
    ],
  }
}
