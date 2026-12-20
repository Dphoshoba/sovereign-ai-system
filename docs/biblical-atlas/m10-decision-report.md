# M10 Decision Report — consolidated release conditions and FINAL-010 closure (2026-12-21)

**Verified candidate:** `hermes/ev-atlas-06r-batch-01-corrections` @ `50ffe6ca` (FINAL-010 closure; lineage `af870b66` → FINAL-007 `a6eaf8b0` → FINAL-008 `5a0aea46` → FINAL-009/010 `50ffe6ca`+) · **Production HOLD IN FORCE** — no deployment, public publication or external correspondence without David George's explicit authorisation.

## 1. Engineering state — COMPLETE, verified at the candidate

| Gate | Result |
|---|---|
| Atlas test suite | **171/171** (incl. FINAL-002 12 refinement pins + FINAL-005 Hebrews 7:22 shared-wording pin + TR-14 Psalm 110:1–7 pins + FINAL-009/010 reconciliation and protected-delivery pins) |
| TypeScript / ESLint | 0 / 0 |
| Production build (systemd-scope recipe) | **BUILD_EXIT=0 at the FINAL-010 candidate (`50ffe6ca`)** — compile 4.1 min, 685/685 static pages in 70 s (prior candidate build also 0: `release-candidate-report.md` addendum) |
| Integration rehearsal vs origin/main | ahead 670 / behind 12; exactly one conflict (`vercel.json`); sanctioned union recipe ready (`final-release-runbook.md`) |
| Anonymous security probes | fail-closed: hub 307→/login, gallery 307→/login, artwork routes 404 (incl. v3); admin surfaces unchanged (307) after the nav edit |
| Navigation integration (FINAL-007) | "Biblical Atlas — From Creation to Eternity" entry added to the editor-gated admin nav (`app/admin/layout.tsx`, beside Articles); pinned by `atlas-nav-integration.test.ts` (2 tests); Atlas reachable via normal navigation, not an article, no project duplication; article administration, editor-only access, publication guards and noindex untouched |
| Regenerated collection v1 | 33 files, all sha256 verified on disk, zip integrity clean; **now registered for protected editor-only delivery** (FINAL-010 §3: `regen-*` registry entries + second fixed delivery root under the same allowlist guards; facts ≡ MANIFEST.json pinned by test); master presentation **113 slides** reconciled to the approved 108-slide original (107/108 covered; single divergence = authorised TR-03 rewrite), original visual design restored, notes on every slide |
| Artwork preservation | inventory 18/18 + registered resources 6/6 checksum-verified; originals, v2 editions, v3 edition and R8 panorama all present and unmodified (R8 sha256 `1d58439bd3919e1b…` re-verified) |
| Storage | ≈144 MiB atlas content (`m07-integration-storage-readiness.md`) |

## 2. Editorial/theological state — COMPLETE

- C.1–C.12 **CONFIRMED** (FINAL-005 §1) with the shared Hebrews 7:22 wording corrected to "Christ is the Surety of the better covenant" everywhere + pinned.
- E.5 front matter **ACCEPTED** (FINAL-005 §2) on the documented full-resolution inspection.
- E.9 deviations: plates 02/05/07 **ACCEPTED**; plate 06 **v3 ACCEPTED AS FINAL** (FINAL-006 §1) incl. the accurate partial quotation of 1 Kings 8:27; no v4 required; `corr-temple-fixed-sanctuary` closed — verified.
- Psalm 110:1–7 exposition **PRESERVED COMPLETE** (FINAL-006 §4) — quotation measurements are recorded facts, not dilution targets.
- J regenerated collection + 113-slide presentation **CONDITIONALLY ACCEPTED** (FINAL-006 §3) — closes when conditions 3 and 4 below are met.

## 3. Outstanding release conditions (the ONLY remaining gates)

**Condition A — Permissions (F.1) — HYBRID MODEL AUTHORISED (FINAL-008), WORLDWIDE POD MODEL APPLIED (FINAL-010 §5):** David confirmed the hybrid publishing model (free online biblical education + paid premium publications). Under the verified CUP conditions, paid distribution is commercial → **written permission required regardless of quantity**. The consolidated application (all formats, worldwide, **print-on-demand** — no fixed print run exists, stated honestly, both use classes, exact per-work percentages, 63-verse union, the two quotation-dense Psalm 110 epilogue publications named explicitly, KJV source statement, notice matrix) is **COMPLETE-DRAFT — NOT SENT**. Outstanding from David, in ONE confirmation (narrowed from six items — the print-run question is removed by the POD model): (1) free/paid allocation per work; (2) retail prices, or instruction to state "to be determined at launch"; (3) distribution estimates, or instruction to state "undetermined; POD per-order fulfilment"; (4) business contact details; (5) submission authorisation for permissions@cambridge.org. No paid UK distribution of any KJV-quoting work before CUP's written approval. → `cambridge-permission-request-DRAFT.md`

**Condition B — Authenticated walkthrough (M06):** preview live at `http://localhost:3111` on the verified candidate. David enters his credentials **privately** (never via chat/agent). **Progress (FINAL-009, 2026-12-21):** author authenticated and confirmed hub desktop rendering (screenshots); A0 navigation entry live; status labels reconciled against the decision registers (authorial approval vs publication authorisation now distinguished everywhere); hub epilogue entry (R8 → Rod of His Strength / Ark of Salvation explorers) added + pinned; anonymous fail-closed probes and at-rest download-integrity checksums re-verified. Remaining in-session: B responsive matrix, B2 accessibility pass, C non-editor denial, D live download hash comparison, E sign-off (`m06-authenticated-walkthrough.md` evidence log).

**Condition C — Blockers B1–B12:** re-verified at the final candidate (FINAL-010 §7, `release-blockers.md` table): **resolved with evidence — B1, B2, B5 (conditional on B4), B6, B7, B11**; **B3 consolidated** into one visual correction sheet (`artwork-correction-sheet-final.md`) awaiting a single David decision (plates 04/09/10 show no defect in the shipped bytes; plate 08 internally qualified; plate 01 verification outstanding as a distinct asset from the E.5-accepted front-matter proof); **B4 in progress** (author screenshots + agent evidence; in-session remainder needs his credentials); **B8 external** (CUP application complete-draft, worldwide POD model); **B9/B10 authorise-at-GO**; **B12** full-suite re-run recorded — production-grade CI verification remains the one pre-promotion step at GO.

**Condition D — M10 GO decision:** explicit authorisation from David. At GO: runbook integration recipe (merge origin/main, `vercel.json` union, gates re-run on merged tree), PR (human opens/approves — agent never self-merges), tag `v2.1` on the merged commit, Vercel deploy via normal pipeline, post-deploy smoke (editor-gated atlas routes, public routes unaffected, crons registered). Rollback: Vercel instant rollback → `git revert -m 1` + redeploy → no data layer (release runs no migrations); artwork rollback = re-point registry entry. Abort criteria re-HOLD: any conflict beyond `vercel.json`, gate failure on merged tree, unresolved permissions for in-scope territories, any anonymous 200 on an atlas route. → `final-release-runbook.md`

## 4. Decision requested (single)

> **M10 GO** — once Conditions A–C are satisfied; or **HOLD** (default; current state).

## 5. Hybrid publishing structure — prepared for implementation (FINAL-010 §4)

Confirmed model: **free online biblical education alongside paid premium publications**. Proposed product allocation (implementation-ready; **final allocation subject to David's confirmation**):

| Tier | Products | Surfaces today |
|---|---|---|
| **Free** | Interactive web atlas: hub, ten chapters, seven theme explorers, master timeline, genealogies, covenants, gallery (12 plates), epilogue explorers; on-screen KJV teaching text | Editor-gated preview now; public exposure only at M10+ with publication authorisation |
| **Premium** | Complete downloadable collections: reconciled 33-file master collection (ZIP), master manuscript (DOCX/PDF), workbook, 10 posters, 10+1 presentations, epilogue set, Scripture index — all now registered for **protected editor-only delivery** (FINAL-010 §3); printed collections via **print-on-demand** | Protected delivery route now; storefront/paywall = post-M10 work item, out of scope for this phase |

Implementation notes: no new code is required to hold this structure — the delivery allowlist already serves both original and reconciled editions under editor auth with `publicationEligible: false` everywhere; the free/premium split becomes a routing + entitlements decision at M10+ (public exposure of free surfaces, paywall for premium), each requiring its own authorisation. The Cambridge application (Condition A) covers both tiers in one request.

## 6. M10 closure — the ONLY genuine remaining items (FINAL-010)

**Authorial decisions (three, each a single instrument):**

1. **Visual correction sheet decision** (`artwork-correction-sheet-final.md`) — closes B3 and unblocks chapters 01/04/08/09/10: (a) close register entries 4/8/9 as verified (plates 04/09/10 carry **no defect in the shipped bytes** — full-resolution inspection evidence, checksums unchanged since import); (b) plate 08 — accept as delivered (internal KEY TRUTHS qualification: "never lost by God") or commission the panel-2 label; (c) plate 01 (`image2.png`) — verify as shipped (distinct asset from the E.5-accepted front-matter proof `image1.png`) or commission; production-ready prompts included for any commissioned edition.
2. **Hybrid product allocation** — confirm the free/premium split proposed in §5.
3. **CUP confirmation** — the five items in Condition A (allocation, prices-or-TBD, estimates-or-POD, contacts, submission authorisation).

**External permission:** Cambridge University Press written approval (Crown KJV rights) — application complete-draft, awaits item 3 above, then CUP's response. No paid UK distribution before it.

**Walkthrough completion (in-session, David's private credentials):** B responsive matrix, B2 accessibility pass, C non-editor denial, D live download-hash comparison, E formal sign-off (`m06-authenticated-walkthrough.md`). Everything verifiable without credentials is already verified and pinned (FINAL-010 §6).

**Final deployment authorisation:** the single **M10 GO** (Condition D). At GO the runbook executes: merge recipe (`vercel.json` union), gates on merged tree, B12 verification on production-grade CI, PR, tag `v2.1`, deploy, post-deploy smoke; rollback and abort criteria pre-recorded.

Soli Deo Gloria — To God Alone Be the Glory.
