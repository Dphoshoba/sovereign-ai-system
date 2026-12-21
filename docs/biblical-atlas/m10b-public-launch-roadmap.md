# M10-B — Public Launch & Premium Publishing Implementation Roadmap (PREPARED — NOT EXECUTED)

**Authorisation status:** production HOLD. This roadmap is planning only. Nothing here executes without David George's explicit M10-B authorisation, which itself requires: (A) CUP written permission, (B) M10-A deployed and operationally verified, (C) publication authorisation for the free tier, (D) premium entitlements built and accepted. **The premium storefront does not exist today — editor-controlled protected delivery must never be described as a storefront until Phases 2–3 below are complete and verified.**

Confirmed model (FINAL-011 §2, binding): **Free** — online teaching chapters, biblical timelines, genealogies, covenants, theological explorers, illustration gallery, Scripture index, online epilogue, selected introductory resources. **Premium** — complete manuscript and workbook, high-resolution poster collections, complete presentations, epilogue companion publications, consolidated download bundles, printed (POD) editions.

## Phase 0 — Preconditions gate (no code)

1. CUP written permission received (or UK-exclusion fallback decided for the two quotation-dense epilogue works).
2. M10-A live and smoke-verified; B12 passed on production CI hardware.
3. David's publication authorisation for the free tier (explicit, written).
4. Business decisions recorded: retail prices (TBD-at-launch → set), POD provider selection, tax/VAT posture, refund policy.

## Phase 1 — Public free tier (smallest safe exposure)

1. Flip `publicationEligible` per surface (typed registry, one content module) for the confirmed free list ONLY: hub, 10 chapters, timeline (19 movements), genealogies, covenants, explorers, gallery, Scripture index, online epilogue. Premium resources keep `publicationEligible:false` and stay behind the editor gate.
2. Replace "protected editorial preview" banners with published-edition banners; remove obsolete pending-review wording; ship the CUP acknowledgement on public surfaces per the notice matrix (`cambridge-permission-request-DRAFT.md` §acknowledgement matrix).
3. SEO/metadata: lift `noindex` on published surfaces only; keep artwork/resource APIs `noindex`, `private, no-store`.
4. Guard invariants (never removed): artwork + regenerated APIs stay authenticated; anonymous probes must keep returning 404 on every premium/download route; allowlist + traversal guards untouched.
5. Acceptance: anonymous probes — free pages 200, premium APIs 404, traversal 404; atlas suite green with updated publication pins; production build clean; Lighthouse/accessibility spot-check on public pages.

## Phase 2 — Premium entitlements (the actual storefront)

1. Entitlement model: `atlas_entitlements` table (user, product, granted_at, source, expires_at nullable) + `atlas_orders`; Supabase RLS — users read own entitlements only; writes server-side only.
2. Payment provider integration (decision required: Stripe recommended — hosted checkout, no card data touches our servers; alternatives: Lemon Squeezy/Paddle as merchant-of-record handling VAT).
3. Download broker: existing `/api/biblical-atlas/resources/[id]` gains an entitlement check branch (editor OR entitled) — same allowlist, same checksum facts, same `Content-Disposition`; every served file logged (order id, file id, sha256).
4. Storefront UI: premium catalogue page (public, shows locked state), checkout flow, library page (entitled downloads with live checksums), receipt/licence page.
5. Acceptance: buy→download happy path (test mode), non-entitled 404/403 unchanged, editor access unchanged, webhook idempotency, refund→revocation path, checksum equality on every download.

## Phase 3 — Print-on-demand

1. POD provider selection (decision required: e.g. Lulu/IngramSpark/Amazon KDP — depends on paper sizes for A3 posters vs book formats; KDP excludes A3).
2. Print-ready files: 300-dpi plate exports + book PDF/X from the regenerated masters; CUP notice on copyright page; ISBN assignment per format (David's decision: own ISBNs vs provider's).
3. Order routing: Phase-2 orders → POD API fulfilment (or manual fulfilment initially — honest per-order model already declared to CUP).
4. Acceptance: proof copies ordered and inspected (David), colour/legibility check on plates 01/06/08/09/10, retail listings live only after proof approval.

## Phase 4 — Launch operations

1. Analytics + sales dashboards (no new PII beyond order records).
2. Takedown/rollback: feature-flag the public tier (one env var re-closes every public surface to editor-gate — rehearsed as part of Phase 1 acceptance).
3. Support: refund + access-issue runbook; entitlement audit script (monthly, checksum + RLS re-verify).

## Explicit non-goals (until separately authorised)

- Any public exposure before Phase 0 completes. · Subscription tiers. · DRM. · Translations. · Mobile apps. · Any change to the verified teaching content, artwork bytes or the 33-file collection (corrected editions follow the existing governance: new files, never overwrite).

## Estimated sequencing (effort, not dates — dates are David's call)

Phase 1 ≈ small (flag flips + banners + pins). Phase 2 ≈ the only substantial engineering (entitlements + payments + broker). Phase 3 ≈ mostly provider mechanics + proofing. Phase 4 ≈ thin. Each phase ends in its own acceptance record and its own explicit authorisation boundary.

Soli Deo Gloria.
