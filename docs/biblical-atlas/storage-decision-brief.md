# Storage & Publication Architecture — Decision Brief (EV-ATLAS-06R §11)

**Decision owner:** David George. **Nothing provisioned; no infrastructure created in this phase.** Extends `resource-delivery-architecture.md` (Phase 05) with explicit decisions and measured numbers.

## Measured storage requirements (actual inventory, 2026-12-17)

| Collection | Bytes | Notes |
|---|---|---|
| Resource binaries (`content/biblical-atlas/resources/`) | **25,746,223 B ≈ 24.6 MiB** | Dominated by master docx 14.3 MB + master PDF 8.2 MB; presentations 613 KB; posters 449 KB; zips ~1 MB |
| Artwork (`content/biblical-atlas/artwork/`) | **15,106,195 B ≈ 14.4 MiB** | 11 plates (0.7–3.1 MB) + 11 thumbnails (24–84 KB) |
| **Total today** | **≈ 39 MiB** | Excludes future epilogue deliverables |
| Future epilogue (B11) | Rod & Dove artwork ~2–10 MB; poster/PPTX small; **documentary: unknown, plausibly 0.1–2 GB** | Drives the Option A/B scope decision (`release-scope-options.md`) |

Supabase free tier: 1 GB storage / 5 GB egress-month — covers everything except possibly the documentary; Pro ($25/mo) = 100 GB. No other cost driver (delivery is via existing Next routes; no CDN add-on needed at draft/editor scale).

## Decision table

| # | Decision | Recommendation | Rationale / mechanics |
|---|---|---|---|
| D1 | **Private resource storage** | Supabase **private** bucket `atlas-resources`, path = registered `fileId`; never public | Drafts must not be statically reachable; build packaging already proven clean (V6-09); bucket private + route-brokered keeps one auth path |
| D2 | **Protected editor access** | Keep the existing Next API routes as the sole broker (`canPublishAsEditor` gate; allowlist chain id→registry→facts) | Already implemented + unit-tested + probe-verified; no new surface |
| D3 | **Approved public delivery** | Same broker; on approval, records flip in git (deploy-gated) and the route serves approved resources to authenticated users; fully public download only if/when a surface is made public (separate authorisation) | Git-based approval = auditable; public exposure stays a deliberate per-record act |
| D4 | **Signed URL expiry** | ≤ 60 s, one-time-use intent, only for >5 MB files and future video; small files proxy-streamed through the route | Limits URL leakage window; proxy keeps headers (`private, no-store`, `noindex`) authoritative |
| D5 | **Resource versioning** | Filenames immutable per version; corrected editions = NEW `fileId` (`…-v2`) + `versionRelations` text; originals retained in bucket under `archive/` prefix | Mirrors artwork rule (originals never overwritten); checksum facts generated per version |
| D6 | **Cache isolation** | `force-dynamic` + `Cache-Control: private, no-store` + `X-Robots-Tag: noindex` on all broker routes (already enforced); Supabase objects served with `no-transform`; no CDN caching of broker responses | Verified in source + probes; signed URLs bypass CDN by default |
| D7 | **Approval revocation** | Revert the review-block commit (git) → redeploy; broker immediately fail-closes (records return to draft). Bucket objects untouched (availability ≠ approval) | Revocation is one revert + deploy; no orphaned public artifacts because nothing was ever public |
| D8 | **Rollback** | Deployment: Vercel instant rollback to previous deployment. Storage: bucket is additive-only; rollback never deletes objects; generated facts file is the source of truth — mismatch alarms via the checksum audit (upload-time + scheduled) | No data dimension to app rollback (atlas has no DB writes) |

## Explicit non-decisions (need separate authorisation)

- Provisioning the bucket / any Supabase project changes (B10).
- Any production database migration (none required by this design; the optional `AtlasChapterReview` Prisma model remains documented-but-unbuilt — git-based approval assessed sufficient in `security-verification-report.md` §4).
- Documentary-scale storage sizing (depends on B11 actual file).
