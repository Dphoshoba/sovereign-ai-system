/**
 * Controlled Preview E2E simulation (EV-OPS-08C M6).
 * Real staging store interface + mocked eight destinations.
 * Laptop-off after stage — cloud-relative keys only. No live providers.
 */

import { InMemoryMediaStagingStore } from "./memory-staging"
import { cloudMediaObjectKey } from "./object-keys"
import {
  createMockYoutubeProvider,
  runPreviewYoutubeStagingDispatch,
} from "./preview-dispatch"
import { planResumableMediaStaging } from "./resumable-staging-plan"
import { sha256Bytes } from "./sha256"
import { VIDEO_MASTERS_DESIGN_LIMIT_BYTES } from "./storage-limits"
import type { MediaStagingStore } from "./types"

export const EIGHT_DESTINATION_NAMES = [
  "website",
  "x",
  "newsletter",
  "linkedin",
  "threads",
  "facebook",
  "youtube_long",
  "youtube_shorts",
] as const

export type MockedDestinationResult = {
  name: (typeof EIGHT_DESTINATION_NAMES)[number]
  status: "mocked_success" | "mocked_scheduled" | "provider_live_false"
  providerLive: false
}

/**
 * Simulate Preview staging + eight-destination publish path with mocks.
 * Does not call live YouTube/social/newsletter.
 */
export async function runControlledPreviewE2eSimulation(input?: {
  articleId?: string
  staging?: MediaStagingStore
  scheduledFor?: string
  now?: Date
}): Promise<{
  laptopIndependent: boolean
  providerLive: false
  stagingPlans: { long: boolean; shorts: boolean }
  youtube: {
    longScheduled: boolean
    shortsScheduled: boolean
    hashVerifiedLong: boolean
    hashVerifiedShorts: boolean
  }
  destinations: MockedDestinationResult[]
  liveStageExecuted: false
}> {
  const articleId = input?.articleId ?? "art-08c-e2e-sim"
  const store =
    input?.staging ??
    new InMemoryMediaStagingStore({
      maxBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
    })
  const scheduledFor =
    input?.scheduledFor ?? "2026-12-20T20:30:00.000Z"
  const now = input?.now ?? new Date("2026-12-19T10:00:00.000Z")

  const longBytes = new Uint8Array([1, 2, 3, 4, 5, 6])
  const shortsBytes = new Uint8Array([7, 8, 9, 10])
  const longSha = sha256Bytes(longBytes)
  const shortsSha = sha256Bytes(shortsBytes)

  const longPlan = planResumableMediaStaging({
    articleId,
    kind: "long-form",
    totalBytes: longBytes.byteLength,
    approvedSha256: longSha,
    contentType: "video/mp4",
  })
  const shortsPlan = planResumableMediaStaging({
    articleId,
    kind: "shorts",
    totalBytes: shortsBytes.byteLength,
    approvedSha256: shortsSha,
    contentType: "video/mp4",
  })

  await store.stage({
    articleId,
    kind: "long-form",
    objectKey: cloudMediaObjectKey(articleId, "long"),
    bytes: longBytes,
    expectedSha256: longSha,
    contentType: "video/mp4",
  })
  await store.stage({
    articleId,
    kind: "shorts",
    objectKey: cloudMediaObjectKey(articleId, "shorts"),
    bytes: shortsBytes,
    expectedSha256: shortsSha,
    contentType: "video/mp4",
  })

  // Laptop-off: subsequent dispatch uses only cloud-relative staged objects.
  const yt = await runPreviewYoutubeStagingDispatch({
    articleId,
    staging: store,
    provider: createMockYoutubeProvider({ videoIdPrefix: "e2e" }),
    scheduledFor,
    now,
    preferPrivatePublishAt: true,
    expectedLongSha256: longSha,
    expectedShortsSha256: shortsSha,
  })

  const destinations: MockedDestinationResult[] = EIGHT_DESTINATION_NAMES.map(
    (name) => {
      if (name === "youtube_long" || name === "youtube_shorts") {
        return {
          name,
          status: "mocked_scheduled",
          providerLive: false as const,
        }
      }
      return {
        name,
        status: "mocked_success",
        providerLive: false as const,
      }
    },
  )

  return {
    laptopIndependent: yt.laptopIndependent,
    providerLive: false,
    stagingPlans: {
      long: longPlan.ok,
      shorts: shortsPlan.ok,
    },
    youtube: {
      longScheduled: yt.long?.schedule.status === "scheduled",
      shortsScheduled: yt.shorts?.schedule.status === "scheduled",
      hashVerifiedLong: Boolean(yt.long?.hashVerified),
      hashVerifiedShorts: Boolean(yt.shorts?.hashVerified),
    },
    destinations,
    liveStageExecuted: false,
  }
}
