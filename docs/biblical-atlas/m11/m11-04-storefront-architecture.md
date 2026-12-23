# M11-04 — Digital Storefront & Entitlements: Architecture (PROTOTYPE — local/isolated only)

**Status:** DRAFT PROTOTYPE under EV-ATLAS-M11. **No live payments. No real products. No exposure of protected teaching downloads. Editor-gated + noindex until separately authorised.** Roadmap anchor: `../m10b-public-launch-roadmap.md` Phase 2.

## Existing-infrastructure assessment (per spec: "assess the existing Stripe and PayPal infrastructure before choosing")

**Finding: none exists.** Repo-wide audit (M11-01 findings): no `stripe`/`paypal` dependency in package.json, no payment lib, no checkout/webhook API routes, no commerce Prisma models. The only adjacent infrastructure: Supabase auth + `canPublishAsEditor`/`requireEditorAuth` (reused for prototype access), the protected-delivery resolver pattern (fixed-root allowlist + MANIFEST-pinned sha256 facts — reused as the delivery-integrity pattern), and AuditEvent (pattern reference for download audit).

## Chosen architecture (proposal; rationale recorded)

**Hosted-checkout shape, provider-agnostic verification core.**
1. **Payments provider candidate: Stripe Checkout (hosted)** — card data never touches our servers (roadmap Phase 2 recommendation); alternatives recorded: PayPal, and merchant-of-record options (Lemon Squeezy/Paddle) that would handle AU GST/VAT — a genuine tradeoff for David (MoR = higher fee, less tax ops). Decision deferred; the prototype implements the provider-independent parts so the choice stays cheap.
2. **No new dependency in the prototype.** Webhook signature verification implements the Stripe v1 scheme directly with node:crypto (`t=<unix>,v1=HMAC-SHA256(secret, "t.body")`, constant-time compare, timestamp tolerance) — ~30 lines, fully testable offline with a generated test secret. When real Stripe is authorised, swap in `stripe.webhooks.constructEvent` (same scheme) — the verification seam is one function. `ponytail:` hand-rolled verifier mirrors Stripe's documented scheme; adopt the SDK when keys exist.
3. **Fulfilment is idempotent at the DB layer:** `StoreWebhookEvent.eventId @unique` — a replayed event fails the unique insert and is acknowledged without re-processing (insert-first pattern; no external state needed).
4. **Entitlements:** `StoreEntitlement (userId, productId, orderId, grantedAt, revokedAt?)` — download route requires an unrevoked entitlement row; refund webhook sets `revokedAt` (revocation is a flag, never a delete — audit trail preserved).
5. **Delivery:** `/api/store/download/[entitlementId]` streams SYNTHETIC prototype files only (generated test payloads with recorded sha256) — the route structure mirrors the proven atlas delivery pattern but its allowlist contains **zero** real collection files; a test pins that (no `regen-*`/atlas ids may ever appear in the synthetic catalogue).
6. **Admin:** `/store/admin` (editor-gated) — synthetic product management + webhook-event audit view.
7. **DB isolation (hard rule):** prototype models live in `prisma/schema.prisma` (additive; production builds only run `prisma generate`), but the prototype RUNS against a **local Docker postgres** (`DATABASE_URL` override in the prototype run env only; `prisma db push`). The production Supabase DB is never migrated by M11 work. Rollback = drop the local container; zero production data impact.

## Surfaces (all editor-gated via `requireEditorAuth`, all noindex)

- `/store` — synthetic catalogue grid (3 test products: ebook-like, bundle-like, print-credit-like; AUD prices from the M11-03 PROPOSALS clearly watermarked "SYNTHETIC TEST PRODUCT").
- `/store/product/[id]` — detail page (description, formats, licence proposal text, price) + "Test checkout" button → creates a pending `StoreOrder` and simulates the provider redirect by POSTing a correctly-signed `checkout.session.completed` test event to the local webhook.
- `/store/library` — the signed-in editor's entitlements + download buttons + live sha256 display (integrity pattern reuse).
- `/store/admin` — product CRUD (synthetic only) + webhook event log + order list with refund simulator (posts signed `charge.refunded`).
- `/api/store/webhook` — signature-verified, idempotent: `checkout.session.completed` → grant entitlement + mark order paid; `charge.refunded` → revoke entitlement + mark order refunded; unknown → 200 ignored (logged).
- `/api/store/download/[entitlementId]` — entitlement-gated synthetic file delivery + `StoreDownloadEvent` audit (sha256, bytes, userAgent-free).

## Data model (additive to prisma/schema.prisma — prototype prefix `Store*`)

- `StoreProduct` (id, slug, title, description, priceAud Int cents, formats Json, licenceProposal, synthetic Boolean default true, active, createdAt/updatedAt)
- `StoreOrder` (id, userId, productId, priceAud, status: pending|paid|refunded, providerEventId?, createdAt/updatedAt)
- `StoreEntitlement` (id, userId, productId, orderId, grantedAt, revokedAt?) + @@unique([userId, productId, orderId])
- `StoreWebhookEvent` (eventId @unique, type, payload Json, processedAt)
- `StoreDownloadEvent` (id, entitlementId, sha256, bytes, at)

## Security & invariants (tests pin each)

1. Webhook rejects: missing header, bad signature, timestamp outside tolerance (replay window).
2. Idempotency: same eventId twice → one entitlement, one order transition, second → 200 no-op.
3. Entitlement gating: download without unrevoked entitlement → 404 (fail-closed, mirrors atlas APIs); revoked → 404.
4. Refund → revocation: signed `charge.refunded` flips entitlement `revokedAt`, order `refunded`; subsequent download 404.
5. Synthetic-only: every catalogue product has `synthetic:true`; pin asserts no product references any real collection file id/path (`regen-`, `master-`, `epilogue-`, poster/presentation paths).
6. All `/store` pages editor-gated + subtree noindex; anonymous → 401/redirect per `requireEditorAuth` semantics.
7. No live-payment code path: no provider keys are read anywhere in the prototype (pin: no `process.env.STRIPE_SECRET_KEY`-style reads in store code; only `STORE_WEBHOOK_SECRET` test secret).

Soli Deo Gloria.
