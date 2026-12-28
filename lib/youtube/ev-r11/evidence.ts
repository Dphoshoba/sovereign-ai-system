/**
 * EV-R11 Director-supplied R2 verification evidence and its comparison with
 * the independently approved masters on record.
 */

import { verifyApprovedMedia, type ApprovedMediaBaseline, type IntegrityResult } from "./integrity"

export const R11_R2_ENDPOINT = "https://0d9bf0488e8094702dd0d4d49466eada.r2.cloudflarestorage.com"
export const R11_PRODUCTION_BUCKET = "ev-youtube-masters-prod"
export const R11_PREVIEW_BUCKET = "ev-preview-youtube-masters"

export const DIRECTOR_R2_EVIDENCE = Object.freeze({
  bucket: R11_PRODUCTION_BUCKET,
  region: "OC",
  endpoint: R11_R2_ENDPOINT,
  objectKey: "youtube-masters/r11-test/long.mp4",
  storageClass: "STANDARD",
  publicDevelopmentUrl: "disabled",
  customPublicDomains: 0,
  authenticatedListing: "PASS",
  authenticatedRetrieval: "PASS",
  expectedBytes: 127_926_272,
  retrievedBytes: 127_926_272,
  contentType: "video/mp4",
  retrievedSha256: "f53d55831da449d56002bbf0bcd958b8581e36bf2276143421bf60aa7bf3348a",
  temporaryFileCleanup: "PASS",
  unsignedRequest: Object.freeze({ status: 400, classification: "rejection_observed" }),
})

/** Price of Purpose masters accepted by the Director on 13 December 2026 (Adelaide). */
export const HISTORICAL_APPROVED_MASTERS: readonly ApprovedMediaBaseline[] = Object.freeze([
  {
    kind: "youtube-upload-long",
    articleId: "cmxhcire7000008l729wh2syr",
    objectKey: "youtube-masters/cmxhcire7000008l729wh2syr/long.mp4",
    approvedSha256: "834dcc8868afd9b58e6072967819fb65b8bddaf12d3adc070e79a48328c6eb68",
    byteLength: 122_479_306,
    contentType: "video/mp4",
    baselineSource: "ev-ops-05/price-of-purpose/director-creative-acceptance-record",
  },
  {
    kind: "youtube-upload-shorts",
    articleId: "cmxhcire7000008l729wh2syr",
    objectKey: "youtube-masters/cmxhcire7000008l729wh2syr/shorts.mp4",
    approvedSha256: "dc981de6c62735525df7ee5e180cbba4521892c4ecf688bdf311dfd3b93c31a1",
    byteLength: 5_788_664,
    contentType: "video/mp4",
    baselineSource: "ev-ops-05/price-of-purpose/director-creative-acceptance-record",
  },
])

/**
 * Evaluate the Director's test object. Only a baseline bound to that same
 * object key counts; no such baseline is on record.
 */
export function evaluateDirectorR2Evidence(
  baselines: readonly ApprovedMediaBaseline[] = HISTORICAL_APPROVED_MASTERS,
): IntegrityResult {
  const e = DIRECTOR_R2_EVIDENCE
  const baseline = baselines.find((b) => b.objectKey === e.objectKey) ?? null
  return verifyApprovedMedia(baseline, {
    objectKey: e.objectKey,
    sha256: e.retrievedSha256,
    byteLength: e.retrievedBytes,
    contentType: e.contentType,
  })
}
