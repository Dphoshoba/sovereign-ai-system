# Biblical Atlas — Scripture Verification Register (EV-ATLAS-06 §4, V1)

**Automated verification ≠ human approval.** Every PASS below is a machine check; the human scripture-verification status of all content remains `unverified` until a reviewer records identity + timestamp per record (release-blocking).

## Corpus audited

Ten canonical chapters · timeline (18 events) · Matthew 1 genealogy · Luke 3 genealogy · redemptive milestones · covenant explorer (5 covenants + Eden context + provisions) · six thematic explorers · Rod of His Strength epilogue · gallery plate metadata + artwork captions · front matter (dedication, epilogue, scripture index) · resource binaries (13 docx/pptx).

## Machine gates (all re-runnable: `npx vitest run tests/biblical-atlas/atlas-scripture-audit.test.ts`, `python3 scripts/atlas/audit_resource_refs.py`)

| Item | Method | Result |
|---|---|---|
| Structured references (300+) — book names, chapter/verse existence, range order | Deep-walk of every registry; each ref checked against committed KJV versification fixture (`content/biblical-atlas/sources/kjv-versification.json`, getbible.net KJV 1769, fetched 2026-12-17, 66-book sanity asserted: Gen 50 ch/31 v, Ps 150/119=176, Heb 13/25, Rev 21=27, 22=21) | **PASS — 0 invalid** |
| Prose Scripture mentions in captions/bodies/qualifications (200+) | Same versification check over every string in the data (regex, alias-aware: Psalm→Psalms etc.) | **PASS — 0 invalid** |
| Scripture mentions inside resource binaries (**1,015** in 13 docx/pptx) | `audit_resource_refs.py` (stdlib zip+XML extraction) | **PASS — 0 invalid** |
| PDF resources (13 files incl. master PDF, workbook PDF, teaching atlas PDF, 10 posters) | No stdlib text path — listed, not skipped | **BLOCKED — manual inspection** (matrix step; identity/date recorded on completion) |
| Translation consistency | Every structured ref carries `translation: "KJV"` (asserted globally) | **PASS** |
| Verbatim quotation accuracy | Psalm 115:1 dedication = exact faithful partial quotation (clause-boundary truncation, attribution intact); Romans 11:36 epilogue = verbatim — both compared against **independent fresh KJV fetch** (bible-api.com, 2026-12-17) | **PASS** |
| Elided continuation references ("Hebrews 8:6–13; 9:15", ch03) | Preserved as written, validator accepts, flag retained — never silently normalised | **FLAGGED** (editorial normalisation pending, Phase-02 flag 5) |
| Scripture links | BibleGateway hrefs built from `{reference, translation}` — format-audited; link targets open (spot-check in manual walkthrough) | **PASS (machine) / manual spot-check open** |
| Genealogical ordering — independent of the generator | All 41 Matthew persons and 76 Luke persons located **in order** in the committed KJV snapshots (position-monotonic search); snapshots re-verified against a fresh independent fetch (bible-api.com KJV) — **byte-identical** to the Phase-03 getbible snapshots | **PASS** |
| Repeated-name disambiguation | Matthew: Jacob ×2 (distinct men, positions); Luke: Joseph ×4, Juda ×3, Matthat/Levi/Melchi/Mattathias/Cainan ×2 — counts pinned by test; collision warnings retained in explorer | **PASS** |
| Genealogy datasets vs source passages | See ordering row; plus milestone sequence equals manuscript ch02 progression exactly (Eve→Seth→Noah→Shem→Abraham→Isaac→Jacob→Judah→David→Jesus Christ) | **PASS** |

## Person-count composition (explicit clarification per §4)

- **Matthew (41 persons):** Abraham→Jesus **inclusive of Jesus** (final entry). **Mary is not a person entry**; the four named women (Thamar, Rachab, Ruth, "her that had been the wife of Urias") appear as KJV notes on the husband's/father's entry, not as persons. Spouses are notes, never person entries. Jacob ×2 counted as two distinct individuals. The "three sets of fourteen" qualification explains the anchor treatment (David, Jechonias) and the Joram→Ozias selective gap (2 Kings 8:25; 11:2; 14:1).
- **Luke (76 persons):** Jesus + Joseph + 74 + Adam (= "75 named ancestors between Joseph and Adam", inclusive reading, as qualified in-dataset). **God is NOT a person entry** — Adam's sonship ("which was the son of God") is a closing qualification only. No women appear in Luke's list (textual fact). Duplicate names are distinct individuals, disambiguated by position.
- **Milestones (10):** selected redemptive lineage, explicitly *not* consecutive generations, no parentage asserted (parentId null throughout).

## Translation permissions and attribution (§4)

- **KJV:** public domain worldwide; in the **United Kingdom** the KJV is subject to Crown copyright administered under letters patent — reproduction in printed/commercial UK distribution generally proceeds under the long-standing permission practice, but **verify with counsel/publisher for UK print runs and any territory-specific formats** before publication. Recorded as a human action (release-blocking for UK print only; not for the app's editor-gated draft state).
- **Attribution:** every surface displays KJV identity per reference; source snapshots carry retrieval URL, timestamp and sha256 (`content/biblical-atlas/genealogies/sources.ts`, KJV snapshot files).
- No non-KJV translation text is present anywhere in the atlas data (machine-verified: all structured refs `translation: "KJV"`).

## Contextual relevance

Machine checks cannot certify that a cited passage supports the teaching point — **that is V2 human review** (see `theological-review-register.md`, all 14 areas pending David George). No Scripture wording was modified anywhere in this phase to fit interpretation (diff-verified: Phase 06 changed no content-module scripture strings; the only content edit was the correction-register reviewer assignment).

## Outstanding V1 actions

1. PDF manual text inspection (13 files).
2. Human contextual-relevance pass (= V2 register sign-off per area).
3. Editorial decision on the elided "9:15" normalisation.
4. UK-print KJV permission confirmation (counsel/publisher).
