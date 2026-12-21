# Biblical Atlas — Authorial Review Decision Log

Decisions are recorded **only** from David George's explicit words, with identity and timestamp. Assignment of reviewer ≠ approval. This log is the authoritative record; review-pack files carry empty decision blocks until transcribed here.

## Decision stages (AUTH-001 §4 — never conflated)

1. **Authorisation to implement corrections** — permission to change content per directives.
2. **Corrections implemented** — changes committed with authorial-review provenance.
3. **Corrections verified** — tests/type-check/lint green; packs regenerated.
4. **Final authorial approval** — David George's explicit acceptance of the corrected versions.
5. **Publication eligibility** — fail-closed guard requirements (editorial approval + scripture verification + artwork verification per record).

| Item | Stage 1 | Stage 2 | Stage 3 | Stage 4 | Stage 5 |
|---|---|---|---|---|---|
| TR-01 (C01–C05 + F01) | ✅ AUTH-001; F01 wording **AUTH-002** | ✅ `33cbd340` + F01 + AUTH-002 verbatim restructuring | ✅ 152/152, tsc 0, eslint 0; pack checksum `391e481fe88adc10` | ❌ pending confirmation of revised passage | ❌ blocked (fail-closed) |
| TR-02 (C01–C04 + F01) | ✅ AUTH-001; F01 wording **AUTH-002** | ✅ `33cbd340` + F01 + AUTH-002 verbatim restructuring | ✅ same; pack checksum `43d67ed069a09fb5` | ❌ pending confirmation of revised passage | ❌ blocked (fail-closed) |
| Plate 02 corrected edition | ✅ AUTH-001 | ❌ awaiting actual artwork | — | ❌ | ❌ |
| Front-matter proof | — (decision deferred until visual inspection) | — | — | ❌ | ❌ |

## Batch 1 — TR-01, TR-02 + artwork (2026-12-17)

**Reviewer:** David George — **assignment explicitly CONFIRMED by EV-ATLAS-06R-AUTH-001** (confirmation of assignment is not approval of any item).
**Disposition:** **CORRECT AND RESUBMIT** (directive: `EV-ATLAS-06R-batch-1-corrections.md`; authorisation: `EV-ATLAS-06R-AUTH-001.md`; baseline `8b12d466`; implementation branch `hermes/ev-atlas-06r-batch-01-corrections`).

| Item | Decision | Instructions | Implementation |
|---|---|---|---|
| TR-01 The Promised Seed | **Correct** (not approved) | TR01-C01…C05 | Implemented in `promised-seed.ts`, `milestones.ts` — see `review-pack/batch-1-reconciliation.md` |
| TR-02 Matthew & Luke genealogies | **Correct** (not approved) | TR02-C01…C04 | Implemented in `matthew-1.ts`, `luke-3.ts`, new `genealogies/teaching.ts` |
| Plate 02 (`image12.jpg`) | **Corrected edition REQUIRED** | Remove genetic claims; label maternal-line reading; include Mary in milestone presentation; verify embedded refs; high-contrast lettering; original preserved | Recorded in `corrections.ts` (both entries) + artwork registers; corrected edition awaits actual artwork (B11-style intake: real bytes + checksum only) |
| Front-matter proof (`image1.png`) | **Held open** pending inspection of the actual image | — | `corr-front-lettering-review` remains open; no decision recorded |
| Reviewer assignment (all 10 corrections) | Proposed; **confirmed in practice for Batch-1 items** by this decision | — | Registers note confirmation state per item |

**Approval status after Batch 1:** TR-01 and TR-02 remain **NOT APPROVED** — corrected versions regenerated in `review-pack/` (new checksums) await David George's re-inspection and explicit acceptance. No blocker closed. Production HOLD unchanged.

## Pending batches

Batch 2 (TR-03, TR-04) · Batch 3 (TR-05, TR-06) · Batch 4 (TR-07, TR-08) · Batch 5 (TR-09, TR-10) · Batch 6 (TR-11–TR-13) · Batch 7 (TR-14) — all AWAITING DECISION; plates 01, 03–10 + front proof await per-item artwork decisions.

## EV-ATLAS-FINAL-002 — M09 authorial decisions (David George, 2026-12-19)

Directive archived verbatim: `EV-ATLAS-FINAL-002.md`. Baseline `v2.1-ev-atlas-rc1` @ `94e0c6a2`. Decisions recorded from the directive's explicit words:

| Item | Decision |
|---|---|
| B.2 TR-01 | **CONFIRMED** — AUTH-002 TR01-F01 wording |
| B.3 TR-02 | **CONFIRMED** — AUTH-002 TR02-F01 wording |
| A dossier | **ACCEPTED** as basis for final reconciliation |
| D ledger | **RATIFIED** — implemented objective corrections |
| C.1–C.12 (TR-03…TR-14) | **REFINEMENTS AUTHORISED** per the directive's twelve area-specific instructions (implemented under FINAL-002 §1; see ledger rows FINAL2-F…) |
| E.2 Plate 02 spec | **APPROVED** (spec only — corrected edition NOT approved until actual file inspected + accepted) |
| E.4 Plate 06 spec | **APPROVED** (same boundary) |
| E.5 Front matter | **RETAINED PENDING** full-resolution inspection |
| E.6 Optional variants | Substantive inconsistencies: resolve before public distribution; purely aesthetic: deferred |
| F.1 Permissions | Reconciled per §5: proportions against each final publication; verify current CUP terms; **no inference of permission from counts**; correspondence still requires specific authority + confirmed distribution details — NOT sent |
| G scope | **OPTION A ADOPTED** — complete Biblical Teaching Platform incl. epilogue + available essential resources; documentary + optional cinematic variants deferred to separate media milestone; scope register to be updated |
| §2 standardisation | **AUTHORISED** — Aus/British English in original teaching; KJV spelling preserved in quotations; ambiguous refs fully qualified; display titles/punctuation/typography standardised without breaking routes; manuscript-origin labels corrected; TR-04/TR-12 comparison gaps resolved |
| §4 regeneration | Authorised as ONE coordinated pass (10 deliverable classes) after remaining editorial + artwork dependencies satisfied |

**Boundaries preserved:** R8 master panorama unchanged (incl. the three identifiable chains connected to the ship); originals never overwritten, corrected editions registered separately with checksums + provenance; no replacement artwork approved until its actual file is inspected and accepted; production HOLD until separately lifted; no deployment/provisioning without explicit authorisation.

## R8 — Master artwork authorial acceptance (2026-12-18)

**Decision:** David George — **APPROVED master illustration for integration**: "The Rod of His Strength and the Ark of Salvation".
**Supplied file:** `Ark of Salvation_ Three Golden Chains.png` → intaken unmodified as `content/biblical-atlas/artwork/epilogue-panorama-rod-dove_v1.png` · 1670×941 PNG · 3,431,525 bytes · sha256 `1d58439bd3919e1be524237d946be73f297bca4c922660dca88c986f8138cdd6` · thumbnail derivative `thumb_epilogue-panorama-rod-dove_v1.jpg` (420×237, sha256 `d8276f587a8e30266be76eabb7a3aadc44a3d5bfeeb1914e691a2ed9aaa8ca0d`).
**Agent verification before intake:** visual inspection against the acceptance checklist — all ten identity elements present (Christ enthroned in Zion with rod; prominent white dove; heavenly anchor; chains lettered THE PROMISE / THE OATH / THE ANCHOR; vessel lettered ARK OF SALVATION; liberated humanity entering; sea consequences unlabelled; submitting kings); lettering spelling correct; three chains recorded as illustrative devotional framework (Hebrews 6:17-20), not lexical definition.
**Registered:** gallery plate 11 (`atlas-plate-11`, explorer-owned via `rod-of-his-strength` illustration record, artworkState `approved`); artwork inventory + thumbnail allowlist entries; epilogue explorer view renders it via the shared IllustrationViewer; R10/R11 candidate drafts regenerated with the artwork embedded (placeholders replaced).
**Scope (verbatim boundary):** this approval applies specifically to the supplied master illustration. It does not approve other artwork, theological content or production deployment. Plates 02/06 corrected editions, front-matter proof and all theological decisions remain open. Production HOLD unchanged.

## EV-ATLAS-FINAL-002 — M09 authorial decisions (2026-12-19)

**Decision:** David George — directive archived verbatim in `EV-ATLAS-FINAL-002.md`. Summary of record:

- **Batch 1 final confirmation GRANTED:** B.2 (AUTH-002 TR01-F01) and B.3 (AUTH-002 TR02-F01) wording confirmed. Batch 1 moves from "implemented, awaiting final confirmation" to **CONFIRMED** (stage 4 of 5; publication eligibility still gated by M10).
- **A (dossier) accepted; D (M02 objective corrections) ratified.**
- **TR-03…TR-14 refinements AUTHORISED** per the twelve per-area directives (§1). Authorisation to implement — area-text approval follows implementation + verification (five-stage discipline).
- **Editorial standardisation authorised (§2):** Australian/British English in original teaching; KJV spelling preserved inside quotations; ambiguous references fully qualified; display titles/punctuation/typography standardised without breaking routes; manuscript-origin labels corrected where material was subsequently developed; TR-04/TR-12 manuscript-comparison evidence gaps to be resolved.
- **Artwork (§3):** E.2 + E.4 correction specifications APPROVED; E.5 front matter RETAINED PENDING full-resolution inspection; E.6 substantive inconsistencies resolved before public distribution, aesthetic variants deferred; R8 master preserved unchanged; corrected editions registered separately with checksums + provenance; **no replacement artwork approved until its actual file is inspected and accepted**.
- **Release scope (§6): OPTION A ADOPTED** — complete Biblical Teaching Platform incl. epilogue + available essential resources; documentary production + purely optional cinematic variants deferred to a separate media milestone; scope register to be updated.
- **Permissions (§5):** reconcile assessment + draft; proportions against each actual final publication (not Bible totals); verify current CUP terms; written clarification where required — but **external correspondence still requires specific authority + confirmed distribution details; permission must not be inferred from quotation counts**.
- **Regeneration (§4):** ONE coordinated regeneration (10 deliverable families) after remaining editorial + artwork dependencies satisfied.
- **Verification (§7) / autonomous execution (§8) / final report (§9)** as directed. Production HOLD remains until separately lifted.

## EV-ATLAS-FINAL-005 — final reconciliation decisions (2026-12-20/21)

**Decision:** David George — final reconciliation directive (ten items). Summary of record:

- **C.1–C.12 theological acceptance CONFIRMED**, subject to one shared-wording correction, implemented and pinned: everywhere Hebrews 7:22 grounds the suretyship the text now reads **"Christ is the Surety of the better covenant"** (`explorers/priesthood.ts` comparison table + two-oaths entry, `chapters/covenants-of-god.ts` New Covenant section, `explorers/covenants.ts` mediator + relationToChrist). Regression pin: "final reconciliation: shared Hebrews 7:22 wording is the authorised sentence everywhere".
- **E.5 front matter ACCEPTED** on the basis of the documented full-resolution inspection (PASS: zero spelling/reference defects; five covenants per TR-04; seven-theme table range-verified). Acceptance recorded here per FINAL-005 §2; the inspection evidence stands in `review-pack/artwork-agent-inspection.md`.
- **E.9 deviations ACCEPTED for plates 02, 05, 07** as delivered (exact spec-vs-file wording recorded in `e9-deviation-verification.md`).
- **Plate 06 v3 INTAKEN** (FINAL-005 §3): supplied as `06_The_Dwelling_of_God_v3.png`, 1672×941 PNG, 3,036,427 bytes, sha256 `d71df7141bc6df68c59d910274ab91bfc45f1766d9a28a51c2d19d4f56db79dd`; thumbnail `thumb_image16_v3.jpg` (420×236, sha256 `0350b84ceaf9b22b…`). Agent full-resolution inspection: Solomon's Temple quotation now **verbatim KJV** — "the heaven and heaven of heavens cannot contain thee" (1 Kings 8:27) — correcting v2's "Heaven and the heaven of heavens…"; "A fixed earthly sanctuary" heading, eight-stage progression and Revelation 21:22 banner retained. **Residual deviation recorded:** opening clause "But will God indeed dwell on the earth?" remains omitted (partial quotation with attribution; negation intact) — referred for authorial judgement (accept partial quotation or require v4). Predecessors `image16.jpg` and `image16_v2.png` preserved unchanged and registered superseded.
- **R8 master panorama preserved unchanged** — re-verified 2026-12-20: sha256 `1d58439bd3919e1be524237d946be73f297bca4c922660dca88c986f8138cdd6`, 1670×941, 3,431,525 bytes.
- **J (regenerated collection) acceptance remains CONDITIONAL** on completion of this reconciliation (deck reconciliation, exact permissions measurements, refreshed package, final-RC verification, walkthrough).
- **Permissions:** exact word-level measurements replace tiered bounds for the final publications (`review-pack/exact-quotation-measurements.json`); the CUP letter is refreshed with them and **remains unauthorised for sending**.
- **Production HOLD maintained** until the permissions and walkthrough gates resolve and separate M10 authorisation issues.

## EV-ATLAS-FINAL-006 — acceptance + close-out decisions (2026-12-21)

**Decision:** David George — FINAL-005 accepted as the completed engineering and editorial reconciliation milestone. Summary of record:

- **Plate 06 v3 ACCEPTED AS THE FINAL EDITION (§1)**, including the accurate partial quotation of 1 Kings 8:27 (opening-clause omission accepted); no v4 required. `corr-temple-fixed-sanctuary` closed — verified; gallery provenance + chapter alt/caption updated.
- **R8 panorama and ALL historical source editions preserved (§2)** — preservation re-verified by checksum against the `sources.ts` inventory (see FINAL-006 completion evidence: originals image1/image2/image12–20.jpg, v2 editions image12/13/15/16/17_v2.png, v3 edition image16_v3.png, R8 `epilogue-panorama-rod-dove_v1.png` — every registered file present with matching sha256).
- **Regenerated 33-file teaching collection + reconciled 113-slide master presentation: CONDITIONALLY ACCEPTED (§3)** — condition: completion of the authenticated walkthrough and the permissions gate. J remains conditional until then.
- **The complete Psalm 110:1–7 exposition is PRESERVED (§4)** — no dilution of the biblical teaching to meet quotation-percentage thresholds; the TR-14 regression pins remain in force and the exact measurements stand as recorded facts, not targets.
- **One consolidated Cambridge permissions request (§5)** covering all intended publication formats and territories prepared (`cambridge-permission-request-DRAFT.md`, refreshed with verified applicable-conditions findings); **NOT sent** — awaits David's distribution-model confirmation + explicit submission authorisation.
- **Authenticated walkthrough (§6)** prepared: preview live at `http://localhost:3111` on the verified candidate; David enters his credentials privately; evidence matrix in `m06-authenticated-walkthrough.md` (visual, accessibility, security, download integrity).
- **Final integration/deployment/rollback plan (§7)** refreshed against verified candidate `af870b66` in `final-release-runbook.md`.
- **M10 decision report (§8)** consolidated in `m10-decision-report.md` — single list of outstanding release conditions.
- **Production HOLD maintained:** no deployment, public publication or external correspondence without explicit authorisation.

## EV-ATLAS-FINAL-007 — navigation integration (2026-12-21)

**Decision:** David George — the Atlas must be reachable through normal application navigation inside the existing authorised administration interface; not as an article, not a duplicated project.

- **Implemented:** one nav entry — `<Link href="/biblical-atlas">Biblical Atlas — From Creation to Eternity</Link>` — in `app/admin/layout.tsx` (editor-gated admin shell, beside Articles). Nothing else touched: article administration, `canPublishAsEditor` gates, publication guards and noindex all unchanged; anonymous probes re-verified after the edit (admin 307, admin/articles 307, atlas hub/gallery 307, v3 artwork 404).
- **Pinned:** `tests/biblical-atlas/atlas-nav-integration.test.ts` (labelled entry present; single hub link, not an article route). Gates at this change: atlas suite **168/168**, tsc 0, eslint 0.
- **M10 acceptance criteria updated:** navigation-integration check added to `m10-decision-report.md` (§1 table + Condition B step A0) and the runbook post-deploy smoke list.
- **Session finding recorded honestly:** the earlier authenticated session no longer exists on any agent-reachable surface (preview pane and local-profile browser both fail closed to `/login`). Production shows no Atlas because production runs `origin/main` (no atlas by design, HOLD). The authenticated M06 walkthrough (incl. A0) runs when David re-enters his credentials privately in the preview pane — credentials never pass through chat or agent.

## EV-ATLAS-FINAL-008 — AUTHORIAL DECISION: hybrid publishing model (2026-12-21)

**Decision (David George, verbatim intent):** *"I confirm and authorise the hybrid publishing model for Echoes & Visions — From Creation to Eternity: free online biblical education alongside paid premium publications."* Recorded in the governance register (this file), the release registers (`final-release-runbook.md` precondition 3, `m10-decision-report.md` Condition A) and the acceptance package (F.1/K/A.0).

- **Consequence under the verified CUP conditions:** paid premium publications are commercial reproduction — **written permission is required regardless of quotation quantity**; the free-allowance route no longer governs the family. The consolidated application (`cambridge-permission-request-DRAFT.md`) is rewritten accordingly: one request covering BOTH non-commercial educational and commercial uses, ALL formats (web display, PDF/DOCX/PPTX/ZIP downloads, print, projection), **worldwide clearance**, populated with verified quantities (exact per-work percentages, union of 63 distinct quoted verses ≪ 500, 0 invalid references, 1769 Blayney KJV source statement, resource-inventory references) and naming the two quotation-dense Psalm 110 epilogue publications explicitly (28.420% / 27.354%; complete psalm quoted in full within its dedicated exposition — no complete book reproduced; exposition never diluted).
- **Acknowledgement/copyright-notice matrix prepared** for every publication format (full CUP acknowledgement by default; KJV-initials form only under the non-sale-media provision).
- **Nothing invented (FINAL-008 §7):** print runs, retail prices, distribution estimates and business contact details are marked ⬜ outstanding and consolidated into ONE final confirmation request (six items, incl. submission authorisation).
- **Preservation re-affirmed (§5):** complete approved theological content, Scripture quotations, artwork and all historical editions unchanged — this decision altered documents, not content modules (no content/artwork file touched; latest checksum verification stands: artwork 18/18, resources 6/6, collection 33/33).
- **NOT SENT:** no external submission, production deployment or public distribution authorised at this stage; production HOLD remains in force.

## EV-ATLAS-FINAL-009 — walkthrough label reconciliation + hub epilogue entry (2026-12-21)

**Decision:** David George — authenticated hub access confirmed (author screenshots); reconcile outdated status labels against the authoritative decision registers, distinguish authorial approval from publication authorisation, verify resource-centre honesty, add a prominent hub epilogue entry. Scope strictly limited to the current M10 walkthrough — no new development phase.

- **Labels reconciled (authorial approval ≠ publication authorisation):** chapter registry review block now records editorial **approved** (David George, 2026-12-20, C.1–C.12) and scripture **verified** (machine V1 audit + authorial confirmation); artwork verification **derived from plate states** (fail-closed — chapters 01/04/08/09/10 stay blocked while register entries 4/7/8/9 and plate 01 verification remain open). Hero, chapter-card badges and the five page banners now read "Author-approved — not publicly available; publication authorisation withheld (production HOLD)". Resources: availability/editorialStatus `approved` for supplied+accepted items; `publicationEligible` stays **false everywhere** (the sole publication-authorisation flag, test-enforced); "Phase 03/04/04A" version labels → "Final (M09 reconciled)".
- **Correction-register mirror reconciled:** `artwork-correction-register.md` rows 1/2/3/5 closed to match the authoritative typed module (verified at the 2026-12-19 intake); row 10 closed by E.5 acceptance; rows 4/7/8/9 remain **OPEN** (no corrected editions supplied) — affected chapters honestly remain artwork-unverified.
- **Resource centre honesty:** epilogue "missing" entries now name the reconciled regenerated editions by exact filename (`epilogue-teaching-manuscript-v1.docx`, `epilogue-cinematic-poster-v1.pdf`, `epilogue-presentation-v1.pptx`, MANIFEST sha256 route) and state plainly they are **not yet served through protected delivery** — nothing advertised that the download route cannot serve; R8 recorded as supplied+approved illustration; the regenerated 225-reference Scripture index (`scripture-index-v1.json/md`) accounted for in the hub manifest note (verification complete; no standalone download yet).
- **Hub epilogue entry (§3):** prominent gold-topped card on the hub with the R8 panorama thumbnail (480×270, descriptive alt, labelled link) → the existing Rod of His Strength explorer, plus text links to the Rod of His Strength and Ark of Salvation explorers. No new route, no duplication — links only to the existing approved explorers; pinned by tests.
- **Preserved (§6):** visual identity (existing card/CSS variables, one additive CSS block), theological content (zero teaching-text changes), historical artwork (no artwork file touched), publication safeguards (editor gate, noindex, `publicationEligible: false`, fail-closed blocked chapters — all intact and test-enforced).

## EV-ATLAS-FINAL-010 — M10 closure pass (2026-12-21)

- **§1 Consolidated visual correction sheet:** `artwork-correction-sheet-final.md` — one instrument for chapters 01/04/08/09/10 with full-resolution inspection of the shipped bytes: plates 04/09/10 show **no defect in the shipped editions** (ram + Genesis 22:13 lettering; "no need of the sun or the moon" per Rev 21:23; "a better sacrifice" per Heb 10:11–14 — register entries 4/8/9 recorded against earlier drafts); plate 08 carries the yielded-authority sentence internally qualified by its KEY TRUTHS panel ("never lost by God"); plate 01 has no recorded defect. Each entry: current artwork description, precise defect status, Scripture basis, required correction, production-ready image prompt. Single David decision closes B3.
- **§2 Front-matter vs Plate 01 discrepancy resolved:** E.5 acceptance (register entry 10 closed) applies **only to `image1.png`** (front-matter proof, excluded from chapter content); **Plate 01 `image2.png` is a distinct asset** whose verification remains outstanding — recorded in the sheet and register footer; no conflation.
- **§3 Protected delivery of the reconciled collection:** `regenerated-files.ts` generated from MANIFEST.json (33 facts, sha256+size re-verified at generation); delivery allowlist extended with a second fixed root (docs/.../v1) under the same traversal/extension/filename guards; 33 registry entries (`regen-*`) + epilogue manuscript/poster/pptx now byte-backed; originals untouched and still served; anonymous probes fail-closed; reconciliation pin asserts facts ≡ MANIFEST.json.
- **§4 Hybrid structure prepared:** free = web atlas + explorers + interactive tools; premium = complete downloadable + printed (POD) collections; allocation subject to David's confirmation; no new code needed to hold the split (delivery + publicationEligible already encode it); storefront/paywall = post-M10.
- **§5 CUP application completed for the worldwide print-on-demand model:** print-run question removed (no fixed run — stated honestly); outstanding narrowed to five items (allocation, prices-or-TBD instruction, estimates-or-POD statement, business contacts, submission authorisation). NOT SENT.
- **§6 Walkthrough:** author screenshots + agent evidence recorded; remaining in-session items (responsive matrix, accessibility pass, non-editor denial, live download hashes, sign-off) require David's private credentials — no seeded account exists on this host and none was invented.
- **§7 B1–B12 re-verified** at the final candidate (`release-blockers.md` FINAL-010 table): B1/B2/B5/B6/B7/B11 resolved with evidence; B3 consolidated into the sheet; B4 in progress; B8 external; B9/B10 authorise-at-GO; B12 full-suite re-run recorded (production-grade CI remains a pre-promotion step at GO).
- **Production HOLD maintained;** no correspondence, public distribution or deployment without explicit authorisation.

## EV-ATLAS-FINAL-011 — FINAL AUTHORIAL DECISION (2026-12-21)

- **Hybrid model + worldwide print-on-demand CONFIRMED.**
- **§1 Artwork closure:** plate 04 **accepted** (full-resolution inspection: ram + Gen 22:13 lettering); plates 09/10 **verified** (uncertain references resolved at full resolution: plate 09 SHARED REIGN letters "2 Tim. 2:12" — valid reign clause; plate 10 BLOOD panel letters "1 John 1:7" — correct; sacrifice distinction carried by Heb 10:10–14/11–14 lettering, no visual equation); plate 08 **commissioned** with author-mandated replacement wording "Through disobedience, humanity's delegated dominion became affected by sin, death and bondage. God's sovereignty was never lost."; plate 01 **conditional acceptance not satisfied** — KEY DISTINCTIONS Kingdom row verbatim confirms "God's sovereignty was never lost" but does NOT state that delegated dominion was affected by the Fall → commissioned addition of that affirmation; R8 preserved unchanged; no compliant artwork recreated; originals preserved. Chapters 04/09/10 unblocked (artworkState approved); 01/08 fail-closed pending commissioned editions; blocked-list pin `[master-timeline, kingdom-of-god]`.
- **§2 Allocation CONFIRMED:** free = online teaching chapters, timelines, genealogies, covenants, explorers, gallery, Scripture index, online epilogue, selected introductory resources; premium = complete manuscript + workbook, high-res poster collections, complete presentations, epilogue companions, consolidated bundles, printed editions.
- **§3 Cambridge FINALISED:** worldwide incl. UK; POD no fixed run; prices "to be determined at launch"; estimates "presently undetermined; print orders fulfilled individually"; measurement-honesty paragraph added (automated estimates; short-quotation/image-lettering/web-text limitations); Psalm 110:1–7 preserved; **only business contacts + submission authorisation remain**, both supplied privately by David at submission; NOT SENT; no permission claimed.
- **§4:** only affected artwork/resource updates executed; publication-ready editions (acknowledgement wording, version info, no obsolete pending-review text) prepared as an M10-B step gated on permissions + acceptance; checksum/manifest/allowlist/measurement refresh queued behind the plate 01/08 intakes; originals preserved.
- **§5:** walkthrough A0–E to be recorded against the final candidate by David's private-credentials session; preview live; agent-side evidence already pinned.
- **§6:** full-suite exact-name/cause comparison vs the ext4 baseline + merged-tree re-verification executed (see `release-blockers.md` B12 and this register); environmental failures never declared resolved on "no atlas failure" alone.
- **§7:** runbook split **M10-A** (protected editor-only deployment + operational verification) / **M10-B** (public educational launch + premium delivery with access/payment entitlements — storefront NOT implemented; protected delivery never described as a storefront); article platform, schedulers, production data, rollback preserved in both.
- **Production HOLD maintained** until explicit M10 authorisation.

## EV-ATLAS-FINAL-012 — plate 01 acceptance, plate 08 intake, front-matter v2 (Rapture), CI rigour (2026-12-21)

- **§1 Plate 01 ACCEPTED without commissioning:** repo `image2.png` sha256 `2c24bce853b20f0a…` matches the recovered original exactly; full-resolution re-inspection confirms the KEY DISTINCTIONS Kingdom row states both required clauses verbatim ("God sovereign Kingdom was never lost; mankind delegated dominion was affected by the Fall."). FINAL-011's "clause missing" finding corrected as a low-zoom misreading. Chapter 01 artwork approved.
- **§2–4 Plate 08 corrected edition INTAKEN + VERIFIED:** `08_The_Kingdom_of_God_v2.png` (sha256 `c6419055ccba913a…`, 3,335,440 B, 1671×941 — exact match to specification) → `image18_v2.png` + thumbnail; panel 2 carries the mandated wording verbatim; all surrounding citations valid; composition preserved; original preserved superseded; register entry 7 closed verified; chapter 08 approved. **All ten chapters artwork-verified; artwork blocked list empty; publication authorisation still withheld.**
- **Front-matter v2 (Rapture) INTAKED:** `Front_Matter_Master_Timeline_Rapture_v2.png` (sha256 `817fefbd644f4cac…`) → `image1_v2.png` + thumbnail; 17 stages + references verified; Rapture stage 15 (1 Thess 4:16–17; 1 Cor 15:51–52) before Second Coming stage 16; duplicate export `Creation to Eternity_ The Rapture Added-1.png` (sha256 `4715d5d2ed88cf41…`) recorded, not intaken; original image1.png preserved.
- **Rapture consistency:** timeline movement 17 `tl-17-rapture` added (return/new-creation resequenced 18/19); explorer cross-refs repointed; chapter 01 milestone chain/list updated; affected regenerated resources rebuilt with refreshed MANIFEST + delivery facts.
- **§5** only affected resources/manifests/checksums/delivery entries updated (regeneration limited to the nine affected collection files; facts ≡ MANIFEST re-pinned).
- **§6 CI rigour:** the 32 merged-tree extras are re-examined with per-file solo re-runs of every failing file plus a restricted-worker full-suite run (not three spot checks); classification recorded in `release-blockers.md` B12 with the full evidence chain.
- **§7** R8 panorama unchanged; permissions (CUP contacts + submission authorisation) and authenticated walkthrough (A0–E, David's session) continue as the remaining non-engineering gates. HOLD maintained.
