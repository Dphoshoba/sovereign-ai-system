# Private Cloudflare R2 — consolidated human-actions checklist

**Status:** Accepted **in principle** (Director M4). **No provision. No spend.**  
**Control plane:** Supabase (approvals, AiJob, OperationalEvent, publishing).  
**Media plane (preferred fallback):** private Cloudflare R2 when Preview Supabase Long support remains unproven.

| ID | Owner | Action | Spend | Create | Status |
| --- | --- | --- | --- | --- | --- |
| r2-1 | Director | Accept R2 in principle as preferred Preview video-storage fallback | No | No | accepted_in_principle |
| r2-2 | Director | Designate Cloudflare account / enable R2 (separate GO before billing) | No* | Yes | pending_human |
| r2-3 | Operator | Create private bucket `ev-preview-youtube-masters` (no public ACL) after GO | No | Yes | pending_human |

EV-R11 Preview rehearsal still needs this Preview bucket and Preview-only tokens. Production bucket credentials must not be used in Preview. The dedicated Preview fixture fingerprint is recorded in `docs/operations/EV-R11-R2-YOUTUBE.md` and must be staged only after the private Preview bucket exists.
| r2-4 | Operator | Mint least-privilege token scoped to `youtube-masters/` for Preview only | No | Yes | pending_human |
| r2-5 | Operator | Bind credentials via Apps > App Secrets / Preview env — never paste into chat | No | No | pending_human |
| r2-6 | Operator | Keep approvals / AiJob / publishing records in Supabase | No | No | pending_human |
| r2-7 | Operator | Wire MediaStagingStore R2 adapter behind Preview flag (default off) after secrets | No | No | pending_human |
| r2-8 | Director | Confirm AUD $0 and zero resources until explicit provision GO | No | No | accepted_in_principle |

\*Enabling R2 may later incur usage; **this checklist does not authorise spend**.

Code mirror: `buildR2HumanActionsChecklist()` in `lib/youtube/cloud-staging/r2-human-actions-checklist.ts`.

## EV-R11 follow-on

The Cloudflare R2 adapter and GitHub Actions YouTube executor are described in `docs/operations/EV-R11-R2-YOUTUBE.md`. Preview bucket creation still needs Cloudflare account-owner action. The decisions recorded above are unchanged.
