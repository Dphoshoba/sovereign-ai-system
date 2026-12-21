# EV-ATLAS-06R Batch 01 — Corrections Acceptance Report (AUTH-001 §7)

**Authorisation:** EV-ATLAS-06R-AUTH-001 (David George, 2026-12-17) · **Directive:** `EV-ATLAS-06R-batch-1-corrections.md` · **Status: corrections authorised → implemented → verified; final approval PENDING; publication eligibility BLOCKED (fail-closed). Production HOLD maintained.**

## 1. Starting and ending SHAs

| Milestone | SHA / ref |
|---|---|
| Starting baseline | `8b12d466` (06R preparation accepted) |
| Implementation commit (Batch 1 corrections) | `33cbd340` |
| Branch | `hermes/ev-atlas-06r-batch-01-corrections` (created from `8b12d466`; `hermes/ev-atlas-06r-release-blocker-resolution` reset back to `8b12d466`) |
| Ending SHA | final commit of this report on the batch branch (see `git log`) |

## 2. Nine correction dispositions — all IMPLEMENTED + VERIFIED, none approved

TR01-C01 ✅ (Mary milestone 11) · TR01-C02 ✅ (eight dimensions, labelled synthesis) · TR01-C03 ✅ (Judah/Joseph attribution + Gen 44:18–34 parallel) · TR01-C04 ✅ (11 foundational refs; providence refs retained) · TR01-C05 ✅ (concluding purpose section, four chapter links) · TR02-C01 ✅ (comparative emphases entry) · TR02-C02 ✅ (Benson's Commentary, all disclaimers) · TR02-C03 ✅ (counting convention 42 vs 41; women description; Luke 76/75/God-not-entry) · TR02-C04 ✅ (First/Last Adam entry, created vs eternal sonship). Safeguards preserved: no genetic claims introduced; traditional interpretations never presented as explicit Scripture; all verified genealogical persons/order untouched.

## 3. Before-and-after teaching text

Full reconciliation: `review-pack/batch-1-reconciliation.md` (per-correction before/after table, artwork decisions, verification numbers).

## 4. Updated review packs

`review-pack/TR-01-the-promised-seed.md` and `TR-02-matthew-and-luke-genealogies.md` regenerated from the corrected modules with complete revised teaching text and empty decision blocks (all 14 TR files regenerated; only TR-01/TR-02/TR-04 content changed — TR-04 solely via refreshed shared-source checksums).

## 5. Updated checksums

| Artifact | Checksum |
|---|---|
| TR-01 content (sha256/16 of serialized teaching units) | `a3c039d210fa33d8` (was `102583c9ff33dfeb`) |
| TR-02 content | `24d7e379af6c6ba3` |
| `promised-seed.ts` | `7aef0ef615139ac0…` |
| `milestones.ts` | `cf2d48bee3b0aa21…` |
| `matthew-1.ts` | `8cdb9ed5d6893ce2…` |
| `luke-3.ts` | `545b53c0d73f30b8…` |
| `teaching.ts` (new module) | `bec688641b213d47…` |
| Resource binaries | **unchanged** (originals preserved; test-enforced re-hash every run) |

## 6. Cross-resource reconciliation findings

`cross-resource-reconciliation.md` (authoritative register): website side corrected; master manuscript, workbook, poster 02 and presentations **still carry pre-correction readings** — divergence explicitly registered with required future corrected editions; generator/importer overwrite caveat recorded in file headers and the register.

## 7. Artwork correction status

Plate 02: **corrected edition REQUIRED** (five consolidated requirements + intake requirements specified in `review-pack/plate-02-correction-spec.md`); original `image12.jpg` preserved (sha256 `4fb119d797232fdc…`); both correction entries **open** — nothing closes before inspection of the actual replacement. Front-matter proof: decision deferred until actual visual inspection; entry open. Reviewer assignment: **confirmed** by AUTH-001 (recorded in `corrections.ts` — "confirmation of assignment is not approval of any item").

## 8. Test, type-check and lint results

- Atlas suite: **152/152 PASS** — 143-test baseline retained; authorised assertion changes only (milestone count 10→11 per TR01-C01; Luke qualification regex per TR02-C02; counting-phrase pins per TR02-C03); **9 new regression pins** covering every item of AUTH-001 §6: Mary inclusion, eight dimensions, Judah/Joseph, expanded foundational Scriptures, counting explanations, traditional maternal-line interpretation, First/Last Adam, **continued fail-closed publication governance** (ch02 still blocked: "human editorial approval" reason intact; datasets draft/unverified).
- Definitive clean-protocol `tsc --noEmit` (dev server stopped, corrupt generated types quarantined): **exit 0**.
- Scoped ESLint (atlas dirs + pack scripts): **exit 0** (raw binary run; an earlier exit-2 was an rtk wrapper artifact).
- Route gating re-probed post-change: `/biblical-atlas/genealogies` → 307 `/login` (preview :3111 live).

## 9. Outstanding release blockers

All B1–B12 remain open (`release-blockers.md`): B1/B2 advanced (2 of 14 areas corrected — **not closed**, re-inspection required; areas 3–14 Not started) · B3 advanced (plate 02 decision recorded; corrected artwork not supplied) · B4 visual matrix, B5 workbook/PDF inspection, B6 editorial flags, B7 deferrals, B8 UK permissions, B9/B10 authorisations, B11 epilogue files, B12 CI hygiene — unchanged. **Production HOLD maintained; nothing merged, deployed, migrated, provisioned or published.**

## 10. Explicit final authorial decision fields

**TR-01 — The Promised Seed (corrected version, content checksum `a3c039d210fa33d8`):**
- [ ] Final APPROVE  - [ ] Further correction (specify)  - [ ] Defer
- Reviewer identity: ____________  Date/timestamp: ____________
- Notes: ____________________________________________

**TR-02 — Matthew and Luke Genealogies (corrected version, content checksum `24d7e379af6c6ba3`):**
- [ ] Final APPROVE  - [ ] Further correction (specify)  - [ ] Defer
- Reviewer identity: ____________  Date/timestamp: ____________
- Notes: ____________________________________________

**Not marked approved anywhere.** Stage 4 (final authorial approval) and Stage 5 (publication eligibility) remain unmet for both items (`review-decisions.md` stage table).

## Addendum — final editorial refinements (TR01-F01, TR02-F01; baseline `d4927ff1`)

Directive: `EV-ATLAS-06R-batch-1-final-refinements.md`. TR01-F01: "The promised and prepared body" now opens with the eternal Son "who was with God and was God before creation"; the eight expressions celebrate the **preparation for His incarnation**, never the Son Himself as planned/prepared/procured (all eight refs, classification and genetic-claims safeguard retained). TR02-F01: "announced to shepherds, Samaritans and Gentiles alike" replaced with Luke's own record — shepherds (Luke 2:8–14), Simeon's light-to-the-Gentiles declaration (Luke 2:25–32), ministry beyond Israel's boundaries (Luke 17:11–19); refs associated in the entry. Revised checksums: TR-01 content `4401fb870e2bd019`; TR-02 content `90ec2ff2ab765db5` (TR-02 pack now also serializes the two comparative teaching entries — they were previously missing from the pack; `teaching.ts` source checksum `3b9806214ce6e21d…` added to the header). Verification: 152/152, tsc exit 0 (clean protocol), raw eslint exit 0, cross-resource register updated. Artwork corrections and cross-resource reconciliation remain open; **final approval not marked**; HOLD; nothing merged/deployed/published.

## Addendum 2 — AUTH-002 application (final Batch 1 authorisation)

`EV-ATLAS-06R-AUTH-002.md` archived. §1 wording verified **verbatim** against the authorised sentences (programmatic check; TR01-F01 with the file's curly-apostrophe typography, TR02-F01 exact) — the earlier F01 rendering embedded the sentences mid-clause with inline refs; both passages restructured so the authorised sentences stand verbatim with references associated separately ("Associated Scriptures" lines). §2: cumulative editorial change ledger added to `cross-resource-reconciliation.md` (11 Batch-1 identifiers with original/revised wording, approval status, resources, checksums, artwork dependencies); **single coordinated resource regeneration after all seven batches** — no per-batch regeneration. §3: artwork decisions already recorded, unchanged. §4: 152/152, tsc exit 0 (clean protocol), raw eslint exit 0; packs regenerated — TR-01 `391e481fe88adc10`, TR-02 `43d67ed069a09fb5`; sources `promised-seed.ts`=`9d1f926eebadc0fc…`, `teaching.ts`=`0b9123c55c56f51a…`. Decision register updated. **AUTH-002 is authorisation to implement, not final approval** — revised passages returned for confirmation; Batch 2 (TR-03, TR-04) prepares only after that confirmation (§5). HOLD maintained.

**Soli Deo Gloria — To God Alone Be the Glory.**
