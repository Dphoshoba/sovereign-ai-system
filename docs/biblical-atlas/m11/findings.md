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

## Decisions

- D1: M11-05/06/07 delegated to three parallel children (research/content-heavy, disjoint files); parent builds M11-02/03/04/08.
- D2: Public learning surface = new route tree `app/learn/**` (NOT under `/biblical-atlas` editor gate), launch-gated fail-closed: while `ATLAS_PUBLIC_LAUNCH !== "true"` → 404-or-307 + noindex; content reuses existing typed registries and shared views.
- D3: Storefront prototype = Stripe-architecture-shaped but key-less: models + routes + webhook verification with generated test headers; synthetic products only (`isTest`/draft flags); local dockerized postgres.
