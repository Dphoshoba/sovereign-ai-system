/**
 * EV-R11 Director-supplied R2 verification evidence and its comparison with
 * the independently approved masters on record.
 */

import {
  R11_PREVIEW_FIXTURE_BYTES,
  R11_PREVIEW_FIXTURE_OBJECT_KEY,
  R11_PREVIEW_FIXTURE_SHA256,
  R11_TEST_ONLY_OBJECT_KEY,
  R11_TEST_ONLY_SHA256,
  isPublicationProhibitedMedia,
  verifyApprovedMedia,
  type ApprovedMediaBaseline,
  type IntegrityResult,
} from "./integrity"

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
 * Director confirmations received 29 December 2026. These are confirmations,
 * not independently re-observed evidence, and they do not create an approved
 * publication baseline.
 */
export const DIRECTOR_ACCEPTANCE_CONFIRMATIONS = Object.freeze({
  credentialRotation: "director_confirmed",
  localSourcePath: "C:\\Users\\David\\Downloads\\EV-R11\\EV-R11\\youtube-masters\\r11-test\\long.mp4",
  localBytes: 127_926_272,
  remoteBytes: 127_926_272,
  localAndRemoteSha256: "f53d55831da449d56002bbf0bcd958b8581e36bf2276143421bf60aa7bf3348a",
  authenticatedRetrieval: "PASS",
  byteSizeComparison: "PASS",
  sha256Comparison: "PASS",
  temporaryFileCleanup: "PASS",
})

/** Director classification of the R11 test object. It is not a publication master. */
export const R11_TEST_FIXTURE = Object.freeze({
  objectKey: R11_TEST_ONLY_OBJECT_KEY,
  classification: "TEST_ONLY",
  publicationEligibility: "PROHIBITED",
  byteLength: DIRECTOR_R2_EVIDENCE.retrievedBytes,
  sha256: R11_TEST_ONLY_SHA256,
  localRemoteByteEquivalence: "PASS",
  infrastructureIntegrityVerification: "PASS",
  approvedPublicationFingerprint: "not_applicable",
})

/**
 * Dedicated Preview fixture. Fingerprint recorded before staging.
 * Publication remains prohibited. Staging waits for the private Preview bucket.
 */
export const R11_PREVIEW_FIXTURE = Object.freeze({
  objectKey: R11_PREVIEW_FIXTURE_OBJECT_KEY,
  classification: "PREVIEW_TEST_ONLY",
  publicationEligibility: "PROHIBITED",
  byteLength: R11_PREVIEW_FIXTURE_BYTES,
  sha256: R11_PREVIEW_FIXTURE_SHA256,
  contentType: "video/mp4",
  fingerprintRecordedBeforeStaging: true,
  stagingStatus: "blocked_pending_preview_r2",
  approvedPublicationFingerprint: "not_applicable",
  productionBucket: "not_used",
})

export type ProvenanceVerdict = {
  gate: "closed" | "open"
  code:
    | "approved"
    | "test_only_fixture"
    | "package_or_upload_record_missing"
    | "downloaded_copy_not_original_source"
    | "local_remote_mismatch"
    | "historical_master_mismatch"
  detail: string
}

export function isTestOnlyPublicationObject(objectKey: string, sha256?: string): boolean {
  return isPublicationProhibitedMedia(objectKey, sha256)
}

/**
 * The R11 test object is closed by Director classification. A later record
 * cannot reopen it for publication. Genuine masters still need an independent
 * approved fingerprint; a retrieved or downloaded digest is not that record.
 */
export function evaluateApprovedFingerprintGate(input?: {
  packageOrUploadRecord?: {
    objectKey: string
    sha256: string
    byteLength: number
    source: string
  } | null
}): ProvenanceVerdict {
  const c = DIRECTOR_ACCEPTANCE_CONFIRMATIONS
  const e = DIRECTOR_R2_EVIDENCE
  if (
    c.localBytes !== e.retrievedBytes ||
    c.remoteBytes !== e.retrievedBytes ||
    c.localAndRemoteSha256 !== e.retrievedSha256
  ) {
    return {
      gate: "closed",
      code: "local_remote_mismatch",
      detail: "Director-confirmed local and remote observations do not match the recorded R2 evidence.",
    }
  }
  if (isTestOnlyPublicationObject(e.objectKey, c.localAndRemoteSha256)) {
    return {
      gate: "closed",
      code: "test_only_fixture",
      detail: "youtube-masters/r11-test/long.mp4 is TEST_ONLY. Publication is prohibited and no approved publication fingerprint applies.",
    }
  }
  const record = input?.packageOrUploadRecord
  if (!record) {
    return {
      gate: "closed",
      code: "package_or_upload_record_missing",
      detail: "No independent approval record establishes this digest.",
    }
  }
  if (
    record.sha256 !== c.localAndRemoteSha256 ||
    record.byteLength !== c.localBytes ||
    !record.source ||
    /^(retrieved|download|r2)/i.test(record.source) ||
    isTestOnlyPublicationObject(record.objectKey, record.sha256)
  ) {
    return {
      gate: "closed",
      code: "package_or_upload_record_missing",
      detail: "The supplied record does not independently establish the approved fingerprint.",
    }
  }
  return { gate: "open", code: "approved", detail: record.source }
}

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
