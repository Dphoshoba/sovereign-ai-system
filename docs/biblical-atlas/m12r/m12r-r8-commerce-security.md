# M12R-R8 — Commerce and security acceptance readiness

**Stripe Checkout accepted as preferred architecture for FURTHER EVALUATION only — not live activation.** No production migration, no key rotation, no live secrets provisioning (none performed; none authorised).

## 1. Outstanding acceptance requirements (from m12-04 go-live prerequisites, now itemised for acceptance)

| # | Area | Requirement | Status |
|---|---|---|---|
| 1 | Tax | Paid tax-agent consultation: GST registration timing (A$75k threshold), LVIG GST on overseas-printed POD goods, GST-free export evidence, EU VAT/OSS + UK position if selling there | ⬜ PENDING owner booking |
| 2 | Tax | AU GST on Ingram printing/shipping (10% on publisher-direct orders) reflected in print pricing review | ✅ recorded (m12r-r2 §3); pricing update pending owner |
| 3 | Fulfilment | Digital: entitlement-gated delivery (prototype proven); physical: POD provider-direct, no inventory; returns policy per provider recorded per title | ⬜ per-title returns terms |
| 4 | Webhook | Swap hand-rolled verifier for `stripe.webhooks.constructEvent` at integration; keep insert-first idempotency (`StoreWebhookEvent.eventId @id`); live secret provisioned by owner at go-live, never in chat | ✅ architecture; ⬜ live secret (owner, go-live) |
| 5 | Entitlements | Refund → revoke flag (never delete); download audit sha256; session-gated vs signed-URL decision recorded (m12-04 §4 compares; recommendation: session-gated for account holders, short-lived signed URLs for re-download emails) | ✅ design accepted in principle |
| 6 | Database | Promote `prisma/store.prisma` via committed migrations (`prisma migrate`), never `db push`, against any non-prototype database | ✅ policy; ⬜ execution (authorisation) |
| 7 | Monitoring | Webhook failure alerting + reconciliation job (daily count of events vs entitlements) before first live sale | ⬜ build at go-live |
| 8 | Legal | Terms of sale, refund policy text, privacy notice update for store customers | ⬜ draft at go-live (AU Consumer Law guarantees noted) |

## 2. Credential-encryption sequencing vs latest verified inventory

- Inventory re-run this milestone (`scripts/atlas/m11_phase0_encryption_inventory.ts`, production-read env): **total 0, withRefresh 0, byUser [], connectors []** — identical to M11-08/M12-07 findings.
- Sequencing therefore unchanged and reconfirmed: **Phase 1** (set ENCRYPTION_KEY via owner-controlled secret + deploy dual-read code) must precede any connector credential write; **Phase 2** row-atomic re-encryption remains rehearsal-only (evidence `m12/evidence-reencrypt-rehearsal.json`); fallback removal gated after Phase 2 verifies.
- Historical exposure: still latent-only (no historical ciphertext exists because no rows exist); assessment stands (m12-07 §4).
- No production key changes, rotation or activation performed.

## 3. Not done / not authorised

Live Stripe account keys; Stripe Tax activation; production Store migration; any spend. All remain separate authorisations.

Soli Deo Gloria.
