# M11 — EDUCATION, PUBLISHING AND DISTRIBUTION READINESS REPORT

**Programme:** EV-ATLAS-M11 · **Date:** 2026-12-22 · **Branch:** `hermes/ev-atlas-m11` (isolated from production; base `91f98df3`)
**Production:** SEALED at `9e00891f` / tag `v2.1` / deployment `dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w` (www.echoesandvisions.com) — **untouched throughout M11**.
**Guards held:** `publicationEligible:false` everywhere (test-pinned); production HOLD intact; no live payments; no public publication; no external correspondence; no infrastructure spend; no credential rotation; no listing/ISBN/proof orders.

---

## 1. Completed deliverables

| Milestone | Deliverable | Evidence |
|---|---|---|
| M11-01 | Baseline & governance | commit `ac0f0090`: sealed production probes re-verified; collection checksums **ALL OK** (33 files/113 slides/225 refs); Cambridge recorded **SUBMITTED — AWAITING WRITTEN PERMISSION**; monitoring pin synced + dispatch run SUCCESS + local 12/12; reusable-infrastructure audit (no existing payment stack) |
| M11-02 | Free Biblical Education Experience — `/learn` tree (10 surfaces) | commit `c3495080`; atlas suite **187/187** incl. 16 new pins; anonymous **307→/login on 25/25 routes**; editor smoke **10/10 surfaces** (h1 + draft banner + noindex, curl+session evidence); eslint 0; tsc 0 (learn tree) |
| M11-03 | Premium Publication Catalogue — 9 product families | `m11-03-product-catalogue.md`: MANIFEST-exact file inventories + byte counts, AUD pricing **PROPOSALS** grounded in official POD rates, licences, free/premium split, per-family Cambridge dependency, honest register (covers = design tasks; 11-pp workbook & 24-pp spine blockers) |
| M11-04 | Digital Storefront & Entitlements — protected local prototype | `m11-04-storefront-architecture.md` + code (standalone `prisma/store.prisma` with 5 `Store*` models + dedicated lazy client — production schema untouched; HMAC webhook, entitlement delivery, refund→revoke); tests **13/13** (unit + DB lifecycle integration on isolated docker postgres); **full dev-server transaction smoke PASS** twice, incl. post-refactor (`evidence-store-smoke-postrefactor.json`) |
| M11-05 | Print-on-Demand comparison | `m11-05-pod-comparison.md` (306 ln): KDP, IngramSpark, Lulu + Gelato, Blurb + Thorpe-Bowker ISBN; **44 official sources with URLs + retrieval dates**; 28 items formally ⬜ NOT PUBLISHED (never estimated); publication-ready spec deltas per format |
| M11-06 | Multimedia teaching ministry blueprint | `m11-06-multimedia-blueprint.md` (953 ln): 10 chapters 1:1 + all 19 timeline movements; narration drafts with module+entry citations; 17 `[DRAFT CONNECTIVE]` markers; storyboards; asset inventory (12 plates + 20 artwork + 12 NEW requests, none fabricated); music plan (categories only); 11 chapter videos, 18 short-forms, 13-episode podcast; Rod/Ark culmination with **30-item safeguard register machine-verified verbatim** |
| M11-07 | Ministry & institutional distribution strategy | `m11-07-ministry-distribution.md` (302 ln): 6 audiences; 4 pathways from real registry ids (all 30 registered discussion questions quoted verbatim, programmatically checked); facilitator spec (slide ranges verified from the PPTX); T1–T4 institutional licence framework (PROPOSALS); partnership outlines as specs; free-tier safeguard quoted verbatim from the binding split |
| M11-08 | Phase 0 encryption assessment (read-only) + verification suite | `m11-08-phase0-encryption-assessment.md` + re-runnable inventory script; verification evidence in §4 below |

## 2. Protected preview links

All on the isolated dev preview (local worktree server; never deployed):

- **Free education (draft):** `/learn` · `/learn/<chapter-slug>` ×10 · `/learn/timeline` · `/learn/genealogies` · `/learn/covenants` · `/learn/explore` (+ `/learn/explore/<theme>` ×6, `/learn/explore/rod-of-his-strength`) · `/learn/gallery` · `/learn/search` · `/learn/pathways`
- **Storefront prototype:** `/store` · `/store/product/<slug>` ×3 synthetic · `/store/library` · `/store/admin` · APIs `/api/store/{webhook,checkout,refund,download/[id]}`

**Protection evidence:** every `/learn` + `/store` surface requires editor identity while draft — anonymous probes returned 307→/login (learn ×25 routes, store pages) and 401 (store APIs); `robots: noindex,nofollow` on both layouts (test-pinned for learn); dual launch gate (`ATLAS_PUBLIC_LAUNCH` env × per-surface `publicationEligible`, all pinned `false` — pinned by `m11-public-learn.test.ts`); store additionally: isolated local DB only, synthetic-only catalogue (banned-substring pin over every real collection filename/path), `STORE_WEBHOOK_SECRET` fail-closed when unset.

## 3. Product catalogue & pricing proposals

→ `m11-03-product-catalogue.md`. Summary of proposed AUD pricing (ALL proposals requiring owner approval; ALL sales gated on Cambridge written permission):

| Family | Proposed AUD | Grounding |
|---|---|---|
| 1 Master manuscript | digital 29; paperback 24.95–26.95 | Ingram Melbourne 5.27 / KDP 6.42 print cost (official rates) |
| 2 Workbook | digital 19; saddle-stitch 14.95; coil 19.95; group 79 | binding minima per POD §5 (11 pp constraint flagged) |
| 3 Chapter packs ×10 | 9 each; ten-pack 69 | — |
| 4 Master deck (113 slides) | 39 | — |
| 5 Chapter presentations ×10 | 5 each | included in packs |
| 6 Poster collection | digital 15; printed set 129+ship; single 16.95; framed 44.95 | Gelato A3 (only researched A3 provider); unit costs ⬜ dashboard-gated |
| 7 Rod/Ark epilogue collection | digital 24; poster 16.95 | — |
| 8 Complete Atlas bundle | 99 (≈49% vs 195 separate) | bundle arithmetic shown |
| 9 Institutional packages | church 299/yr or 749 perp.; college 499/yr or 1,249 perp. | cross-referenced to M11-07 T1–T4 tiers |

## 4. Storefront architecture & implementation evidence

→ `m11-04-storefront-architecture.md`. Key choices: hosted-checkout shape with provider-agnostic verification core; **no new dependency** (Stripe v1 signature scheme via node:crypto — constant-time compare, ±300 s replay tolerance; SDK swap is the documented seam); **insert-first idempotency** (`StoreWebhookEvent.eventId` primary key); entitlement revocation is a flag (audit preserved); synthetic payloads generated deterministically with sha256 audit per download; checkout/refund simulators sign and self-POST through the REAL webhook path (end-to-end proof, zero provider keys).

**Transaction smoke (isolated DB, editor session) — every step observed:**
catalogue 200 (3 synthetic products + prototype banner) → checkout → order created → signed webhook 200 → **granted** → library lists entitlement → download 200, **`X-Content-Sha256` header == body sha256**, payload synthetic → refund → **revoked** → post-refund download **404** → library shows REVOKED → unsigned webhook **400** → bad-signature **400** → anonymous `/store` **307→/login** → anonymous checkout **401** → admin 200.

**Verification suite status (M11-08):**

| Gate | Result |
|---|---|
| Atlas + store tests | **200/200** (11 files) — gate job 2026-12-22 |
| eslint (all new/changed dirs) | **0 errors** — gate job 2026-12-22 |
| Type-check | production build TypeScript check **passed** (BUILD_FINAL_EXIT=0, 14.1 min) |
| Production build | **BUILD_FINAL_EXIT=0** (post-fix tree: banner contrast + store schema split) |
| Accessibility | DOM assertions on all 7 captured surfaces: h1=1, 0 unlabeled inputs (23 inputs), aria-live present, noindex ✓; contrast defect found & fixed (matrix) |
| Responsive | 21/21 captures OK (7 surfaces × 390/768/1440) on the production build; vision-checked mobile landing + desktop catalogue |
| Security/entitlement | full transaction smoke PASS post-refactor (`evidence-store-smoke-postrefactor.json`); anon fail-closed on production build (307/307/401); unsigned/bad-sig webhook 400 |
| Platform regression | exact-name analysis vs FINAL-012: 17/27 solo-pass parallel-load artefacts; 8/27 recorded baseline families; **2 genuine M11 defects found & fixed at root** (schema-drift guardians 27/27 green post-fix; api-editor-boundary 6/6 green post-fix); zero unexplained failures |
| Rollback plan | findings.md §Rollback ✓ — branch-only work; production untouched; container disposable; Store models now in standalone schema (production generate/migrate never sees them) |

## 5. Print-on-demand comparison

→ `m11-05-pod-comparison.md`. Headlines (all officially sourced, retrieval-dated 2026-12-22):
- **A3 posters: Gelato only** among researched providers (KDP/Ingram/Lulu/Blurb: no A3); AU local production; unit costs ⬜ account-dashboard-gated.
- **Workbook (11 pp) is below every perfect-bind minimum** — saddle-stitch (Ingram 4–48 pp) or Lulu coil now; expansion (authorial decision) unlocks all bindings. KDP excluded at current page count.
- **Manuscript print cost:** IngramSpark Melbourne A4 24 pp premium colour ≈ **AUD 5.27**/copy; KDP **AUD 6.42**; hardback needs ≥48 pp for spine text → deferred or jacket-less.
- **ISBNs:** Thorpe-Bowker (official AU agency) AUD 88/10-block + AUD 55 setup (spend requires authorisation); provider free ISBNs are US-only (Ingram) or Amazon-only (KDP).
- **No official ordering API at KDP or IngramSpark** (verified absent — not silently assumed); Lulu Print API + Gelato REST API exist with sandboxes.
- Nothing published, purchased, ordered or contacted; no charges incurred.

## 6. Documentary & multimedia production blueprint

→ `m11-06-multimedia-blueprint.md`. *From Creation to Eternity — The Unfolding of God's Redemptive Purpose*: prologue + 10 chapters (1:1 registry order) + Rod/Ark epilogue culmination; ≈110–125′ envelope; narration quotation-first with connectives explicitly marked for authorial approval; storyboards with KJV-identified Scripture refs; 12 NEW-asset requests (never fabricated as available); music = licensing categories only ("clearance required"); 30-item pinned safeguard register reproduced verbatim and machine-verified (ram-not-lamb, anchor-WITHIN-the-veil, synthesis-not-definition, Rapture-before-return, Spirit-as-Person, delivered-up-not-lost, etc.); no-dates rule for on-screen chronology.

## 7. Security assessment (Phase 0, read-only)

→ `m11-08-phase0-encryption-assessment.md`. Findings: exactly **one** production writer of encrypted data (Gmail OAuth callback → `ConnectorConnection`); **zero `decrypt()` callers** (ciphertext would be write-only); live DB inventory: **0 rows** in `ConnectorConnection`, `Connector`, and `ConnectorCredential` → **exposure is latent, not actual** — the committed dev-fallback key currently protects nothing. The callback is also unwired to real sessions (`user_placeholder` TODO). Recommendation (proposal): set `ENCRYPTION_KEY` + deploy the dual-read change **before** first connector use — then re-encryption is a no-op and every credential is preserved by construction. **No keys rotated; no records altered** (per authorisation).

## 8. Cambridge permission conditions still outstanding

- Written permission: **SUBMITTED — AWAITING** (acknowledged; recorded at M11-01).
- ⬜ fields in `cambridge-permission-request-DRAFT.md`: print quantities, retail prices, print-on-demand estimates, business contact details (David provides privately).
- Open question flagged for the permission file (M11-03 Family 9): multi-user institutional copying conditions — to be confirmed from the written response, never assumed.
- Until permission: free non-commercial online education within CUP's free allowance; **any sale blocked** (28.420% / 27.354% quotation measures exceed the UK 25% cap; commercial use always requires permission regardless of quantity).

## 9. Implementation costs & operational dependencies (no spend incurred)

| Item | Cost (official figures) | Status |
|---|---|---|
| ISBNs (Thorpe-Bowker) | AUD 88 (10-block) + AUD 55 setup | requires authorisation |
| Print proofs | Ingram print proof + ≤5 KDP proofs + Gelato A3 samples — unit costs per provider pages; Gelato unit prices ⬜ dashboard-gated | requires authorisation |
| Gelato+ (optional) | A$45.99/mo or A$359.99/yr | stay on free tier until volume |
| Payments (future, M10-B) | Stripe/PayPal account + keys | not activated; prototype needs none |
| Music/score clearance | budget envelope TBD (D8) | nothing cleared or claimed |
| Documentary production | vendor/commissioning scope (D11) | blueprint only |
| Infrastructure | none new — prototype runs on existing hardware + disposable docker container | no cloud spend |

Operational dependencies: Cambridge written permission (sales); David's pricing/licence approvals (M11-03); authorial acceptance of regenerated collection v1 (MANIFEST stamp still "pending authorial acceptance" — D7); content expansion decisions for workbook/hardback (authorial); `ENCRYPTION_KEY` sequencing decision (§7).

## 10. Final public-launch acceptance criteria (unchanged gates + M11 additions)

1. Cambridge written permission received, recorded, and quotation conditions satisfied per territory.
2. M10-B roadmap Phase 0/1 completed as written (editorial acceptance, launch checklist).
3. Per-surface `publicationEligible` flips — each a **separate written authorisation**, each test-pinned.
4. `ATLAS_PUBLIC_LAUNCH=true` set only with all flips authorised; monitoring gates (EV-OPS-01 atlas checks) updated in the SAME change to expect public responses.
5. Commerce (if any): real provider account + keys under David's control, live webhook secrets, migration authorised for `Store*` models (or commerce schema re-approved), refund/revocation re-verified against the live provider.
6. Full verification suite green on the release candidate (tests/type-check/lint/build/a11y/responsive/security/regression) + PR + CI + explicit GO (FINAL-018 pattern).
7. publicationEligible flips and launch-flag changes remain distinguishable from authorial approval (FINAL-009 discipline).

## 11. Genuine decisions requiring David George's approval

**A. Publishing & commerce**
1. Approve/amend the M11-03 pricing & licence proposals (9 families) — or defer until Cambridge permission lands.
2. POD provider stack: IngramSpark + KDP + Gelato (posters) with Lulu Print API as future storefront engine? (m11-05 §8 decision 1)
3. ISBN strategy: Thorpe-Bowker 10-block (AUD 143 total spend — requires authorisation) vs free provider ISBNs.
4. Workbook path: publish 11 pp saddle-stitch now vs expand to ≥32 pp first (authorial content decision).
5. Poster paper tier (premium matte 200 gsm / archival 250 gsm / both) + hanger vs framed.
6. Hardback timing: defer to ≥48 pp vs 24 pp jacket-less now.
7. Proof-budget authorisation (Ingram + KDP + Gelato samples).
8. API integration scope (Lulu + Gelato sandboxes first; Ingram/KDP manual).
9. Gelato+ subscription — remain free-tier until volume.
10. Optional 6×9/8×10 trade re-layout (authorial).

**B. Multimedia (m11-06 D1–D14)** — structure/runtime envelope (D1); approval of each `[DRAFT CONNECTIVE]` line (D2); registry-order confirmation (D3); no-dates rule (D4); plate draft-metadata reconciliation for screen use (D5); plate 05 intake note review (D6); regenerated-collection acceptance status for companions (D7); music clearance programme + budget (D8); KJV territory position verification (D9); HOLD applies to all multimedia tiers (D10); NEW-01…NEW-12 asset commissioning incl. ram-only lock and containment-locked anchor animation (D11); short-form/podcast lists + safeguard-caption rule (D12); narrator casting + KJV pronunciation standards (D13); verification-gate ratification (D14).

**C. Ministry (m11-07 decisions 1–7)** — pathway approval incl. every `[DRAFT]` question; licence tier framework + AUD ranges + recurring-model and concession-pricing positions; free-tier "selected introductory resources" list; facilitator production timing (now as protected drafts vs post-Cambridge); pilot programme design criteria; international territory posture (worldwide vs UK-exclusion fallback); epilogue as optional free small-group session.

**D. Security & platform**
- `ENCRYPTION_KEY` sequencing: authorise setting the key + dual-read deploy BEFORE first connector use (recommended; makes re-encryption a no-op).
- Storefront direction: adopt Stripe Checkout when commerce is authorised, or evaluate merchant-of-record (Lemon Squeezy/Paddle) for AU GST handling first.

**Not decisions (already fixed by prior authorisations):** production HOLD; publicationEligible:false; no correspondence without explicit authorisation; branch-only M11 work.

---

*Prepared under EV-ATLAS-M11 §M11-09. Every claim above is backed by a committed artifact, a recorded command result, or a cited official source with retrieval date. Nothing fabricated: unavailable figures are marked ⬜ NOT PUBLISHED; draft authorial lines are marked; proposals are labelled proposals.*

**Soli Deo Gloria.**
