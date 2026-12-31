# EV-OPS-08C-V2 — Preview media integrity + activation package

**Programme:** Echoes & Visions Preview only (draft PR #26).  
**M1:** ACCEPTED AND CLOSED at tip `9287a284` (Actions run 50269034410 SUCCESS). Preserve working CI (`prisma generate` + Node 22 + editorial unit workflow).

## Scope (M2–M5)

| Milestone | Deliverable |
| --- | --- |
| M2 | Independently approved SHA-256 required for Long/Shorts; staged self-hash is not approval |
| M3 | READ-ONLY Preview infra verify classifiers + exact access blockers (no secrets in chat) |
| M4 | Private Cloudflare R2 accepted in principle; consolidated human-actions checklist; no provision/spend |
| M5 | Tests + tsc + lint + isolated unit build evidence; draft push; Actions watch |

## Code

- `lib/youtube/cloud-staging/approved-media-fingerprint.ts`
- `lib/youtube/cloud-staging/preview-dispatch.ts` (no self-verify fallback)
- `lib/youtube/cloud-staging/preview-infra-verify.ts`
- `lib/youtube/cloud-staging/r2-human-actions-checklist.ts`
- `tests/editorial/ev-ops-08c-v2.test.ts`
- `.github/workflows/ev-ops-editorial-unit.yml` (includes V2 suite; CI shape preserved)

## Boundaries

No Preview deploy, Prod changes, migration apply, live uploads, resource create, credential changes, PR merges, or PoP recovery. #24 + Production HOLD.
