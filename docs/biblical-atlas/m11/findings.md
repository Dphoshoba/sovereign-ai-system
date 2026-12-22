# M11 Findings

## M11-01 baseline (verified 2026-12-22)

- **Sealed production intact:** `www.echoesandvisions.com` → `/biblical-atlas` 307, artwork API 404, home 307→`/sovereign-ai` (fail-closed gates live). Production deployment `dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w` @ `9e00891f`, tag `v2.1`.
- **Monitoring:** hourly EV-OPS-01 run 22:07 UTC FAILED — expected and explained: it ran between the 21:48 production cutover and the 22:45 engine-pin fix (old pin `dpl_EX2w…`). 20:07 + 21:07 runs SUCCESS. Engine branch repinned + 3 Atlas gates added (local engine run 12/12 overallPass); dispatch run `50919923612` queued as cloud verification; next natural hourly run 23:07 UTC.
- **Collection preserved:** `verify_regen_collection.py` → **checksum verification: ALL OK** (33 manifest files, zip-in-manifest, 113 slides, 225 Scripture refs, fact-phrase checks as recorded).
- **Cambridge:** recorded **SUBMITTED — AWAITING WRITTEN PERMISSION** in `cambridge-permission-request-DRAFT.md` header + `release-blockers.md` (source: David George, EV-ATLAS-M11, submitted privately by David).
- **Branch:** `hermes/ev-atlas-m11` from `origin/main` `91f98df3` (includes all M10-A + closure ops commits). Phase-branch docs (`m10a-deployment-record.md` §8/§9, tracker, blockers closure) live on `hermes/ev-atlas-06r-batch-01-corrections` @ `81a8a812` — NOT on main; M11 branch re-records the essentials where touched.

## Reusable-infrastructure inventory (pre-dependency audit)

- **Payments: NONE.** No stripe/paypal deps in package.json; no payment/billing/checkout lib dirs; no payment API routes; no Prisma commerce models (Product/Order/Entitlement/… absent). "Existing Stripe and PayPal infrastructure" per M11-04 = does not exist → greenfield prototype; hosted-checkout (Stripe test mode) is the candidate architecture; webhook signature verification testable offline via `stripe.webhooks.generateTestHeaderString` (no keys, no network).
- **Auth:** Supabase (email+password) + role gate `canPublishAsEditor` (`lib/publishing/editor-access.ts`, `require-editor-auth.ts`) — reusable for customer accounts; entitlement layer must be NEW (Prisma models).
- **Protected delivery pattern:** existing atlas fixed-root resolvers (`/api/biblical-atlas/artwork/*`, `/resources/*`) with MANIFEST-pinned sha256 facts — pattern to extend for entitlement-gated delivery (audit + integrity reusing the fact-map approach).
- **Content:** complete typed atlas content registry (`content/biblical-atlas/`) — chapters, timeline (19 movements incl. Rapture), genealogies (Luke 76/Matthew), explorers (rod ×13, salvation, covenants), gallery (12 plates incl. corrected v2/v3 editions), 225-ref Scripture index. Shared views (`ThemeExplorerView` etc.) are server-rendered, zero client JS — reuse for public surfaces.
- **SEO/a11y baseline:** metadata via Next App Router; atlas subtree currently `noindex` (editor gate). Public surfaces need metadata + sitemap exclusion while draft.
- **DB isolation constraint:** local `.env` DATABASE_URL points at the PRODUCTION Supabase pooler — the storefront prototype must NOT create tables there. Plan: local Docker postgres + `prisma db push` against the same schema, DATABASE_URL overridden in the prototype run env only.
- **Monitoring/gates:** EV-OPS-01 engine (hourly, atlas fail-closed gates), ignore-build script ALLOW prefixes (ops-only main pushes skip rebuild), release-CI workflow pattern (`m10a-release-ci.yml`).
- **DB state (read-only):** articles byStatus published 22 / review-required 110 / draft 5 / review 1 / rejected 1 / archived 12.

## M11-02 build log (2026-12-22)

- `/learn` tree complete: layout (noindex) + 10 pages (landing, [slug] chapters, timeline, genealogies, covenants, explore hub, explore/[theme], gallery, search, pathways). Gate: `learnGate(surface)` dual-switch (env × per-surface publicationEligible, all pinned false). Shared-body extractions: `ChapterPageBody` (linkBase + failClosedOnBlock), `CovenantsBody`; linkBase props threaded through ChapterCard/TimelineExplorer/ThemeExplorerView/TeachingEntryCard/GalleryExplorer+GalleryLightbox.
- New: `lib/biblical-atlas/public-launch.ts`, `lib/biblical-atlas/scripture-index.ts` (derived index), `content/biblical-atlas/pathways.ts` (3 pathways; registry-verified titles/order), `ScriptureSearch` + `PathwayTracker` (useSyncExternalStore localStorage) + `LearnNav` + `LearnDraftBanner`.
- Objective defect fixed: editor timeline page subtitle "Eighteen movements" → "Nineteen" (data pinned at 19 since FINAL-012).
- Gates so far: atlas suite **187/187** (171 existing + 16 new pins); eslint scoped **exit 0**; tsc full **exit 0** (pre-store tree); anonymous /learn* probes **307 → /login** (25/25 routes); authenticated editor smoke: all 10 surfaces render (h1 + draft banner + noindex verified via curl+session cookie).
- Next 16 refuses a second dev server per directory — the store prototype runs on the SAME :3111 server restarted with `DATABASE_URL` → isolated local postgres (`ev-store-proto` container, port 55432) + `STORE_WEBHOOK_SECRET` test value. Learn pages need no prisma → unaffected.

## M11-04 build log (2026-12-22)

- Isolated DB live: docker `postgres:16-alpine` container `ev-store-proto` (:55432), `prisma db push` sync OK (12.3 s), seed 3 synthetic products. **Production Supabase untouched** (seed script refuses non-localhost DATABASE_URL).
- Prisma models added (additive, `Store*` prefix): StoreProduct/StoreOrder/StoreEntitlement/StoreWebhookEvent(eventId @id = idempotency)/StoreDownloadEvent. `prisma generate` re-run.
- Code: `lib/store/{webhook-verification,fulfilment,products,gate}.ts`; API routes `/api/store/{webhook,checkout,refund,download/[entitlementId]}`; pages `/store{,/product/[slug],/library,/admin}` (all storeGate editor-only, layout noindex + prototype banner); `components/store/StoreActions.tsx`; seed script.
- Webhook: Stripe v1 scheme via node:crypto HMAC (no new dependency; SDK swap documented as the seam), constant-time compare, ±300 s tolerance; checkout/refund simulators sign + POST through the real webhook path (end-to-end verification, zero provider keys).
- Tests **13/13** (tests/store/): verification suite (valid/tampered/wrong-secret/stale/multi-sig), synthetic-only pins (banned-substring scan over catalogue incl. real filenames/paths), deterministic payload sha256, secret fail-closed, plus DB integration (grant → replay-duplicate → refund-revoke → grant-after-refund refused) against the isolated postgres.
- storeWebhookSecret moved from gate.ts → webhook-verification.ts (root cause: gate's supabase import hung unit tests).

## M11-04 dev-server transaction smoke (PASS, 2026-12-22)

Full lifecycle on the isolated-DB dev server (editor session; production Supabase auth, LOCAL postgres data):
catalogue 200 (3 synthetic products + prototype banner) → test checkout → order created → signed webhook delivered → **granted** → library 200 lists entitlement → download 200 with **X-Content-Sha256 header == body sha256**, payload synthetic → refund → **revoked** → download after refund **404** → library shows REVOKED → unsigned webhook **400** → bad-signature webhook **400** → anonymous /store **307→/login** → anonymous checkout API **401** → admin 200. Raw JSON: `/tmp/m11-smoke-out2.json` (copied to m11/ as evidence).

## Rollback plan (M11 branch state)

- All M11 work lives ONLY on `hermes/ev-atlas-m11` — production (sealed `9e00891f`/`v2.1`) never touched, never deployed from this branch, no main pushes (docs included — main push would trigger redeploy; branch merges need separate authorisation like PR #27).
- Local artifacts: docker container `ev-store-proto` (isolated postgres :55432) — rollback = stop/remove container; zero production data impact. `prisma db push` was applied ONLY to that container.
- Schema additions are additive `Store*` models — safe for production builds (generate-only); they must NOT reach the production DB without an authorised migration (roadmap Phase 2 gate).
- Dev-server env overrides (DATABASE_URL/STORE_WEBHOOK_SECRET) are process-scoped, never written to .env files.
- Revert path if M11 branch work is rejected: delete branch; nothing else to undo.

## M11-08 Phase 0 (complete, read-only)

- Assessment doc: `m11-08-phase0-encryption-assessment.md`. Call sites: encryption.ts has exactly ONE production writer (Gmail OAuth callback) + its test; **no decrypt() callers anywhere**; DB inventory: ConnectorConnection 0 rows, Connector 0 rows, ConnectorCredential 0 rows (zero writers) → **exposure is latent, not actual**; recommendation: set ENCRYPTION_KEY + dual-read BEFORE first connector use (Phase 2 becomes a no-op today). No rotation performed.

## Delegated deliverables (verified on disk)

- `m11-05-pod-comparison.md` (306 ln, 44 cited official sources, 28 ⬜ NOT-PUBLISHED markers, 9 owner decisions) — A3 posters → Gelato only; workbook 11 pp below all perfect-bind minimums; IngramSpark Melbourne ≈ AUD 5.27/24-pp A4 premium colour; KDP AUD 6.42; no official ordering API at KDP/Ingram (verified absent).
- `m11-06-multimedia-blueprint.md` (953 ln) — 10/10 chapters + 19 timeline movements, 30-item pinned safeguard register machine-verified verbatim, 17 [DRAFT CONNECTIVE] markers, 12 NEW-asset requests (never fabricated), D1–D14 decisions.
- `m11-07-ministry-distribution.md` (302 ln) — 6 audiences, 4 pathways from real registry ids (P1 quotes all 30 registered discussion questions verbatim, programmatically checked), T1–T4 licence tiers PROPOSAL, master-deck slide ranges verified from the PPTX.

## M11-08 verification chain (2026-12-22) — results and two root-cause fixes

Gates on the M11 tree: **eslint 0** (all new dirs) · **atlas+store tests 200/200** · **production build BUILD_EXIT=0** (compiled + full TypeScript check) · anonymous fail-closed **on the production build**: /learn 307→/login (0.03 s), /store 307 (0.015 s), checkout POST 401. Responsive/a11y captures: 21 shots (7 surfaces × 390/768/1440) + DOM assertions — `visual-verification-matrix.md`, `captures/`.

**Full-suite regression, exact-name methodology (FINAL-012 §5 discipline):** run 1 was INVALIDATED by my own env error (passed the isolated proto DB as DATABASE_URL → DB-backed platform tests failed on missing data; 3 atlas failures were 5 s NTFS timeout artefacts — same tests green in isolation). Clean run 2 (repo-standard env): 97 failed/4,434 passed/27 files, 0 STACK_TRACE_ERROR. All 27 failing files solo-re-run: **17 pass solo** (parallel-load artefacts, incl. the atlas timeout); **10 fail solo**, of which 8 match recorded baseline names/families exactly (route-auth 5 s timeouts ×4, newsletter vi.fn AssertionErrors ×2, renderer-inventory slow-FS ×2 families, deterministic-readers timeout) and **2 were genuine M11 defects**, fixed at root cause:

1. **Schema-drift guardians** (`research-audit-article-3-{evidence-coverage,source-identity}`): the `Store*` models inside `prisma/schema.prisma` broke their git-diff pin (75 added lines vs expected 3). Fix: models moved to standalone `prisma/store.prisma` (own generator output `generated/store-client`, gitignored) + lazy dedicated client `lib/store/db.ts`; all store routes/pages/seed/tests switched; production schema byte-identical to the pinned expectation (one stray trailing newline removed). Guardians **27/27 green**. This also strengthens isolation: production `prisma generate`/migrate never sees prototype models. (Supersedes the "additive models in schema.prisma" note above.)
2. **`api-editor-boundary` 300 s hang**: checkout/refund simulators `fetch()`ed the loopback webhook URL with no timeout — listener-less environments hang forever. Fix: `AbortSignal.timeout(10_000)` on both. Boundary test **passes solo** (6/6).

Post-refactor re-proof: seed via dedicated client OK (3 products); **full transaction smoke re-passed end-to-end** (catalogue 200 → checkout → signed webhook → granted → download 200 sha-verified → refund → revoked → 404 → unsigned/bad-sig 400 → anon 307/401 → admin 200) — `evidence-store-smoke-postrefactor.json`.

A11y defect found by capture and fixed: learn draft banner rendered cream-on-white (invisible) — `learn.css` overrode only the background of the shared cream-on-navy `.atlas-draft-banner`; colour pair now re-set in the override. Final production build includes the fix; banner re-capture in `captures/` (post-fix build).

