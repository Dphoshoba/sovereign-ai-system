# M12 — READY FOR OWNER ACCEPTANCE (consolidated report)

**Programme:** EV-ATLAS-M12 — Commercial, Ministry and Public Launch Preparation.
**Candidate:** branch `hermes/ev-atlas-m12`, tip `486182ae` (draft PR #28 — **verification only; merge forbidden without David George's written GO**).
**Baseline acknowledged:** M11 readiness report at `0b76b16e`. **Production:** v2.1 sealed, untouched. **Cambridge:** SUBMITTED — written permission pending; gates all sale.
**Guards held throughout:** `publicationEligible:false` everywhere; production HOLD; no deployment, public release, live payments, commercial distribution, expenditure, external correspondence or key rotation; synthetic-only commerce; isolated DB only.

---

## 1. Owner review package and protected previews

- **`m12-owner-review-package.html` + `.pdf` (34 pp) on your Windows Desktop** (and in `docs/biblical-atlas/m12/`): self-contained, regenerable (`scripts/atlas/m12_build_package.py`). Contains actual production-build captures (8 surfaces × desktop+mobile), publication sample pages + text extracts from the verified 33-file collection, 9 proposed cover mockups (approved plates, badged PROPOSED), exact contents reconciliation, pricing + sensitivity, commerce recommendation, POD pilot, full 23-shot storyboard + music brief + review checklist, D1–D14, T1–T4 tiers, security section, **approved-vs-pending decision register**, launch gates, signature block. One consolidated review; item approval ≠ publication/launch authorisation (stated in the package).
- Protected previews remain editor-only: anonymous 307→/login on every learn/store surface on the production build; noindex subtree; 36/36 responsive captures + DOM a11y assertions (h1=1, 0 unlabeled inputs, aria-live, landmarks).

## 2. Final recommended product catalogue

Nine families reconciled **byte-exact** against `MANIFEST.json` (`bundle-reconciliation.json`, RECONCILED): master manuscript (docx+pdf) · workbook · 10 chapter packs · master deck (113 slides) · 10 chapter presentations · 11-poster collection · Rod/Ark epilogue collection (4 files) · **flagship complete bundle = all 33 files** · institutional edition (32 files + licensed container). Per-SKU generated items (scripture extracts, deck PDF export) declared, never claimed as manifest entries.

## 3. Proposed prices and complete cost assumptions

Digital 29/19/9/39/5/15/24 · bundle **99** (≈49% off ≈195) · print proposals 24.95–26.95 (manuscript), 14.95–19.95 (workbook), 16.95–44.95 (posters) · institutional 299/749 and 499/1,249. Cost inputs official (Ingram 2026 rate card AUD 2.57+0.1127/pp ≈ **5.27**; KDP 6.42; Gelato unit ⬜ dashboard-gated; shipping/handling ⬜ calculator-gated; payment fees per m12-04 worked examples). Margins: 74–80% at proposal prices before fees/shipping/GST. **All proposals; nothing activated.**

## 4. Free and premium allocation

Free = the complete teaching experience (10 chapters, timeline, genealogies, covenants, 6 explorers incl. the Psalm 110 epilogue, gallery, scripture search, pathways) — meaningful in its own right, pinned by tests. Premium = publications, decks, posters, bundles, institutional licences. UK quotation caps (28.420% / 27.354%) keep **all sale** permission-gated; free online educational use sits in the CUP free allowance.

## 5. Print-on-demand pilot recommendation

**IngramSpark, A4 large-trim premium-colour 70 lb perfect-bound paperback of the master manuscript** (Melbourne print; ≈AUD 5.27/copy; 24 pp ≥ 18 pp minimum; free eProof + free samples; free setup/revisions). ISBN: own via Thorpe-Bowker (AUD 143 one-off — needs authorisation; Ingram free ISBN is US-only). Proof path: eProof → samples → publisher-direct physical proof at cost. Production deltas: PDF/X-1a export pass, cover from template generator, no spine text (<48 pp). Hardback + subscriptions deferred per directive. KDP retained as optional second channel later.

## 6. Payment and fulfilment architecture

**Proposal: Stripe Checkout (standard) + Stripe Tax Basic** (m12-04, 43 cited official sources): only option covering digital + POD physical; cheapest at proposal price points; reuses the M11-04 prototype's exact event model (v1 webhook scheme, insert-first idempotency, refund→revoke) with the documented SDK seam; T+2 AUD payouts; selective upgrade path to Stripe Managed Payments for the digital line; Paddle only if the catalogue becomes pure-digital; Lemon Squeezy excluded (shutdown 2027-03-31). Production architecture: Prisma **migrate** (not push) for the standalone store schema, env-scoped webhook secrets, entitlement + delivery hardening (session-gated vs signed-URL comparison), audit logging, explicit go-live prerequisites. **Condition:** one tax-agent consultation before any go-live (GST registration timing, LVIG drop-ship, export evidence).

## 7. Documentary pilot

`m12-06-documentary-pilot-package.md`: 8–12′ pilot condensing the arc into the prologue + six movements + Rod/Ark culmination; 23-shot storyboard on **existing approved artwork only** (superseded editions never screen-used); quotation-first narration with every non-quotation line individually marked `[DRAFT CONNECTIVE — requires authorial approval]` (15 in the pilot; the blueprint's 17 remain unapproved); music as a **commissioning brief only** (nothing cleared/generated); 30-item safeguard register verbatim with per-item applicability; **silent animatic cut-down** `pilot-animatic-cutdown.mp4` (138 s, frame-verified) as visualisation for review. No paid asset commissioned.

## 8. Institutional ministry plan

Four registry-grounded pathways (all 30 registered discussion questions quoted verbatim); facilitator spec from the real master deck slide ranges; **T1–T4 licence tiers** (church 299/yr or 749 perp.; college 499/yr or 1,249 perp.; multi-site and seminary tiers scaled) as proposals; free-tier safeguard quoted verbatim; partnership outlines as specs, no correspondence sent.

## 9. Security remediation proposal

Phase 0 reconfirmed: **0 credential rows** (inventory re-run, evidence saved). Phase 1 dual-read **implemented on branch, not deployed** (encrypt fail-closed without key; decrypt configured-then-legacy; 7 new tests green). Phase 2 row-atomic re-encryption script **rehearsed in isolation with saved evidence** (dry-run → verified re-encrypt → legacy key dead → idempotent). Historical exposure assessed separately: no historical ciphertext established; limitation stated (DB-only inventory). Activation runbook per phase, each separately authorised; **no rotation performed or needed today**.

## 10. Cambridge permissions dependencies

Written permission pending gates: all sale in every territory (commercial use regardless of quantity), UK caps exceeded (28.420%/27.354%), institutional multi-user copying conditions, POD print runs. Free online education unaffected (CUP free allowance). Submission package on Desktop, submitted & acknowledged; nothing further sent.

## 11. Explicit public-launch gates (unchanged, restated)

1. Cambridge written permission received & recorded. 2. M10-B Phase 0/1 complete. 3. Per-surface `publicationEligible` flips by separate written authorisations. 4. `ATLAS_PUBLIC_LAUNCH=true` with monitoring gates updated in the same change. 5. Commerce keys/secrets under owner control + authorised Store migration. 6. Full verification green on RC + PR + CI + explicit GO.

## 12. Verification summary (M12-08)

- **Hosted CI (equivalent environment), run 51049456231: gates SUCCESS; B12 4,623/4,634 with exactly the 6 recorded hosted-baseline residuals (newsletter ×2, youtube-r1 ×4) — zero atlas/learn/store/connector failures.** Artifact downloaded, exact names verified.
- Local NTFS suite recorded honestly (73 failed/4,532 passed): all failures classified — solo-pass load artefacts or exact baseline names (credential-sdk-init timeout; youtube-r1 ENOENT local media); delta solo-chain evidence in `m12-08-verification.md`.
- Schema-drift guardians 27/27 · editor-boundary 6/6 · eslint 0 · connectors 745 passed · production build 0 · 36/36 captures · transaction smoke PASS ×2 · bundle reconciliation RECONCILED · encryption rehearsal green.
- DB-write audit: all prisma in tests is mocked; only real-DB suite is localhost-gated and self-skips.
- **Final candidate CI (run 51052577429, incl. docs/package/animatic commit): gates SUCCESS; B12 completed success — 4,623/4,634, the 6 failures exact-name identical to the recorded hosted baseline residual.** Artifact downloaded and names extracted.

## 13. Decisions requested (one consolidated review)

A. Pricing/licence table (§3) incl. bundle arithmetic. B. Commerce provider + tax-agent consultation. C. POD pilot + ISBN/proof spend. D. D1–D14 + pilot connectives + music brief + PILOT-NEW artwork requests. E. T1–T4 tiers + free-tier list. F. ENCRYPTION_KEY sequencing (set key + deploy Phase 1 before first connector use). G. Animatic acceptance as pilot visualisation. H. Cambridge follow-ups when permission lands.

**Not decisions:** production HOLD, `publicationEligible:false`, no-correspondence, branch-only work — already fixed by your prior authorisations.

---

*Evidence index: `docs/biblical-atlas/m12/` — m12-02…m12-08 docs, bundle-reconciliation.json, evidence-*.json, covers/, samples/, pilot-animatic-cutdown.mp4, m12-owner-review-package.{html,pdf}; captures in `m11/captures/` (36) + `capture-results-m12.json`. Commits: `1d9b8a88` → `338dffa8` → `486182ae` on `hermes/ev-atlas-m12`.*

Soli Deo Gloria.
