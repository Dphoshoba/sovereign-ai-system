# Biblical Atlas — Security Verification Report (EV-ATLAS-06 §9, V6)

Date: 2026-12-17. Scope: all atlas routes, both protected endpoints, metadata/sitemap exposure, delivery containment, cache isolation, publication governance. Automated ≠ approved: items requiring editor credentials are marked BLOCKED with the exact manual step.

## 1. Route gating (editor-only subtree)

| Check | Method | Result |
|---|---|---|
| Anonymous access to every atlas page (landing, 10 chapters, timeline, genealogies, covenants, explore hub, 6 themes, epilogue, gallery, resources) | curl probes, dev server :3111, logged out | **PASS** — uniform 307 → `/login` (invalid slugs indistinguishable from valid) |
| Gate location | `app/biblical-atlas/layout.tsx`: `canPublishAsEditor` → redirect; covers whole subtree incl. Phase-05 routes | **PASS** (source-asserted in tests) |
| Authenticated **non-editor** access | requires a non-editor test account | **BLOCKED — manual:** log in as a non-editor user, confirm every atlas URL redirects; record identity/date in the matrix |
| Authorised **editor** access | requires editor credentials (agent never handles these) | **BLOCKED — manual:** editor walkthrough per `visual-verification-matrix.md` procedure |

## 2. Protected endpoints (`/api/biblical-atlas/artwork/[file]`, `/api/biblical-atlas/resources/[id]`)

| Check | Method | Result |
|---|---|---|
| Anonymous download (valid ids: `res-workbook-pdf`, `res-master-docx`, plates, thumbnails) | live probes | **PASS** — uniform 404, existence not disclosed |
| Unknown / manipulated identifiers (`nope`, `master-docx` raw fact key, `res-epilogue-manuscript`, case variants) | live probes + resolver unit tests | **PASS** — null/404; allowlist chain = URL id → registry entry → generated facts |
| Directory traversal (`..%2F..%2F.env`, `res-poster-01/../../sources.ts`, `poster/..%2F..`) | live `--path-as-is` probes + unit tests (root-containment guard) | **PASS** |
| Content-type validation | resolver: extension must equal registered format; fixed type map | **PASS** (unit) |
| Safe download filenames | registry basename, `^[\w .()-]+$` guard, quoted `Content-Disposition` | **PASS** (unit) |
| Safe response headers | `Cache-Control: private, no-store`, `X-Robots-Tag: noindex, nofollow`, `force-dynamic` | **PASS** (source-asserted; header observation on a real download is part of the BLOCKED editor walkthrough) |
| Editor-authenticated download flow | needs credentials | **BLOCKED — manual:** click each format once (docx/pdf/pptx/zip), verify filename + openability |
| Artwork route unchanged strength | Phase-05 extension added thumbnails to the allowlist only; auth path identical | **PASS** (source-asserted) |

## 3. Exposure surfaces

| Check | Method | Result |
|---|---|---|
| Static asset exposure | `find public -iname '*atlas*' -o -iname '*creation*eternity*'` | **PASS** — nothing; all draft bytes live in `content/biblical-atlas/` (non-public, git-tracked) |
| Production build packaging | post-build inspection of `.next` for draft binaries | **PASS** — see acceptance report §11 |
| Metadata leakage | atlas layout robots `index:false, follow:false`; no OG/twitter tags on atlas routes | **PASS** |
| Search / sitemap exposure | no `app/sitemap.*` or `app/robots.*` exist in the repo; nothing atlas-related in any manifest | **PASS** |
| Draft metadata in responses | endpoints return bytes or 404 only; registries are server-side (never serialized to anonymous clients — pages redirect before render) | **PASS** |
| Cache isolation | `force-dynamic` + `private, no-store` on both endpoints; no CDN caching possible | **PASS** |

## 4. Publication governance

- **Fail-closed eligibility:** `atlasChapterBlockReason` requires human editorial approval (identity + timestamp), completed scripture verification, and per-plate artwork verification; every record is `draft`/`unverified` — the public surface cannot render (tests retained from Phases 01–05, 143/143).
- **Persisted approval mechanism:** current mechanism is git-based (committed review-block edit = audited human approval). **Assessment: sufficient and preferable for the release gate** — approval changes are versioned, attributable and deploy-gated; no production database migration is required (none introduced; §9 boundary respected). If runtime toggling without deploys is later required, the additive `AtlasChapterReview` Prisma model (proposed in `import-reconciliation.md`) is the transition plan: additive migration, trivial rollback (drop table), guard reads DB state OR'd with file state during transition, file state remains the floor.
- **Correction register:** reviewer assigned (David George, designated — confirmation pending); nothing auto-approved; plates with open corrections can never reach verified/approved (test-enforced).

## 5. Release-risk assessment of the 11 pre-existing platform failures

None touches an atlas surface (zero `biblical-atlas` references in the failing files; identical failures on baseline `8d673576`). Domains: newsletter subscribe response shape, YouTube recovery fixtures referencing absent local media, credential-SDK import timeouts, route-auth scans timing out on slow FS. **Assessment: baseline environment defects, not atlas release risks** — but the two route-auth/editor-boundary timeout tests SHOULD pass on production CI hardware before any release (they guard publishing routes); flagged in `release-blockers.md` as a CI-environment action, not an atlas code action.
