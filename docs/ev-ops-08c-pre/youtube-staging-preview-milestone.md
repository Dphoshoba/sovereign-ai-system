# EV-OPS-08C-YT — Preview-only YouTube staging (on-branch summary)

**Draft PR #26.** Production HOLD. PR #24 HOLD. No deploy / live upload / upgrade / spend in this milestone.

## Storage route

READ-ONLY verification: no live Supabase `globalFileSizeLimit` observed in this runtime (no settings mutation). Documented Free max = **50 MB**. Historical ~122 MB Long `EntityTooLarge` on `article-images`.

**Chosen route:** private **R2 option prepared** for Director approval **before** any R2 resources are created (`buildPrivateR2OptionProposal`). Approvals + publishing records stay in **Supabase**. If a later authorised READ proves Pro-class limit ≥122 MB, use private Supabase `video-masters` instead (not `article-images`).

## Proof (mocked)

- Synthetic media **>50 MB** stages in raised in-memory store; Free-capped store rejects.
- Long and Shorts dispatch **independently** via mocked YouTube provider.
- Cloud-relative keys only; laptop/Windows paths refused.
- Retry with existing video id → **no duplicate** insert.
- Late job → video **private**, schedule **not** marked, Director alert.
- Schedule marked **only** after provider returns approved `publishAt`; separate from confirmed publication.

## Tests

`tests/editorial/ev-ops-08c-yt-staging.test.ts` — see store packet for full evidence register.

Store report: `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/docs/ev-ops-08c-pre/youtube-staging-preview-milestone.md`
