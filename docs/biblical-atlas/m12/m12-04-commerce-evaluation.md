# M12-04 — Commerce Provider Evaluation: Stripe Checkout vs Merchant-of-Record Platforms

**Status:** EVALUATION — **PROPOSALS REQUIRING OWNER APPROVAL**. Nothing here is an active commercial offer. **Nothing is live:** no provider accounts opened, no keys issued, no payments processed; the M11-04 storefront remains editor-gated and synthetic-only.
**Date:** 2026-12-22 · **All web sources retrieved 2026-12-22** (citations `[S#]` → §6). Figures not officially published are marked **⬜ NOT VERIFIED (source-gated)** — nothing is estimated silently (§7 register).
**Inputs:** `../m11/m11-04-storefront-architecture.md` (prototype), `../m11/m11-readiness-report.md` §4 + §11-D (open decision), `../m11/m11-05-pod-comparison.md` (POD providers: IngramSpark/KDP manual, Lulu Print API + Gelato REST API available).
**Seller context:** Australian sole-operator ministry; digital teaching resources (PDF/DOCX/PPTX) **and** print-on-demand physical products (paperbacks, workbooks, A3 posters); AUD proposal prices; customers = churches, colleges, individuals, in Australia and internationally.

---

## 0. Executive summary

| Finding | Consequence |
|---|---|
| **Lemon Squeezy is winding down** — closed new sign-ups 16 Nov 2026; stops processing payments **31 Mar 2027**; no extensions [S30][S31] | LS is **eliminated** — opening a new account is impossible and adopting a platform with a hard shutdown date inside 16 months would be negligent |
| LS's successor is **Stripe Managed Payments** (MoR), built by the same team on Stripe infrastructure [S30] | The "Stripe vs MoR" question is now partly *inside* Stripe: Checkout (you = merchant) vs Checkout + Managed Payments (Stripe = MoR) |
| **Managed Payments excludes physical goods** — digital-only, fully-automated products, via Checkout/Payment Links only [S7] | MP can cover the digital teaching resources but **never** the POD paperbacks/workbooks/posters |
| **Paddle prohibits physical products** (AUP: "Physical products or products that require physical delivery") [S16][S28] | Paddle is only viable if the POD line is excluded entirely — a mismatch for this catalogue |
| Stripe standard pricing (AU): **1.65% + A$0.30** domestic cards, **3.5% + A$0.30** international, **+2%** currency conversion, **A$25** dispute fees; MP adds **3.5%** per successful transaction on top [S2][S3] | Fee worked-examples in §3 |
| Stripe Tax supports AU GST: AU-based business collection, A$75,000 remote-seller threshold monitoring, ABN reverse-charge handling; Tax Basic 0.5%/transaction (no-code), Tax Complete from A$140/mo with registrations+filings [S4][S12] | Stripe standard + Stripe Tax gives MoR-like tax *calculation* while you remain the merchant and keep filing responsibility |
| ATO: GST is 10% [S33]; registration threshold A$75,000 [S32]; EDP operators (MoR platforms) are generally responsible for GST on digital sales and low-value imported goods to AU consumers, and such sales **don't count toward the merchant's registration threshold** [S35][S36] | A MoR/EDP genuinely removes AU GST ops on covered sales; but AU-based-merchant digital sales need the EDP's written agreement + EDP GST registration [S35] |
| Paddle pays **monthly** (wire/Payoneer, US$100 minimum threshold) [S27]; Stripe settles AU **T+2 business days** with daily/weekly/monthly payout schedules to an AUD bank account [S10][S11] | Material cash-flow difference for a sole operator |

**Bottom line (§4, proposal):** primary = **Stripe Checkout (standard, seller-as-merchant) + Stripe Tax**, the only evaluated path covering digital *and* POD physical in one integration, and the direct continuation of the M11-04 prototype; with a documented optional upgrade of the **digital-only** line to Stripe Managed Payments if tax-ops burden grows. Paddle becomes the preferred alternative only if the catalogue goes digital-only.

---

## 1. Options evaluated and shortlisting

| Option | Role | Shortlisted? | Why |
|---|---|---|---|
| **Stripe Checkout (standard)** | PSP — **you** are merchant of record | ✅ Yes | Prototype already models it (Stripe v1 webhook scheme, `checkout.session.completed`/`charge.refunded` — M11-04 [S43]); supports digital + physical (shipping rates/address collection in Checkout [S14]); AUD native [S10] |
| **Stripe Managed Payments (MP)** | **Stripe** is merchant of record ("Sold through Link") [S5] | ✅ Yes | Stripe's own MoR, 3.5% + standard payments pricing [S3]; AU sellers supported [S7]; **digital-only** [S7] |
| **Paddle** | **Paddle** is merchant of record [S24] | ✅ Yes (with catalogue caveat) | Mature MoR, full tax remittance [S24][S25]; **physical products prohibited** [S16] |
| **Lemon Squeezy** | Was MoR (Stripe-owned) | ❌ Eliminated | Closed to new sign-ups; shuts down 31 Mar 2027 [S29][S30][S31] — cannot be adopted at all |
| **FastSpring** | MoR, digital + physical (quote form lists "Physical Goods") | ❌ Not shortlisted | Pricing is custom-quote revenue-share only, **no published rate** [S39] — fails the citation rule; contact-sales motion inappropriate for a sole operator |
| **Gumroad** | MoR (handles "all tax obligations" since 1 Jan 2025) [S40] | ❌ Not shortlisted | Flat **10% + US$0.50** per sale [S40] — roughly double Paddle/MP on every price point (§3); marketplace-first model, weakest fit for a ministry storefront with its own site and entitlements |

---

## 2. Comparison table

Sources per cell; ⬜ = not officially published (see §7).

| Dimension | Stripe Checkout (standard) | Stripe Managed Payments | Paddle | Lemon Squeezy (archived) |
|---|---|---|---|---|
| **Merchant of record** | **You** (the seller) [S3 FAQ: "When you use Stripe without Managed Payments, your business is the merchant of record"] | **Stripe** (via "Sold through Link, LLC"); customer sees "Sold through Link", statement descriptor `LINK.COM*` [S5] | **Paddle** [S24] | Was LS [S29]; now winding down [S30] |
| **AU GST — digital sales to AU consumers** | You charge 10% GST [S33] if registered; mandatory registration at A$75,000 GST turnover (21 days to register once exceeded) [S32]; Stripe Tax calculates AU GST for AU-based businesses, no GST where B2B customer supplies ABN [S12] | Stripe calculates, collects, files and remits — AU covered for **domestic and cross-border** digital sales; "No action is required from you" [S6][S7] | Paddle calculates at checkout, remits to ATO — "Paddle remits the tax… not you"; "No registration thresholds to track" [S25] | Was: LS as MoR filed/paid on your behalf [S29] |
| **AU GST — physical sales** | You are responsible. Domestic fulfilment = ordinary GST if registered [S32][S33]. POD goods printed overseas and shipped to AU consumers ≤ A$1,000 customs value: GST applies at point of sale if seller/EDP registered [S37]; Stripe Tax does **not** calculate low-value-import GST by default (opt-in toggle) [S12] | **Not supported** — physical goods excluded [S7] | **Not supported** — physical products prohibited [S16][S28] | Moot (shutdown) [S30] |
| **GST threshold relief via EDP** | n/a (you are the merchant; sales count toward your A$75,000 turnover [S32]) | EDP rules: where the platform is responsible, sales don't count toward the merchant's registration threshold [S36]; for **AU-based** merchants the EDP can take GST responsibility for digital sales by prior written agreement + EDP GST registration [S35]; Stripe's AU tax page confirms marketplace-responsible sales are excluded from the seller's threshold [S12] | Same EDP framework applies to Paddle as platform operator [S35][S36]; Paddle states zero sales-tax liability for Paddle transactions [S18 summary] | — |
| **US sales tax** | Your responsibility; Stripe Tax calculates (collection 100+ countries [S4]) and Tax Complete adds obligation monitoring, registrations (2/yr at A$140 tier) and filings (4/yr) [S4] | Handled — US in MP tax-coverage list (domestic + cross-border digital) [S6] | Handled — Paddle remits, invoicing "without worrying about sales taxes or local regulations" [S15] | Was handled [S29] |
| **EU VAT/OSS + UK** | Your responsibility; Stripe Tax calculates EU VAT/UK VAT [S4]; registration/filing via Tax Complete partners, "additional fees may apply for registrations and filings outside of the US" [S4] — AU-specific registration coverage ⬜ NOT VERIFIED (§7) | Handled — all 27 EU states + UK in MP coverage list [S6] | Handled — "full, automatic global tax compliance" [S15][S24] | Was handled [S29] |
| **Refunds — mechanics/API** | Refunds API + Dashboard; full/partial, multiple refunds up to charge amount; card refunds carry no fee, but original processing + FX costs are **not returned**; refund draws on available balance (pending 45 days → fails `insufficient_funds`) [S9][S1] | You or Link can refund (Dashboard/API); Stripe may auto-approve eligible customer refund requests (opt-out setting); Link can issue refunds within 60 days in certain cases; refund includes tax paid, but in some jurisdictions Stripe retains/remits the original tax and deducts it from your balance [S5] | `POST /adjustments` — `type: full/partial`, `action: refund`, only on `completed` transactions; prorated item-level refunds; Paddle adjusts tax as MoR [S22][S23] | Was: standard refunds [S29]; wind-down pays out all earned revenue in full [S31] |
| **Chargebacks/disputes** | You respond (guided process). Dispute received fee **A$25**; manual counter fee **A$25** (returned if won); Smart Disputes 30% of disputed amount, win-only; Visa resolution A$25 / Mastercard A$50 [S2] | Stripe handles disputes end-to-end, submits evidence on your behalf, covers evidence-submission fee when it counters; a dispute-received fee still applies (amount for MP ⬜ — standard A$25 assumed, §7); may accept disputes it judges unwinnable [S5] | Included in 5% + 50¢: "Fraud protection, chargebacks, and buyer support" [S15]; per-transaction `chargeback_fee` field exists [S26] but amount not published ⬜ (§7) | Was included [S29] |
| **Webhook reliability + idempotency** | At-least-once; live retries up to **3 days** exponential backoff; manual resend ≤15 days (Dashboard)/≤30 days (CLI); dedupe by **event ID**; per-endpoint signing secret (Stripe v1 HMAC), rotation with up to 7-day overlap [S8] — matches M11-04 insert-first `StoreWebhookEvent.eventId @unique` design [S43] | Same Stripe webhook stack [S8] | At-least-once; must return 200 within **5 seconds**; live retries up to **60 attempts over ~2 days** (`60 × n^1.1` s backoff); dedupe by `event_id`; order by `occurred_at`, not arrival; `Paddle-Signature` verified via SDK `unmarshal(rawBody, secret, signature)` on the **raw** body [S19][S20][S21] | Was: HMAC `X-Signature` scheme (moot) |
| **Fee schedule** | 1.65% + A$0.30 domestic cards; 3.5% + A$0.30 international (lower pricing announced from 1 Apr 2027, rates ⬜ [S2]); +2% if currency conversion required [S2]; Adaptive Pricing conversion "starting at 2%" [S2]; refunds free (cards) [S1]; disputes A$25 [S2]; Tax Basic +0.5%/taxable transaction (no-code) or A$0.75/transaction (API) [S4] | **3.5% per successful transaction + standard payments pricing** [S3]; custom pricing on request [S3] | **5% + 50¢ per Checkout transaction**, all-inclusive, no monthly/migration fees [S15][S41]; bespoke pricing <US$10 products [S15]; FX margin ("exchange_rate… including margin") ⬜ rate not published [S26]; chargeback fee ⬜ [S26] | Was 5% + 50¢ [S29] |
| **Payout fees** | Standard schedule free; Instant Payouts 1.5% (min A$0.50) [S2] | Standard Stripe payout timing — "up to 4x faster than the monthly payout schedules typical of other MoR providers" [S3] | Mostly no payout fee; **US$15 SWIFT fee for certain countries** (AU not confirmed either way ⬜); receiver-bank charges on you [S27] | Was: $50 minimum; wind-down waives it [S31] |
| **AUD payouts — availability/methods** | Yes: AUD settlement currency pays out to **Australian bank accounts** (account number + BSB); daily / weekly / monthly / manual schedules; AU settlement timing **2 business days**; first payout 7–14 days after first live payment [S10][S11] | Same Stripe payout rails/timing [S3][S10] | **AUD balance currency supported**; payouts **monthly only** — balance converts on the 1st (if ≥ threshold, min **US$100**, adjustable to US$100,000), sent by the 15th, arrival up to 3 working days; **wire transfer or Payoneer**; on-demand withdrawal not possible [S17][S27] | Was: bank wire + PayPal, twice monthly, 200+ countries [S29] |
| **Physical-goods suitability (POD patterns)** | **Full support**: Checkout collects shipping address and charges shipping rates [S14]; you integrate POD fulfilment yourself — Lulu Print API / Gelato REST (M11-05 finding) triggered from the paid-order webhook [S43] | **None** — physical goods unsupported; also requires "fully automated digital product" (no human intervention) [S7] | **Prohibited** — "Physical products or products that require physical delivery" [S16]; "Paddle only supports digital products… ebooks, but not physical goods" [S28] | Digital-first; FAQ: "designed to support digital products" [S29]; moot |
| **Account/KYC requirements** | AU entity documents accepted: ABN Confirmation, ASIC Record of Registration, ACNC Extract, ABR Extract; ID docs must be unprocessed colour scans/PDFs [S13]; MP adds an eligibility review (business type/geography), direct integrations only (no Connect platforms) [S7] | As Stripe, plus MP eligibility review; AU is a supported business location [S7]; account approval outcome ⬜ (review-gated, §7) | Go-live checklist: publicly accessible terms/privacy/**refund policy** pages, prices matching catalogue, reachable contact email, personal details (DOB, home address), business details, website link; automated or manual verification flow [S21]; AU sole-trader acceptance not explicitly documented ⬜ (§7) | Closed to new sign-ups [S30] |
| **Lock-in / customer-data portability** | Your DB owns customers/entitlements (M11-04 model [S43]); Stripe data exportable via API/Dashboard; no contract term (pay-as-you-go) [S1] | Customer relationship partly Link's: customers manage orders via Link; **customers can request deletion of all MP data** (cancels their subscriptions, deletes Customer/PaymentMethod/Invoice/PaymentIntent/Subscription/Charge objects, email notification to you) [S5]; no custom domains on MP checkouts [S5] | "No lock-in periods and your data is 100% yours and can be migrated to another provider" [S15]; Paddle is the seller of record in customer-facing terms [S24] | Wind-down demonstrates the risk: forced migration by 31 Mar 2027; export guide + migration intake provided [S30][S31] |

---

## 3. Fee worked-examples — AUD 29 / 99 / 299

All arithmetic shown; every input rate cited; fees rounded to the cent, then net = price − rounded fee. Inputs: Stripe domestic 1.65% + A$0.30, international 3.5% + A$0.30, currency conversion +2% [S2]; MP +3.5% on top of payments pricing [S3]; Paddle 5% + 50¢ [S15]; Gumroad 10% + US$0.50 [S40]; Stripe Tax Basic no-code 0.5%/taxable transaction [S4]. GST component of a GST-inclusive price = price ÷ 11 (10% GST [S33]).

**3.1 Stripe Checkout (standard) — AU-issued card, AUD, no FX conversion: fee = 1.65% + A$0.30** [S2]

| Price | 1.65% | + A$0.30 | Fee | Net to seller |
|---|---|---|---|---|
| A$29.00 | A$0.4785 | A$0.30 | **A$0.78** (0.7785) | **A$28.22** |
| A$99.00 | A$1.6335 | A$0.30 | **A$1.93** (1.9335) | **A$97.07** |
| A$299.00 | A$4.9335 | A$0.30 | **A$5.23** (5.2335) | **A$293.77** |

**3.2 Stripe Checkout (standard) — international card: fee = 3.5% + A$0.30** [S2]; with currency conversion add +2% of the amount [S2]

| Price | 3.5% | + A$0.30 | Fee (no FX) | Net | +2% FX | Fee (with FX) | Net (with FX) |
|---|---|---|---|---|---|---|---|
| A$29.00 | A$1.0150 | A$0.30 | **A$1.31** | **A$27.68** | +A$0.58 | **A$1.90** | **A$27.11** |
| A$99.00 | A$3.4650 | A$0.30 | **A$3.76** | **A$95.23** | +A$1.98 | **A$5.75** | **A$93.25** |
| A$299.00 | A$10.4650 | A$0.30 | **A$10.77** | **A$288.24** | +A$5.98 | **A$16.75** | **A$282.25** |

**3.3 Stripe Managed Payments — 3.5% MP fee + standard payments pricing** [S3][S2]

| Price | Domestic card: (1.65%+3.5%) + A$0.30 = 5.15% + A$0.30 | Fee | Net | International card: (3.5%+3.5%) + A$0.30 = 7.0% + A$0.30 | Fee | Net |
|---|---|---|---|---|---|---|
| A$29.00 | A$1.4935 + A$0.30 | **A$1.79** | **A$27.21** | A$2.03 + A$0.30 | **A$2.33** | **A$26.67** |
| A$99.00 | A$5.0985 + A$0.30 | **A$5.40** | **A$93.60** | A$6.93 + A$0.30 | **A$7.23** | **A$91.77** |
| A$299.00 | A$15.3985 + A$0.30 | **A$15.70** | **A$283.30** | A$20.93 + A$0.30 | **A$21.23** | **A$277.77** |

MP covers tax calculation/collection/filing/remittance in supported countries at no extra charge [S3][S6]; Stripe Tax calculation fees are waived on MP transactions in unsupported countries [S6]. FX treatment beyond Adaptive Pricing "starting at 2%" ⬜ variable (§7).

**3.4 Paddle — 5% + 50¢ per transaction** [S15] (fixed component assumed transaction-currency; Paddle publishes only "50¢" — currency treatment for AUD ⬜, §7)

| Price | 5% | + 50¢ | Fee | Net to seller |
|---|---|---|---|---|
| A$29.00 | A$1.45 | A$0.50 | **A$1.95** | **A$27.05** |
| A$99.00 | A$4.95 | A$0.50 | **A$5.45** | **A$93.55** |
| A$299.00 | A$14.95 | A$0.50 | **A$15.45** | **A$283.55** |

All-inclusive: tax filing/remittance, fraud, chargebacks, buyer support [S15]. FX margin and chargeback-fee amounts exist as report/API fields but rates are not published ⬜ [S26] (§7).

**3.5 Reference points (not shortlisted):** Gumroad 10% + US$0.50 [S40] → A$29: fee ≈ A$3.40+, net ≈ A$25.60−; A$99: ≈ A$10.40, net ≈ A$88.60; A$299: ≈ A$30.40, net ≈ A$268.60 (USD fixed fee converted at parity for illustration only — actual AUD amount ⬜). FastSpring: no published rate ⬜ [S39]. Lemon Squeezy 5% + 50¢ [S29] — identical arithmetic to §3.4, archived for reference only.

**3.6 Add-ons under Stripe standard (seller-as-MoR):** Stripe Tax Basic no-code +0.5% per taxable transaction [S4] → A$29: +A$0.14; A$99: +A$0.49; A$299: +A$1.50. Tax Complete from A$140/mo (200 transactions/mo, 2 registrations + 4 filings per year, 1-year contract) [S4] — at the proposal volumes (M11-03 families), Tax Basic is the proportionate tier. Dispute exposure: A$25 per dispute received, refunded only if won by manual counter [S2].

**3.7 GST inside the proposal prices (if/when registered):** A$29 incl. = A$26.36 + **A$2.64** GST; A$99 = A$90.00 + **A$9.00**; A$299 = A$271.82 + **A$27.18** (price ÷ 11; 10% rate [S33]). Under MoR options the platform adds/remits GST and the seller receives the net; under Stripe standard the registered seller remits via BAS [S32]. Exports of services/digital products used or enjoyed outside Australia are generally GST-free [S38].

**3.8 Reading of §3:** on a A$29 domestic sale, Stripe standard (A$0.78) is cheapest; Paddle (A$1.95) and MP domestic (A$1.79) cost roughly 2.2–2.5× more but include tax filing/remittance and dispute handling. On international sales the gap narrows sharply: Stripe standard international + FX (A$1.90 at A$29) ≈ MP domestic, while MP international (A$2.33) ≈ Paddle (A$1.95) + the seller's own tax-compliance labour. The MoR premium buys *compliance operations*, not cheaper processing.

---

## 4. Recommendation — **PROPOSAL REQUIRING OWNER APPROVAL**

> This is a proposal for David George's decision (M11 readiness §11-D). It authorises nothing by itself; no accounts will be opened, no spend incurred, no code promoted without separate written approval.

**Primary proposal: Stripe Checkout (standard, seller-as-merchant) + Stripe Tax Basic, single integration for digital and POD physical products.**

Rationale:
1. **Only option covering the whole catalogue.** MP and Paddle both exclude physical goods [S7][S16]; the POD line (paperbacks/workbooks/posters) is core to the M11 proposals [S43].
2. **Cheapest at the proposal price points domestically** (§3) and the fee delta funds a tax agent's annual review instead of a platform subscription.
3. **Zero new architecture.** The M11-04 prototype already implements Stripe Checkout's exact event model (`checkout.session.completed`, `charge.refunded`), v1 webhook signature verification, insert-first idempotency and entitlement revocation [S43] — the documented seam is swapping the hand-rolled verifier for `stripe.webhooks.constructEvent` [S8].
4. **Cash flow:** T+2 settlement + daily payouts to an AUD bank account [S10][S11] vs Paddle's monthly cycle with US$100 minimum [S27].
5. **AU GST is manageable for a sole operator:** below A$75,000 turnover, registration is optional [S32]; Stripe Tax monitors obligations and calculates GST/VAT/sales tax [S4][S12]; exports are generally GST-free [S38].
6. **Data/relationship ownership:** customers, entitlements and order data stay in our own database [S43]; no "Sold through Link" rebranding of receipts, no customer-initiated deletion of transaction objects, custom domains allowed [S5].

**Built-in upgrade path (no rewrite):** because MP runs through the *same* Stripe Checkout integration and can be applied "selectively for specific countries or products" [S3], the digital-only, fully-automated products (PDF/DOCX/PPTX downloads, courses) can later be switched to MP transaction-by-transaction while POD physical products stay on standard Checkout. The M11-04 webhook core is unchanged either way.

**Conditions that would favour the alternative:**
- **Favour Stripe Managed Payments (digital line only)** if: international digital revenue grows to where multi-jurisdiction VAT/GST registration and filing become a real burden (MP files and remits in 80+ countries [S3][S6]); or the owner wants transaction-level customer support and dispute handling fully offloaded [S5]; and the catalogue items are fully automated digital products with eligible tax codes [S7]. Accept: +3.5% per transaction [S3], "Sold through Link" customer-facing branding, no custom checkout domains, Link data-deletion behaviour [S5].
- **Favour Paddle** if: the POD physical line is cancelled or moved to a separate sales channel (e.g. direct IngramSpark/KDP retail), leaving a **pure digital catalogue**; and monthly payouts [S27] are acceptable; and the buyer-side website requirements (published refund policy, matching prices [S21]) are met. Paddle then removes *all* sales-tax liability including US nexus, EU OSS and UK [S15][S24].
- **Never Lemon Squeezy** (shutdown 31 Mar 2027 [S30]); **not FastSpring** (unpublished pricing [S39]); **not Gumroad** (10% flat fee [S40]) except as an emergency stop-gap marketplace for a single digital title.

**Tax-adviser condition (either path):** before go-live, one paid consultation with a registered tax agent on (a) GST registration timing vs the A$75,000 threshold [S32], (b) GST treatment of POD goods printed overseas and drop-shipped to AU consumers (low-value imported goods rules [S37]; Stripe Tax does not calculate these by default [S12]), and (c) GST-free export evidence for international digital sales [S38]. This is advisory spend requiring owner authorisation.

---

## 5. Secure production architecture (M11-04 prototype → production)

The prototype's invariants stay; only the isolation scaffolding is removed, under explicit authorisation. Reference: `../m11/m11-04-storefront-architecture.md` [S43].

### 5.1 Database promotion path (migrate, never db push)
1. Merge `prisma/store.prisma` models (`StoreProduct`, `StoreOrder`, `StoreEntitlement`, `StoreWebhookEvent`, `StoreDownloadEvent`) into `prisma/schema.prisma` — production schema is the single source; the standalone file existed only to keep prototype work invisible to production `prisma generate`/migrations.
2. Generate a **real migration** (`prisma migrate dev --name add_store_models` locally → committed SQL → `prisma migrate deploy` in CI), matching the existing dated migrations in `prisma/migrations/`. `prisma db push` stays **banned** for anything touching Supabase: no drift, reviewable SQL, rollback artefact.
3. Data migration for any keeper rows from the local Docker prototype DB is a one-off script run against the migration, or (simpler, recommended) start production empty — prototype data is synthetic by design [S43].
4. Keep the schema-drift guardian tests green; update the M11-04 "synthetic-only" pins to the new production semantics (real products allowed **only** after go-live authorisation; `synthetic` flag retained for test fixtures).

### 5.2 Webhook secret management
- Live `STRIPE_WEBHOOK_SECRET` (and `STRIPE_SECRET_KEY`) live **only** in Vercel environment variables (production scope), set by the owner via `vercel env add` or the dashboard — **never in chat, never in the repo, never in logs**; the prototype's test-only `STORE_WEBHOOK_SECRET` pattern is replaced, not extended [S43].
- Verification swaps from the hand-rolled node:crypto verifier to `stripe.webhooks.constructEvent` (same v1 scheme — the documented one-function seam [S43][S8]); tolerance for the timestamp replay window stays.
- Secret rotation uses Stripe's roll-with-overlap (both secrets active up to 7 days) [S8] so rotation never drops events; Vercel env update + redeploy within the overlap window.
- If Paddle were ever adopted: same discipline with the Paddle signing secret; verify on the **raw** body via the SDK, not pre-parsed JSON [S21].

### 5.3 Entitlement hardening
- Keep: insert-first idempotency (`StoreWebhookEvent.eventId @unique`), revocation-as-flag (`revokedAt`), fail-closed 404s [S43].
- Add at the trust boundary (webhook → grant): validate `amount_total`/`currency` on the event payload against the `StoreOrder` proposal price before granting (mismatch → hold order, alert, no entitlement); validate `payment_status`/`status` fields rather than trusting event type alone [S8].
- Add reconciliation: a scheduled job (daily) lists recent provider sessions/charges and diffs against `StoreOrder` — catches webhooks lost beyond the 3-day retry window [S8]; Stripe supports manual resend ≤15 days (Dashboard)/≤30 days (CLI) [S8] as the repair path.
- MP-specific (if the digital line upgrades): handle Link data-deletion notifications (subscriptions cancelled; objects deleted) by marking local rows `deletedByProvider` — entitlements must degrade to "contact support", never silently 404 a paying customer's library [S5].

### 5.4 Protected delivery hardening — signed expiring URLs vs session-gated routes

| Criterion | Signed expiring URL (HMAC token in query, TTL) | Session-gated route (current: `/api/store/download/[entitlementId]`) |
|---|---|---|
| Authorisation point | Token creation; URL valid until expiry **regardless of who holds it** | Every request: auth session + unrevoked entitlement row checked live [S43] |
| Revocation latency | Up to TTL (refund→revoke not immediate unless TTL tiny) | **Immediate** (refund webhook flips `revokedAt` → next request 404s) |
| Link sharing | Forwardable until expiry | Requires the owner's session cookie |
| Audit granularity | Needs extra work (token-use logging) | Built-in: `StoreDownloadEvent` per download with sha256 [S43] |
| Infra | Enables CDN/offload (no auth on origin per byte served) | Origin streams every byte (serverless function duration limits on very large files) |
| Complexity | New signing keys, clock/TTL logic, replay questions | **Already built, tested, smoke-proven** [S43] |

**Proposal:** keep the **session-gated route** — files are ≤ tens of MB (PDF/DOCX/PPTX), revocation-immediacy and per-download audit are ministry priorities, and the pattern is already proven end-to-end [S43]. Revisit signed URLs only if a future delivery need (large media, CDN offload, expiring share links for colleges) appears — that is a genuine requirement change, not a hardening gap.

### 5.5 Audit logging
- Retain append-only `StoreWebhookEvent` (full payload) and `StoreDownloadEvent` (sha256, bytes) [S43]; extend the download event with provider transaction id and order status at grant time.
- Log reconciliation-job diffs and any amount/currency mismatch holds (§5.3) as admin-visible events.
- Refunds: keep the flag-based revocation trail; never delete entitlement or event rows (audit preservation invariant [S43]).

### 5.6 Go-live prerequisites (all must hold; each is a gate, not a hope)
1. **Owner written approval** of this proposal (§4), the M11-03 pricing/licence proposals, and any spend (provider accounts are free to open, but tax-agent time and any fees need authorisation).
2. Tax-adviser consultation completed (§4 condition) — GST registration decision recorded.
3. Provider account opened **by the owner** with KYC documents (AU: ABN confirmation / ASIC record [S13]; Paddle would additionally require published ToS/privacy/**refund policy** pages and matching catalogue prices [S21]).
4. Public site pages live and accurate: terms, privacy, **refund policy**, contact route (required by Paddle [S21]; prudent regardless — card-network expectation via Stripe's dispute evidence needs [S2]).
5. Schema promoted via committed Prisma migration on Supabase (§5.1); `prisma migrate deploy` green; drift guardians green.
6. Live keys + webhook secret in **Vercel env only** (§5.2); local `.env` copies never committed; prototype test secret retired.
7. Stripe SDK swapped in at the verification seam; full test-mode pass of the M11-04 smoke script against real Stripe **test** keys (checkout → grant → download → refund → revoke → 404) [S43].
8. One live-mode transaction at the smallest proposal price (A$29 line or a test product at a real low price), owner-present, then refunded — proves the real money path and the refund→revoke path (spend requires authorisation; fee ≈ A$0.78 §3.1).
9. Reconciliation job (§5.3) running and alerting; admin surface (`/store/admin`) no longer synthetic-only-gated but access-controlled as before.
10. noindex removed **only** for the public catalogue pages, per the publication decision tree in M10B — storefront publication is a separate owner decision from payments go-live.
11. Rollback plan recorded: disable checkout button (feature flag), webhook endpoint returns 200-and-ignores, entitlements persist; Stripe account can be closed with no term commitment [S1].

---

## 6. Sources (all retrieved 2026-12-22)

| # | URL | Used for |
|---|---|---|
| S1 | https://stripe.com/au/pricing | Overview fees; refunds free (cards); no setup fees; pay-as-you-go |
| S2 | https://stripe.com/au/payments/pricing | 1.65%+A$0.30 domestic; 3.5%+A$0.30 international (1 Apr 2027 change noted); +2% FX; Adaptive Pricing "starting at 2%"; dispute fees A$25/A$25/Smart Disputes 30%; Instant Payouts 1.5% min A$0.50; Checkout included |
| S3 | https://stripe.com/au/managed-payments/pricing | MP = 3.5% per successful transaction + standard payments pricing; inclusions; selective per-product use; payout-timing claim vs monthly MoRs; MoR definition |
| S4 | https://stripe.com/au/tax/pricing | Tax Basic 0.5% (no-code) / A$0.75 (API) per taxable transaction; Tax Complete from A$140/mo tiers, registrations/filings limits, non-US additional-fees note |
| S5 | https://docs.stripe.com/payments/managed-payments/how-it-works | MoR mechanics: Sold through Link, LINK.COM* descriptor, Link emails/order management, 60-day refund cases, auto-approved refunds, tax retained on refunds in some jurisdictions, dispute handling, no custom domains, data-deletion behaviour, acquiring entities incl. Stripe Payments Australia Pty Ltd |
| S6 | https://docs.stripe.com/payments/managed-payments/tax-compliance | Tax coverage 80+ countries incl. AU domestic + cross-border, EU/UK/US/CA/NZ lists; unsupported-country fallback = Stripe Tax (fees waived on MP); EDP-style liability |
| S7 | https://docs.stripe.com/payments/managed-payments/eligibility | Supported business locations incl. Australia; **physical goods unsupported**; fully-automated digital requirement; tax-code requirement; direct integrations only |
| S8 | https://docs.stripe.com/webhooks | Retries ≤3 days exponential backoff; manual resend 15/30 days; event-ID dedupe; duplicate events; signing secret per endpoint; rotation with ≤7-day overlap |
| S9 | https://docs.stripe.com/refunds | Refunds API/Dashboard; partial/multiple; balance mechanics; 45-day pending failure; refund failure reasons |
| S10 | https://docs.stripe.com/payouts?account-country=AU | AUD settlement → Australian bank accounts; bank-account details; payout schedules (daily/weekly/monthly/manual); first-payout timing |
| S11 | https://docs.stripe.com/payments/balances.md | AU initial settlement timing = 2 business days; first payout 7–14 days |
| S12 | https://docs.stripe.com/tax/supported-countries/asia-pacific/collect-tax?tax-jurisdiction-asia-pacific=australia | Stripe Tax AU: AU-based business collection; AU$75,000 remote-seller threshold; marketplace-responsible sales excluded from threshold; ABN reverse charge; cross-border goods treated as export by default; low-value imported goods not calculated by default; EDP definition |
| S13 | https://docs.stripe.com/acceptable-verification-documents?country=AU&document-type=entity | AU KYC: ABN Confirmation, ASIC Record, ACNC Extract, ABR Extract; document standards |
| S14 | https://docs.stripe.com/payments/during-payment/charge-shipping.md | Checkout shipping rates/collection (physical-goods support) |
| S15 | https://www.paddle.com/pricing | 5% + 50¢ all-inclusive; chargebacks/fraud/buyer support included; tax remittance; <US$10 bespoke; no lock-in, data 100% yours, migratable |
| S16 | https://www.paddle.com/help/start/intro-to-paddle/what-am-i-not-allowed-to-sell-on-paddle | **Physical products prohibited**; software-company focus; human-services exclusion |
| S17 | https://developer.paddle.com/concepts/sell/supported-currencies/ | AUD payment + balance/payout currency; 30+ payment currencies |
| S18 | https://developer.paddle.com/concepts/sell/supported-countries-locales/ | 200+ supported buyer countries; AU/AUD row; MoR tax liability statement |
| S19 | https://developer.paddle.com/webhooks/about/how-webhooks-work/ | At-least-once; event_id dedupe; occurred_at ordering; notification lifecycle |
| S20 | https://developer.paddle.com/webhooks/about/respond-to-webhooks/ | 200-within-5-seconds rule; live retries ≤60 attempts/~2 days; 60×n^1.1 s backoff; sandbox 3 attempts |
| S21 | https://developer.paddle.com/build/go-live-checklist/ | KYC/go-live: website policies, matching prices, contact email, personal/business details; SDK unmarshal on raw body; signing secret ≠ API key |
| S22 | https://developer.paddle.com/build/transactions/create-transaction-adjustments/ | Refund flow via /adjustments; full/partial; worked example with tax totals |
| S23 | https://developer.paddle.com/api-reference/adjustments/create-adjustment/ | Refund adjustments on completed transactions; refund vs credit semantics |
| S24 | https://developer.paddle.com/get-started/how-paddle-works/ | MoR model definition; Paddle assumes payments, tax, PCI, refunds, chargebacks |
| S25 | https://developer.paddle.com/get-started/how-paddle-works/digital-products/ | AU GST explicitly: tax calculated at checkout, Paddle remits, compliant invoices, no thresholds to track |
| S26 | https://developer.paddle.com/build/reports/payout-reconciliation/ | Fee anatomy: paddle_fee, fx_fee ("including margin"), chargeback_fee, retained_fee columns — rates not published |
| S27 | https://www.paddle.com/help/manage/get-paid/when-and-how-do-i-get-paid | Monthly payout schedule; 1st→15th cycle; US$100 min threshold (adjustable to US$100,000); wire/Payoneer; ≤3 working days arrival; US$15 SWIFT fee for certain countries; no on-demand withdrawal |
| S28 | https://developer.paddle.com/partners/embed-billing/get-started/supported-sellers/ | "Only sellers who offer digital goods and services are supported. Physical products aren't supported"; sellers in 200+ countries (embed-billing product) |
| S29 | https://www.lemonsqueezy.com/pricing/ | Shutdown banner; 5%+50¢; MoR tax claims; payouts bank wire/PayPal twice monthly; digital-products design FAQ |
| S30 | https://lemonsqueezy.com/blog/saying-goodbye-to-lemon-squeezy | 16 Nov 2026: new sign-ups closed; processing stops 31 Mar 2027; Managed Payments is the successor; export/migration help |
| S31 | https://docs.lemonsqueezy.com/migration/faq | Wind-down FAQs; no extensions; revenue paid out in full; $50 payout minimum waived on closure; tax documents via Stripe Express/PayPal/Wise |
| S32 | https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst/ | A$75,000 threshold (A$150,000 non-profit); 21-day registration rule; ABN prerequisite; projected-turnover test |
| S33 | https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/how-gst-works | GST = 10% broad-based tax |
| S34 | https://www.ato.gov.au/businesses-and-organisations/international-tax-for-business/gst-for-non-resident-businesses/gst-on-imported-services-and-digital-products | GST on imported digital products since 1 Jul 2017; merchant + EDP operators in scope |
| S35 | https://www.ato.gov.au/businesses-and-organisations/international-tax-for-business/gst-for-non-resident-businesses/how-to-charge-gst/if-you-are-an-edp-operator | EDP operator GST responsibility conditions; **AU-based-merchant digital sales: EDP can assume responsibility by prior written agreement + EDP GST registration**; when merchant remains responsible |
| S36 | https://www.ato.gov.au/businesses-and-organisations/international-tax-for-business/gst-for-non-resident-businesses/how-to-charge-gst/if-you-are-a-merchant | Merchant responsibility; **EDP-responsible sales don't count toward the merchant's GST turnover**; low-value goods + digital scope |
| S37 | https://www.ato.gov.au/businesses-and-organisations/international-tax-for-business/gst-on-imported-goods-and-services/gst-on-low-value-imported-goods | GST on goods ≤ A$1,000 customs value imported to AU consumers since 1 Jul 2018; multi-item consignment exception; >A$1,000 taxed at border |
| S38 | https://www.ato.gov.au/businesses-and-organisations/international-tax-for-business/australians-doing-business-overseas/exports-and-gst | Exports generally GST-free; goods: export within 60 days + invoice; services: used/enjoyed outside Australia |
| S39 | https://fastspring.com/pricing | Custom-quote revenue-share pricing, no published rate; "Physical Goods" product type in quote form |
| S40 | https://gumroad.com/pricing | 10% + 50¢ direct (30% via Discover); MoR handling "ALL your tax obligations" since 1 Jan 2025; physical goods not in prohibited list |
| S41 | https://developer.paddle.com/migrate/other-platforms/lemon-squeezy/ | Paddle corroboration of LS wind-down date + 5% + 50¢ positioning |
| S42 | https://docs.stripe.com/payments/managed-payments (overview) | MP product index (eligibility/tax/how-it-works pages above) |
| S43 | Repo: `docs/biblical-atlas/m11/m11-04-storefront-architecture.md`; `m11-readiness-report.md` §4/§5/§11-D; `m11-05-pod-comparison.md`; `prisma/store.prisma` | Prototype architecture, invariants, smoke evidence, POD provider findings, isolation/promotion comments |

**Retrieval-failure record (rule compliance):** `https://ato.gov.au/business/international-tax-for-business/gst-on-imported-services-and-digital-products/who-charges-gst` (from a search snippet) returned **404**; corroborated from the official `if-you-are-a-merchant` [S36] and `if-you-are-an-edp-operator` [S35] pages instead. `https://developer.paddle.com/webhooks/overview.md` returned **404**; superseded by [S19][S20]. No page 403'd; no paywall/login was accepted anywhere.

---

## 7. NOT VERIFIED / OUTSTANDING register

Items that could **not** be confirmed from official public documentation on 2026-12-22. None may be treated as fact in pricing or planning until verified at account level.

| # | Item | Status | Path to verify (post-approval only) |
|---|---|---|---|
| 1 | Paddle FX margin rate (docs confirm an `exchange_rate` "including margin" and an `fx_fee` report column, but publish no rate) | ⬜ NOT VERIFIED (not published) | Per-transaction API fields after first sandbox/live sale [S26] |
| 2 | Paddle chargeback/dispute fee **amount** (`chargeback_fee` field exists; no published figure; 5%+50¢ claims chargebacks "included" [S15]) | ⬜ NOT VERIFIED (not published) | Paddle support question before signup |
| 3 | Paddle "50¢" fixed-fee currency treatment on AUD-denominated transactions | ⬜ NOT VERIFIED (not stated) | Sandbox transaction breakdown [S26] |
| 4 | FastSpring fee rate (quote-only, revenue-share model) | ⬜ NOT VERIFIED (source-gated: contact-sales) | n/a — de-shortlisted [S39] |
| 5 | Stripe dispute-received fee amount **for MP transactions** (MP docs say a fee applies; standard A$25 assumed, not confirmed for MP) | ⬜ NOT VERIFIED | Stripe support / first MP dispute [S5][S2] |
| 6 | Stripe international-card pricing effective 1 Apr 2027 (change announced, new rates not on the pricing pages) | ⬜ NOT VERIFIED (not yet published) | Re-check stripe.com/au/pricing nearer date [S2] |
| 7 | Stripe Tax Complete registration/filing **for Australia specifically** (tier includes 2 registrations + 4 filings/yr; "additional fees may apply… outside of the US") | ⬜ NOT VERIFIED | Tax Complete plan terms + Stripe Tax support [S4] |
| 8 | Paddle Billing onboarding acceptance of an **Australian sole trader** (buyer-country list is 200+; seller-side acceptance is signup/verification-gated) | ⬜ NOT VERIFIED (source-gated: signup flow) | Paddle application (only after owner approval) [S21][S18] |
| 9 | Stripe Managed Payments **account eligibility outcome** for this business ("Stripe determines access… based on an eligibility review") | ⬜ NOT VERIFIED (source-gated: review) | Apply/enable in Dashboard post-approval [S7] |
| 10 | Stripe maximum refund window for card charges (refunds page fetched does not state a deadline) | ⬜ NOT VERIFIED | API reference / support [S9] |
| 11 | Stripe Adaptive Pricing FX margin above "starting at 2%" (variable) | ⬜ NOT VERIFIED (not published) | Per-transaction fees after activation [S2] |
| 12 | Gumroad AUD payout methods and physical-goods tax treatment (not deep-verified — de-shortlisted) | ⬜ NOT VERIFIED | n/a [S40] |
| 13 | Paddle US$15 SWIFT payout fee applicability **to Australia** ("for certain countries" — list not published) | ⬜ NOT VERIFIED (not published) | Paddle support / first payout [S27] |
| 14 | POD cross-border GST mechanics for goods printed overseas and drop-shipped to AU consumers under a seller-as-merchant model (ATO rules cited [S37], but application to IngramSpark/KDP/Gelato fulfilment topologies is fact-specific) | ⬜ OUTSTANDING — tax-adviser item (§4) | Paid tax-agent consultation (authorisation required) |

---

*Prepared under EV-ATLAS-M12. Every fee, threshold, tax rate and capability above carries a citation retrieved 2026-12-22; unpublished figures are registered in §7 rather than estimated. All recommendations are proposals requiring David George's written approval; nothing is live, nothing has been signed up for, no spend has been incurred.*

**Soli Deo Gloria.**
