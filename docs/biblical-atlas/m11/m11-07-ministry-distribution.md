# M11-07 — Ministry & Institutional Distribution Strategy

**Status: PREPARED — NOT EXECUTED.** Planning document only. Production HOLD remains in force; `publicationEligible: false` is preserved throughout; no public surface, payment, licence, or partnership described here is live. The Cambridge (CUP) permission application is **SUBMITTED — AWAITING WRITTEN PERMISSION**; every paid or licensed distribution pathway in this document is gated on that written permission. **All prices, licence terms and tier structures are PROPOSALS requiring David George's approval — none is an active commercial offer.** No external correspondence has been sent in the preparation of this document.

**Spec:** `docs/biblical-atlas/EV-ATLAS-M11.md` §M11-07. **Binding model source:** `docs/biblical-atlas/m10b-public-launch-roadmap.md` §Confirmed model (FINAL-011 §2). **Collection inventory source:** `docs/biblical-atlas/regenerated-collection/v1/MANIFEST.json` (33 files, checksum-pinned). **Content sources:** typed registries under `content/biblical-atlas/` (chapters, timeline, genealogies, explorers, gallery) and `lib/biblical-atlas/registry.ts` / `lib/biblical-atlas/explorer.ts`.

---

## 1. What exists and can be distributed

### 1.1 Free tier (online educational surfaces — full teaching value, no payment)

All routes below are the canonical protected-preview atlas routes; the public launch surface is delivered by M11-02 (route tree `app/learn/**`, launch-gated fail-closed) after M10-B Phase 0–1 authorisation. The surfaces themselves:

| Surface | Content facts (verified against the registries) |
|---|---|
| Ten teaching chapters | Complete online text of *From Creation to Eternity*, chapters 01–10, each with section headings, foundational Scriptures (KJV references), progressions, illustration plates and three registered discussion questions (`lib/biblical-atlas/registry.ts` → `ATLAS_CHAPTERS`) |
| Master timeline | 19 movements, `tl-01-eternal-purpose` … `tl-19-new-creation` (`content/biblical-atlas/timeline.ts`) |
| Genealogies | Matthew 1 and Luke 3 lineages with reconciliation notes (shared segment, same-person matches, flagged name collisions), plus "Selected redemptive lineage milestones" (`content/biblical-atlas/genealogies/`) |
| Covenants | Five covenants (Noahic, Abrahamic, Mosaic, Davidic, New), the four provisions of the New Covenant (Hebrews 8:10–12), Eden context, and the facet-by-facet table "The five covenants compared" (`content/biblical-atlas/explorers/covenants.ts`, `covenantComparisonTable()`) |
| Theological explorers | Six theme explorers — `blood`, `priesthood`, `dwelling`, `salvation`, `kingdom`, `paradise` — plus the separately registered online epilogue `rod-of-his-strength` with 13 entries (and the `rod-threefold-framework` provision set) (`THEME_EXPLORERS` / `EPILOGUE_EXPLORER`, `lib/biblical-atlas/explorer.ts`) |
| Illustration gallery | Twelve plates including corrected v2/v3 editions and the epilogue panorama (`content/biblical-atlas/gallery.ts`) |
| Scripture index | 225 distinct references, cross-referenced to teaching content (`scripture-index-v1.json` / `.md`) |
| Selected introductory resources | Per the binding split below; the exact selection is an owner decision at launch (M10-B Phase 1) |

### 1.2 Premium publications (the 33-file regenerated collection — gated)

From `MANIFEST.json` (all sha256-pinned, "REGENERATED EDITION v1 … PENDING AUTHORIAL ACCEPTANCE" stamp recorded therein): master manuscript (`master-manuscript-revised-v1.docx/.pdf`), teaching workbook (`teaching-workbook-revised-v1.docx/.pdf` — ten chapters, each with **Discussion** and **Application** sections), 113-slide master presentation (`master-presentation-revised-v1.pptx`), ten chapter presentations (`presentations/chapter-01…10-*-v1.pptx`), ten A3 chapter posters (`posters/chapter-01…10-*-v1.pdf`), the epilogue set (`epilogue-companion-study-v1.docx`, `epilogue-teaching-manuscript-v1.docx`, `epilogue-presentation-v1.pptx`, `epilogue-cinematic-poster-v1.pdf`), Scripture index files, `digital-atlas-verification.md`, and `master-collection-v1.zip`. These map to the nine M11-03 product families. **Commercial distribution of any of them remains gated on the Cambridge written permission** — in particular the two quotation-dense epilogue works (companion study 24.723%, epilogue teaching manuscript 28.420% measured KJV proportion, `cambridge-form-responses.md`), for which a UK-exclusion fallback is an open owner decision (M10-B Phase 0).

---

## 2. Audience strategies

Common ground for all six audiences: entry is always the free online tier; the teaching itself is never paywalled; premium artefacts (workbook, decks, posters, manuscript, bundles, print) add facilitation convenience, depth and portability — not access. Every premium step below is a **PROPOSAL** and is additionally gated on Cambridge written permission and M10-B Phase 2–3 completion (the premium storefront does not exist today).

### 2.1 Churches & pastors

- **Needs:** exegetically sound, Christ-centred series material that a pastor can preach or a lay leader can teach without a seminary library; projection-ready slides; printable follow-up for congregations; confidence that KJV usage is permission-clean.
- **Entry point:** the free ten-chapter teaching series read online, starting with Chapter 01 "The Master Timeline" — a complete, self-contained sermon/teaching arc (Creation → Fall → Promise → … → Return of Christ → New creation) usable immediately at zero cost.
- **Free-tier value path:** pastor prepares each message from the full online chapter (sections, foundational Scriptures, progressions, plate, three registered discussion questions); the 19-movement timeline and gallery plates serve as in-lesson visual anchors on screen; the covenants comparison table and explorers supply deeper background for Q&A and pastoral counselling follow-up.
- **Premium upgrade path (PROPOSAL):** per-chapter presentations or the 113-slide master deck for projection; the teaching workbook for congregational handouts; A3 poster(s) for foyer/education spaces; the complete manuscript for the pastor's own study; a congregational licence (§4) covering projection and print limits. Print editions via POD once M10-B Phase 3 is authorised.
- **Partnership model (PROPOSAL):** pilot-congregation programme — a church runs Pathway P1 (§3.1) free-tier-only, then gives structured feedback; in exchange, early access to facilitator resources (§5) once produced. Denominational/network arrangements only via the multi-site licence tier (§4), individually approved.

### 2.2 Bible colleges

- **Needs:** a structured academic survey of redemptive history with primary-text engagement (KJV), assessable tasks, library-quality reference artefacts, and LMS compatibility.
- **Entry point:** the free tier as a complete online textbook: ten chapters with foundational Scripture apparatus, the 225-reference Scripture index as a research tool, and the genealogy reconciliation (Matthew/Luke shared-segment analysis with flagged name collisions) as a worked example of careful source handling.
- **Free-tier value path:** semester map P2 (§3.2) assigns chapters, explorers and comparison tables as weekly readings; students cite the Scripture index and covenant comparison table directly; no purchase is required for any student to complete the full pathway.
- **Premium upgrade path (PROPOSAL):** institutional licence (§4, T4) granting closed-cohort LMS upload of the workbook/manuscript PDFs; the master manuscript as a recommended text (print via POD once authorised); poster set for teaching rooms.
- **Partnership model (PROPOSAL):** course-adoption agreement — a college maps P2 into an existing subject; Echoes & Visions supplies the facilitator spec pack (§5) and, on approval, an academic institutional licence; faculty feedback feeds the correction/edition governance (new files, never overwrite).

### 2.3 Christian schools (Years 7–12)

- **Needs:** curriculum-shaped, age-graded Bible units with visual materials, discussion prompts, and printable worksheets within a controlled print budget; safety around permissions for school-wide use.
- **Entry point:** the gallery (twelve plates) and the 19-movement timeline as the visual first lesson — accessible, mobile-friendly, no downloads required; then the school term plan P3 (§3.3).
- **Free-tier value path:** one chapter per week online; plates projected from the gallery; timeline and genealogy surfaces used for interactive class exercises; registered chapter discussion questions used as class prompts (P3 supplies age-graded draft alternatives).
- **Premium upgrade path (PROPOSAL):** site licence (§4, T2/T4) covering classroom projection of the chapter decks and workbook-page printing capped per enrolled cohort; poster packs for classrooms.
- **Partnership model (PROPOSAL):** pilot-teacher programme — one teacher, one term, free tier + produced facilitator pack; term-end review with the school's RE/HRE coordinator; network or association-wide adoption only via individually approved licences.

### 2.4 Small study groups

- **Needs:** a six-week track that works in living rooms, with one prep source (the online chapter), questions that generate conversation rather than lecture, and zero per-head cost.
- **Entry point:** Pathway P4 (§3.4) — six sessions covering all ten chapters paired with the theme explorers; the group needs only the free website.
- **Free-tier value path:** the host preps from the online chapter and its explorer; sessions use the registered discussion questions plus the drafted group questions in P4; the online epilogue (`rod-of-his-strength`) is an optional Session 6 extension — full-value at no cost.
- **Premium upgrade path (PROPOSAL):** the host acquires the teaching workbook (print or download) for member handouts; a single facilitator licence (§4, T1) covers printing within its cap; the group itself never needs to buy anything.
- **Partnership model (PROPOSAL):** group-host brief (one-pager, §6) distributed via churches already in the pilot programme; no direct-to-group commercial relationship needed.

### 2.5 Individual believers

- **Needs:** self-paced depth, a readable whole-Bible framework, and honest signposting of what is free versus what costs money.
- **Entry point:** Pathway P1 used devotionally (ten weeks, one chapter per week) or simply sequential reading of the ten chapters; the Scripture index supports personal study cross-referencing.
- **Free-tier value path:** the complete teaching text online — unabridged — with explorers for thematic deep dives (e.g. the eight-entry `blood` explorer, including `blood-atonement-semantics`), reading-progress support delivered by M11-02, and the online epilogue as the culminating study.
- **Premium upgrade path (PROPOSAL):** personal purchase of the manuscript and/or workbook (download or POD print once authorised); the consolidated bundle for offline keeping; poster(s) for the study wall.
- **Partnership model:** none required — direct relationship via the storefront once M10-B Phase 2 is authorised and built.

### 2.6 International ministries

- **Needs:** low-bandwidth access (the free tier is web text, server-rendered, zero client JS on shared explorer views), no per-seat cost barriers in low-income contexts, clarity on territory and translation rights.
- **Entry point:** the free online tier — worldwide-readable once launched; Pathways P1/P4 need no downloads at all.
- **Free-tier value path:** identical to every other audience: the full ten chapters, timeline, genealogies, covenants, explorers, gallery, Scripture index and online epilogue are the complete teaching experience.
- **Premium upgrade path (PROPOSAL):** downloads and print editions where the Cambridge permission territory allows — **worldwide clearance is sought but not yet granted**; the two quotation-dense epilogue works may carry a UK-exclusion fallback (open decision). Mission-context pricing (regional purchasing-power adjustments) is a possible PROPOSAL tier but is explicitly deferred: it must not be assumed or advertised until owner-approved.
- **Partnership model (PROPOSAL):** ministry-network brief (§6) for networks that host study groups; **translations are an explicit M10-B non-goal until separately authorised** — nothing in this strategy promises or implies translated editions.
- **Safeguard:** international partners must be told plainly that paid distribution is gated on pending Cambridge written permission; free-tier access is not.

---

## 3. Study pathways

Four pathways, built **only** from existing free-tier surfaces: the ten teaching chapters and the explorers (plus the timeline, covenants, genealogy and gallery surfaces where they add value). Chapter references give number, title and registry slug; explorer references give registered ids. Slide ranges refer to the 113-slide master deck (§5.2); workbook references are to `teaching-workbook-revised-v1` chapter sections (**Discussion**, **Application**).

Registered discussion questions quoted below appear verbatim in the free chapter registries (already-approved teaching content). Any question newly drafted in this document is marked **[DRAFT — authorial approval required]** and must not be published as teaching content until David George approves it.

### 3.1 P1 — Ten-week church teaching series ("From Creation to Eternity")

One chapter per week, in canonical order. Format per week: 35–45 min teaching (slides), 15–20 min discussion (registered + draft questions), workbook **Application** section as the take-home.

| Wk | Chapter (slug) | Teaching focus (from chapter sections) | Slides | Existing registered questions (verbatim) | Draft facilitator question |
|---|---|---|---|---|---|
| 1 | 01 The Master Timeline (`master-timeline`) | Before creation; the unfolding history; the seven threads; shadow and substance | 1–9 | How does the promise to Abraham connect with the Gospel? · Why must the cross and resurrection remain central? · What is still awaiting consummation? | Which of the seven threads most shapes how you currently read the Old Testament, and why? **[DRAFT — authorial approval required]** |
| 2 | 02 The Promised Seed (`promised-seed`) | The first and last Adam; the narrowing promise; two genealogies; the prepared body | 10–20 | What does Ruth contribute to the genealogy? · How does the preservation of Joash illuminate the Davidic promise? · What does Hebrews 10:5–10 teach about the prepared body? | Where in your own family story can providence be traced, as the genealogies trace providence through generations? **[DRAFT — authorial approval required]** |
| 3 | 03 The Covenants of God (`covenants-of-god`) | Noah/preservation → Abraham/promise → Moses/preparation → David/kingship → the New Covenant; two immutable things; the four provisions | 21–30 | How do the four provisions relate to one another? · Why does the Law not annul the Abrahamic promise? · What distinguishes a mediator from a priest? | Using "The five covenants compared" table, which single facet most changes how you read the New Covenant? **[DRAFT — authorial approval required]** |
| 4 | 04 The Blood (`the-blood`) | Life in the blood; Abel to Abraham; Passover and covenant; the annual covering; the perfect sacrifice; seven provisions | 31–40 | Why were sins remembered annually? · What is the distinction between ceremonial purification and cleansing the conscience? · How does Hebrews 9:15 connect both covenants? | How does the `seven-provisions-of-christs-blood` provision set in the blood explorer speak to a conscience that keeps re-litigating forgiven sin? **[DRAFT — authorial approval required]** |
| 5 | 05 The Priesthood (`priesthood`) | Melchizedek; Aaron and Levi; Judah and the eternal order; within the veil; finished sacrifice, continuing ministry; a royal priesthood | 41–50 | Why is Judah significant? · How does the priestly oath differ from Abraham’s oath? · Why does continuing intercession not imply repeated sacrifice? | What does "a royal priesthood" change about how this congregation understands its members' ordinary work? **[DRAFT — authorial approval required]** |
| 6 | 06 The Dwelling of God (`dwelling-of-god`) | Presence and fellowship; Bethel; tabernacle and temple; the Word tabernacled; the Spirit and the Church; the city without a temple | 51–60 | Why did God deliver Israel from Egypt? · How does John 2 identify the true temple? · What does corporate spiritual habitation mean for church life? | From tabernacle to temple to "the city without a temple", what does the trajectory teach about how we now approach God's presence together? **[DRAFT — authorial approval required]** |
| 7 | 07 Salvation (`salvation`) | The human condition; Noah's refuge; the greater refuge; the anchor of hope; the fullness of salvation; from darkness to inheritance | 61–70 | What did the Noahic covenant preserve? · What does Peter explicitly connect with Noah’s deliverance? · How does resurrection complete the picture of salvation? | How would you tell your own story in the movement "from darkness to inheritance" — in one sentence? **[DRAFT — authorial approval required]** |
| 8 | 08 The Kingdom of God (`kingdom-of-god`) | Sovereignty and stewardship; the royal promise; the kingdom revealed; the enthroned Christ; the coming consummation; kingdom living | 71–80 | What is the difference between divine sovereignty and delegated dominion? · How is the kingdom present now? · What remains future? | What would "kingdom living" concretely change in this church's calendar and budget this year? **[DRAFT — authorial approval required]** |
| 9 | 09 Paradise Lost to Paradise Restored (`paradise-restored`) | Creation and new creation; light and life; marriage and dominion; serpent, curse and death; the presence restored; ten canonical parallels | 81–89 | Which parallels are explicit in the text? · How does the final city exceed Eden? · What hope does Revelation 21:4 offer in suffering? | Which of the ten canonical parallels most strengthens hope for someone here who is grieving? **[DRAFT — authorial approval required]** |
| 10 | 10 Jesus Christ — The Centre (`jesus-christ-the-centre`) | The eternal Word; the promised Son; the Lamb and Mediator; the risen and exalted Lord; the returning King; one eternal message | 90–99 | How do the three appearances in Hebrews 9 relate? · Why is the Lamb worthy of worship? · How do the seven themes of this book converge in Christ? | "He came, He lives, He shall appear" — which of the three does this congregation most need to recover, and what would that look like here? **[DRAFT — authorial approval required]** |

Optional Week 11 (free): the online epilogue — `rod-of-his-strength` explorer, slides 100–113 — as a series conclusion; the deck closes on the consummation: 'The last enemy that shall be destroyed is death' (1 Corinthians 15:26, verbatim as rendered in the master deck).

**Free-tier completeness:** every teaching input above (chapter text, explorer entries, slides shown on screen from the free surfaces' plates, questions) is available free. Premium is only needed to *hand out* (workbook) or *project from files* (decks) — a facilitation convenience, PROPOSAL-gated.

### 3.2 P2 — Bible college semester map (13 weeks)

Academic shape: weekly chapter reading on the free tier + primary-text engagement + assessable tasks. Assessment prompts are drafts and require authorial approval before use as college-facing material.

| Wk | Free-tier assignment | Academic exercise (PROPOSAL; prompts **[DRAFT — authorial approval required]**) |
|---|---|---|
| 1 | Chapter 01 `master-timeline`; timeline surface (19 movements `tl-01`–`tl-19`) | Orientation: map the "unfolding history" progression against the 19 timeline movements; why are these "selected theological milestones rather than a complete dated chronology"? |
| 2 | Chapter 02 `promised-seed`; genealogies surface (Matthew 1, Luke 3, milestones) | Genealogy reconciliation: interpret the shared-segment analysis and one flagged name collision ("Same name in both lists but different recorded parentage") |
| 3 | Chapter 03 `covenants-of-god`; covenants surface incl. "The five covenants compared" | Compare mediator and sacrificial-provision facets across the five covenants |
| 4 | Explorer `blood` (entries incl. `blood-atonement-semantics`); Chapter 04 | Lexical study: covering versus cleansing, annual remembrance versus once-for-all offering |
| 5 | Chapter 05 `priesthood`; explorer `priesthood` (`priesthood-melchizedek`, `priesthood-aaron-and-levi`) | Essay 1 (due): the two orders — Aaron and the Law versus Christ after the order of Melchizedek |
| 6 | Chapter 06 `dwelling-of-god`; explorer `dwelling` | Trace presence-locations: Eden → Bethel → tabernacle → temple → the Word → the Spirit → the city without a temple |
| 7 | Chapter 07 `salvation`; explorer `salvation` (`threefold-salvation-framework`) | Mid-semester review: the seven threads (Chapter 01) against the six theme explorers |
| 8 | Chapter 08 `kingdom-of-god`; explorer `kingdom` | Already/not-yet: catalogue the chapter's present-kingdom and future-consummation evidence |
| 9 | Chapter 09 `paradise-restored`; explorer `paradise` | The ten canonical parallels: classify each as explicit or intertextual |
| 10 | Chapter 10 `jesus-christ-the-centre`; Scripture index (225 refs) | Convergence exercise: locate each of the seven threads' key references in the Scripture index |
| 11 | Covenants surface deep week: four provisions of the New Covenant (Hebrews 8:10–12), Eden context | Essay 2 (due): the New Covenant's four provisions in the light of the preceding four covenants |
| 12 | Online epilogue `rod-of-his-strength` (13 entries, `rod-enthroned` → `rod-consummation`) | Psalm 110 exposition: how the epilogue synthesises priesthood, kingdom and Spirit |
| 13 | Synthesis | Oral examination: defend one thread's Christ-centred reading against two others |

**Free-tier completeness:** a student can complete the entire semester without purchase. Premium (PROPOSAL): the manuscript as recommended text; workbook for personal revision; institutional licence for LMS delivery (§4 T4).

### 3.3 P3 — Christian school term plan (10 weeks, Years 9–12)

One chapter per week, 40–50 min lessons: visual hook (gallery plate/timeline), guided online reading, class discussion, short written response. All student-facing questions here are drafts.

| Wk | Chapter | Visual hook (free) | Draft class question **[DRAFT — authorial approval required]** |
|---|---|---|---|
| 1 | 01 `master-timeline` | Plate 01 + the 19-movement timeline | Put these in order without looking: Creation, Law, Pentecost, Promise, Return of Christ — then check the timeline. What surprises you about the order? |
| 2 | 02 `promised-seed` | Genealogy surface (Matthew 1) | Why would a promise given in Genesis matter to a family tree a thousand years later? |
| 3 | 03 `covenants-of-god` | Covenants comparison table | A covenant is a binding promise. Which of the five covenants would you most want explained to a friend, and why? |
| 4 | 04 `the-blood` | Plate 04 | Why do you think sacrifice — not just an apology — runs through the whole biblical story? |
| 5 | 05 `priesthood` | Plate 05 | A priest stands between people and God. What would change if you believed that standing is already taken care of? |
| 6 | 06 `dwelling-of-god` | Plate 06 | From a tent in the desert to "the city without a temple" — what does God's dwelling teach about where God meets people now? |
| 7 | 07 `salvation` | Plate 07; explorer `salvation` | Noah's ark as refuge: what does "refuge" say about the kind of salvation the Bible teaches? |
| 8 | 08 `kingdom-of-god` | Plate 08 | "Sovereignty" versus "delegated dominion": which describes your part in the world, and what is the difference? |
| 9 | 09 `paradise-restored` | Plate 09 | List three things Eden had and three things the final city has that Eden did not. |
| 10 | 10 `jesus-christ-the-centre` | Plate 10 + epilogue panorama | "He came, He lives, He shall appear": write a short paragraph on which of these three gives you most hope. |

Assessment (PROPOSAL, teacher's discretion): weekly written responses + a final visual task (student redraws one movement of the timeline from memory). **Free-tier completeness:** nothing printable is required; all reading and visuals are online. Premium (PROPOSAL): site licence for classroom projection of chapter decks and workbook-page handouts within print caps (§4).

### 3.4 P4 — Small-group six-session track

Pairs chapters with their theme explorers; host prep ≈ 30 min per session from free surfaces. Sessions use the registered chapter questions (see P1 table, quoted verbatim there) plus one drafted group question each.

| Session | Free-tier content | Draft group question **[DRAFT — authorial approval required]** |
|---|---|---|
| 1 — The whole story | Chapter 01 `master-timeline` + Chapter 02 `promised-seed`; timeline surface | Share one moment when you saw a "small" event turn out to be part of a bigger pattern — then read the narrowing promise (Genesis 3:15 → 22:18 → 49:10 → 2 Samuel 7) together. |
| 2 — Promise and covenant | Chapter 03 `covenants-of-god`; covenants surface ("The five covenants compared"; four provisions) | Which covenant's sign or memorial would be most meaningful to keep as a household practice, and what would it remind you of? |
| 3 — Price and Mediator | Chapter 04 `the-blood` + Chapter 05 `priesthood`; explorers `blood`, `priesthood` | The chapters distinguish annual covering from once-for-all offering: where do you still live as though forgiveness needed renewing? |
| 4 — Presence and rescue | Chapter 06 `dwelling-of-god` + Chapter 07 `salvation`; explorers `dwelling`, `salvation` | "From darkness to inheritance": name one darkness and one inheritance in your current season, and let the group pray the anchor of hope over both. |
| 5 — Reign and restoration | Chapter 08 `kingdom-of-god` + Chapter 09 `paradise-restored`; explorers `kingdom`, `paradise` | The kingdom is "already revealed and still awaited": what would change in your week if you lived as a subject of that reign now? |
| 6 — The Centre (+ optional epilogue) | Chapter 10 `jesus-christ-the-centre`; optional: online epilogue `rod-of-his-strength` (`rod-willing-people`, `rod-consummation`) | "He came, He lives, He shall appear" — which appearance has your group lived on this term, and which do you need next? |

**Free-tier completeness:** the whole track runs on free surfaces; the group never pays. The host may optionally acquire the workbook for handouts (PROPOSAL, facilitator licence §4 T1).

---

## 4. Institutional licence proposal framework

> **PROPOSAL FRAMEWORK ONLY.** Nothing below is an active offer, a price list, or a commercial term. Every figure is a planning proposal in AUD requiring David George's explicit approval; FINAL-011 §3 records retail prices as *to be determined at launch*, and M10-B Phase 0 lists price-setting as an owner business decision. All paid/licenced distribution is additionally gated on: (A) Cambridge written permission received, (B) M10-B Phase 2 entitlements built and accepted, (C) explicit publication/launch authorisation. Note also that M10-B records **subscription tiers as an explicit non-goal until separately authorised** — the default proposal shape below is therefore one-time term licences; any recurring model is a separate owner decision.

### 4.1 Proposed tiers

| Tier | Shape (PROPOSAL) | Indicative AUD range (PROPOSAL — not agreed) | Grant summary |
|---|---|---|---|
| **T1 — Facilitator licence** | One named facilitator, one teaching setting, 12-month term | $49 – $149 | Projection of one chapter deck or the master deck in the licensee's own teaching; printing of workbook pages up to 60 pages/term for direct participants; no file redistribution |
| **T2 — Congregation/site licence** | One site (church, school campus, ministry centre), up to 500 attendees/enrolments, 12-month term | $390 – $890 | Everything in T1 for any number of the site's own leaders; printing up to 250 workbook copies-pages/term; on-site projection of decks and posters; site intranet/closed-LMS hosting of licensed PDFs |
| **T3 — Multi-site/network licence** | One organisation, up to 10 sites, 12-month term | $1,500 – $3,500 | T2 rights per site; network-wide facilitator training use; printing caps aggregate per site; central closed-LMS hosting with per-site cohorts |
| **T4 — Academic institutional licence** | One college/school institution, per-cohort, 12-month term | $900 – $2,500 | Closed-cohort LMS integration (upload of workbook/manuscript PDFs to enrolled cohorts only); campus projection; library copy of the print manuscript once POD is authorised; assessment reproduction rights limited to workbook **Discussion**/**Application** sections |

### 4.2 What each tier grants — dimensions to be fixed at approval

- **Streaming/projection:** in-person projection of licensed PPTX decks and gallery plates only; live-stream embedding requires the same Cambridge-permission check plus an owner decision on broadcast rights (not proposed here).
- **Printing limits:** per-term page/copy caps as tabulated; high-resolution poster files are never redistributed — print-ready plates are supplied only via licensed download or POD fulfilment; caps are licence conditions, enforced by terms (not DRM — DRM is an explicit M10-B non-goal).
- **LMS integration:** closed-cohort upload only (T2–T4); no public course hosting; no SCORM packaging proposed (no existing capability; would be new scope).
- **Territory:** worldwide **only if** Cambridge written permission grants it (worldwide clearance is sought, not held); the epilogue set may carry a UK-exclusion fallback — licence terms must inherit whatever permission conditions arrive, verbatim.
- **Term & renewal:** 12-month terms with renewal at the then-current approved price; no auto-renewal (subscription non-goal).
- **Concession pricing:** international/mission-context pricing is a possible future PROPOSAL, explicitly deferred and never implied in any material until approved.

### 4.3 Invariants (non-negotiable, whatever is approved)

1. No licence may restrict or degrade the free tier: every pathway in §3 remains fully completable without a licence.
2. Licence sales begin only after entitlements exist and are verified (M10-B Phase 2) — today they do not; no licence may be sold, promised or invoiced before then.
3. Files served under licence are the checksum-pinned regenerated-collection artefacts (`MANIFEST.json` facts); corrected editions follow existing governance (new files, never overwrite).
4. All licence revenue flows through the approved storefront architecture only — no informal or off-platform licensing.

---

## 5. Facilitator resources — specification (to be produced; none exists today)

These are **specs for future production**, not descriptions of existing assets. Nothing in this section exists beyond the 33-file collection; production of new facilitator artefacts requires owner approval, and any artefact reproducing workbook/manuscript/deck content inherits the Cambridge gating.

### 5.1 Leader guide (spec)

One produced document per pathway (P1–P4), each session containing: aim (one sentence, derived from the chapter subtitle); prep list (free-tier links: chapter slug, explorer ids, timeline/gallery surfaces); session flow with timings (teach → discuss → apply); the registered discussion questions (reproduced from the chapter registries) plus approved draft questions only; workbook handout reference (**Discussion**/**Application** for the chapter); slide range to use; safeguard notes (KJV quotations verbatim; no paraphrase of authorial wording; plates shown from licensed sources only). Estimated length: 4–6 pages per pathway.

### 5.2 Slide usage — 113-slide master deck (verified ranges)

Chapter ranges verified against `master-presentation-revised-v1.pptx` (each chapter opens with its title slide; header band carries the chapter number):

| Chapter | Slides | | Chapter | Slides |
|---|---|---|---|---|
| 01 The Master Timeline | 1–9 | | 07 Salvation | 61–70 |
| 02 The Promised Seed | 10–20 | | 08 The Kingdom of God | 71–80 |
| 03 The Covenants of God | 21–30 | | 09 Paradise Lost to Paradise Restored | 81–89 |
| 04 The Blood | 31–40 | | 10 Jesus Christ — The Centre | 90–99 |
| 05 The Priesthood | 41–50 | | Epilogue — The Rod of His Strength | 100–113 |
| 06 The Dwelling of God | 51–60 | | (total 113) | |

Facilitator guidance: teach one range per session (P1/P3), or use the ten individual chapter presentations (`presentations/chapter-01…10-*-v1.pptx`) where a single-chapter deck is preferable; the epilogue set includes its own `epilogue-presentation-v1.pptx`. Projection of any deck file is a premium/licence matter (§4); showing the gallery plates on screen from the free gallery surface is not.

### 5.3 Handout map — workbook sections

`teaching-workbook-revised-v1` contains exactly ten chapters (matching the teaching chapters 1:1), each with two sections: **Discussion** and **Application**. Mapping: pathway session covering chapter *N* → workbook chapter *N* → **Discussion** used in-session, **Application** issued as take-home. Printing of workbook pages is capped per licence tier (§4.2). The workbook is a premium artefact: handouts are the principal premium upgrade for free-tier pathways — the teaching itself never is.

### 5.4 Pathway-to-inventory map (MANIFEST.json families)

| Facilitator need | Collection file(s) | Tier |
|---|---|---|
| Teaching text (own study) | `master-manuscript-revised-v1.docx/.pdf` | Premium |
| Session handouts | `teaching-workbook-revised-v1.docx/.pdf` | Premium |
| Projection (full series) | `master-presentation-revised-v1.pptx` (113 slides) | Premium |
| Projection (single chapter) | `presentations/chapter-NN-*-v1.pptx` (×10) | Premium |
| Printed/displayed visuals | `posters/chapter-NN-*-v1.pdf` (×10, A3) | Premium |
| Epilogue session | `epilogue-presentation-v1.pptx`, `epilogue-companion-study-v1.docx`, `epilogue-teaching-manuscript-v1.docx`, `epilogue-cinematic-poster-v1.pdf` | Premium (quotation-dense: hardest Cambridge gate) |
| Cross-reference tool | `scripture-index-v1.json/.md` (225 refs) — the online Scripture index is free | Free (online) / Premium (files) |
| Everything above | `master-collection-v1.zip` (33 files) | Premium bundle |

---

## 6. Partnership materials — outline (specs to produce later)

None of these exists today; each is a production spec contingent on owner approval of this strategy, and each may be produced **only** from approved content (chapter registries, MANIFEST facts, this document). No material may state prices, licence terms, permissions or launch dates as settled.

1. **Church one-pager (A4/PDF spec):** headline (a complete ten-week teaching series, free online); the ten chapter titles; P1 at a glance; the free/premium split in one honest box; contact route. 1 page.
2. **Bible college brief (2-page spec):** P2 semester map; academic features (genealogy reconciliation, 225-reference Scripture index, five-covenant comparison); proposed T4 licence outline marked PROPOSAL; adoption-contact route.
3. **Christian school brief (2-page spec):** P3 term plan; gallery/timeline visual pedagogy; proposed site-licence outline marked PROPOSAL; age-band guidance (Years 9–12 as designed; lower years need a separate approved adaptation — not promised).
4. **Small-group host leaflet (A5/PDF spec):** P4 six sessions; "everything you need is free"; optional workbook handout note; no pricing.
5. **International ministry brief (2-page spec):** free-tier completeness; bandwidth characteristics; territory honesty (Cambridge pending; possible epilogue UK-exclusion); translations explicitly out of scope.
6. **20-minute partnership presentation outline:** 5 slides — the atlas story; the free tier tour (live); the four pathways; the premium publications and PROPOSAL licence framework; the ask (pilot). Built only from existing deck artwork and this document's facts.
7. **Pilot-programme brief (1-page spec):** cohort size, term length, feedback instrument, what pilots receive (produced facilitator pack once approved), what Echoes & Visions learns.

---

## 7. Safeguard — the free tier must remain meaningful and valuable in its own right

Binding model, quoted **verbatim** from `docs/biblical-atlas/m10b-public-launch-roadmap.md` §Confirmed model (FINAL-011 §2, binding):

> Confirmed model (FINAL-011 §2, binding): **Free** — online teaching chapters, biblical timelines, genealogies, covenants, theological explorers, illustration gallery, Scripture index, online epilogue, selected introductory resources. **Premium** — complete manuscript and workbook, high-resolution poster collections, complete presentations, epilogue companion publications, consolidated download bundles, printed (POD) editions.

And from EV-ATLAS-M11 §M11-07: *"The free educational tier must remain meaningful and valuable in its own right."*

Explicit full-value experiences that **stay free**, demonstrated against this document's own designs:

1. **The complete teaching text** — all ten chapters online, unabridged, with sections, foundational Scriptures, progressions, plates and registered discussion questions. No chapter is excerpted, sampled or truncated.
2. **All four pathways (§3) are 100 % completable free** — P1 (church series), P2 (college semester), P3 (school term), P4 (small group). Every session's teaching input is a free surface. A congregation, a college cohort, a school class or a study group can be fully taught *From Creation to Eternity* without spending anything.
3. **The complete online epilogue** — `rod-of-his-strength` with all 13 entries, the culminating theological synthesis, free (its *companion publications* are premium; its teaching is not).
4. **All study apparatus free** — 19-movement timeline, Matthew/Luke genealogies with reconciliation notes, five-covenant explorer and comparison table, six theme explorers, twelve-plate gallery, 225-reference Scripture index.
5. **The discussion questions free** — the three registered questions per chapter are part of the free chapter surface; the draft questions in §3, once approved, are published free with the pathways.
6. **Premium is convenience and artefact, never access** — workbook handouts, projection files, high-resolution posters, downloads, bundles, print. A licence buys the *tools of facilitation*; it never buys the *teaching*.

Test applied to every proposal in this document: if a free-tier user loses any teaching content, question, explorer entry or pathway step when premium launches, the proposal fails §M11-07 and must be redesigned.

---

## 8. Compliance guardrails observed in this document

- No external correspondence sent or drafted for sending; all partnership "routes" are internal specs.
- No git operations performed; this file is the sole deliverable written.
- All prices/tiers marked PROPOSAL in AUD, requiring owner approval; none presented as agreed or active; retail prices remain TBD-at-launch per FINAL-011 §3.
- Paid/licensed distribution gated on Cambridge written permission (SUBMITTED — AWAITING); epilogue works' >25 % quotation density and possible UK-exclusion flagged.
- Production HOLD respected: no publication, no storefront, no payments, `publicationEligible: false` untouched; subscription tiers, DRM and translations respected as non-goals.
- Australian/British English throughout; KJV quotations verbatim from the approved collection (the single direct Scripture quotation above is reproduced exactly as rendered in the master deck); authorial wording never paraphrased as quotation.

*Soli Deo Gloria.*
- All content facts (chapter slugs/titles/sections, explorer ids and entry counts, timeline movement ids, covenant names, gallery plate count, slide ranges, workbook sections, 33-file inventory) verified against the repository registries and MANIFEST at time of writing — nothing invented.

---

## Decisions required from David George

1. **Approval of the four study pathways (§3)** — including authorial approval or amendment of every question marked **[DRAFT — authorial approval required]** before any of them is published or shared.
2. **Approval of the licence tier framework and AUD ranges (§4)** — or direction to rework; explicit decision on whether any recurring/annual-renewal model is authorised at all given the subscription non-goal; explicit decision on whether mission-context concession pricing is ever to be proposed.
3. **Confirmation of the "selected introductory resources"** for the free tier (M10-B Phase 1 flip list) — this strategy assumes only the surfaces listed in §1.1.
4. **Facilitator production go/no-go (§5)** — whether the leader guides and partnership one-pagers are produced now (as protected drafts) or after Cambridge written permission arrives, given their workbook/manuscript dependencies.
5. **Pilot partnerships (§2)** — approval to design (not contact) pilot programmes, and the criteria for choosing pilot churches/colleges/schools when launch is authorised.
6. **International territory posture (§2.6, §4.2)** — whether to plan for worldwide licence availability or pre-build the UK-exclusion fallback for the epilogue set, pending the Cambridge response.
7. **Epilogue inclusion in group settings (§3.4 Session 6)** — confirm the online epilogue may be used as an optional free small-group session as designed.
