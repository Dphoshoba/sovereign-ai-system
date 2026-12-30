/**
 * Genuine publication candidate gate.
 * The Preview fixture and the historical test object stay publication-prohibited.
 * A candidate is not an upload and does not sign a manifest.
 */

import { publicationDescriptionIncludesDirection } from "./publication-direction"
import {
  isPublicationProhibitedMedia,
  validateApprovedBaseline,
  type ApprovedMediaBaseline,
} from "./integrity"

export type PublicationCandidateInput = {
  long?: Partial<ApprovedMediaBaseline> | null
  shorts?: Partial<ApprovedMediaBaseline> | null
  longDescription?: string
  shortsDescription?: string
  directorSignedManifest: boolean
  publishAt?: string
  independentlyReverified: boolean
}

export type PublicationCandidateResult =
  | { ok: true; publishAt: string }
  | { ok: false; reasons: string[] }

export function assessPublicationCandidate(input: PublicationCandidateInput): PublicationCandidateResult {
  const reasons: string[] = []
  for (const [label, baseline, description] of [
    ["long", input.long, input.longDescription],
    ["shorts", input.shorts, input.shortsDescription],
  ] as const) {
    if (!baseline) {
      reasons.push(`${label}_master_missing`)
      continue
    }
    if (isPublicationProhibitedMedia(String(baseline.objectKey ?? ""), baseline.approvedSha256)) {
      reasons.push(`${label}_publication_prohibited`)
    }
    if (!validateApprovedBaseline(baseline).ok) reasons.push(`${label}_baseline_invalid`)
    if (!publicationDescriptionIncludesDirection(description)) reasons.push(`${label}_direction_missing`)
  }
  if (input.directorSignedManifest !== true) reasons.push("director_signature_missing")
  if (input.independentlyReverified !== true) reasons.push("independent_reverification_missing")
  const publishAt = input.publishAt ?? ""
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(publishAt) || new Date(Date.parse(publishAt)).toISOString() !== publishAt) {
    reasons.push("publish_at_invalid")
  }
  if (reasons.length > 0) return { ok: false, reasons }
  return { ok: true, publishAt }
}
