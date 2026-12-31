/** Storage provider selection. Existing providers keep their own constructors. */

import { InMemoryMediaStagingStore } from "../cloud-staging/memory-staging"
import { MockR2MediaStagingStore } from "../cloud-staging/mock-r2-staging"
import { createSupabaseVideoMastersStore, type SupabaseVideoMastersStoreOptions } from "../cloud-staging/supabase-video-masters-store"
import type { MediaStagingStore } from "../cloud-staging/types"
import type { ApprovedMediaBaseline } from "./integrity"
import { createR2MediaStagingStore, createR2StagingWriter, type R2ClientOptions } from "./r2-storage"

export const STORAGE_PROVIDERS = ["memory", "mock-r2", "supabase-video-masters", "cloudflare-r2"] as const

export type StorageProviderConfig =
  | { provider: "memory" }
  | { provider: "mock-r2" }
  | { provider: "supabase-video-masters"; options: SupabaseVideoMastersStoreOptions }
  | {
      provider: "cloudflare-r2"
      options: R2ClientOptions
      baselineFor: (objectKey: string) => Promise<ApprovedMediaBaseline | null>
    }

export function createStorageProvider(config: StorageProviderConfig): MediaStagingStore {
  switch (config.provider) {
    case "memory":
      return new InMemoryMediaStagingStore()
    case "mock-r2":
      return new MockR2MediaStagingStore()
    case "supabase-video-masters":
      return createSupabaseVideoMastersStore(config.options)
    case "cloudflare-r2":
      return createR2MediaStagingStore(createR2StagingWriter(config.options), config.baselineFor)
    default:
      throw new Error("storage_provider_unknown")
  }
}
