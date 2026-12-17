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
| TR-01 (C01–C05 + F01) | ✅ AUTH-001 (+ final-refinements directive) | ✅ `33cbd340` + F01 commit | ✅ 152/152, tsc 0, eslint 0; pack checksum `4401fb870e2bd019` | ❌ pending confirmation of revised passage | ❌ blocked (fail-closed) |
| TR-02 (C01–C04 + F01) | ✅ AUTH-001 (+ final-refinements directive) | ✅ `33cbd340` + F01 commit | ✅ same; pack checksum `90ec2ff2ab765db5` (now includes the comparative teaching entries) | ❌ pending confirmation of revised passage | ❌ blocked (fail-closed) |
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
