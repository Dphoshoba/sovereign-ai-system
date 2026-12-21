# Theological Review Pack — EV-ATLAS-06R §4

**Decision owner:** David George (designated authorial reviewer — assignment pending explicit confirmation).
**Rule:** no blanket approvals. Each area is decided individually (approve / correct / defer) with reviewer identity + timestamp, recorded ONLY from David George's explicit words. Until then every area stays `AWAITING DECISION` and all content stays draft/unverified.

## What each file contains

Review identifier · **actual implemented teaching text** (verbatim from the content modules, generated — never retyped) · foundational Scripture · supporting manuscript excerpts (from the master docx, checksum-verified before extraction) · content classification per unit · existing editorial flags · related artwork + open corrections · proposed correction (agent proposals are explicitly marked; most areas: none) · empty decision block · content version + checksums (pack content sha256/16 + per-source-file sha256 — regenerate after any content change and re-review).

## Suggested batches (manageable sittings, foundations first)

| Batch | Areas | Focus |
|---|---|---|
| 1 | TR-01, TR-02 | Promised Seed; genealogies (qualifications wording) |
| 2 | TR-03, TR-04 | Incarnation; the five covenants (largest file) |
| 3 | TR-05, TR-06 | Sacrifices; priesthood core |
| 4 | TR-07, TR-08 | Promise/oath; anchor-within-veil |
| 5 | TR-09, TR-10 | Dwelling; Ark of Salvation |
| 6 | TR-11, TR-12, TR-13 | Sovereignty; already/not-yet; paradise |
| 7 | TR-14 | Rod of His Strength epilogue (passage chain Ps 110 → Acts 2:33 → Heb 12:22-24 → 1 Cor 15:24-28) |

B2 (contextual relevance, V1-12) rides with each batch: while reading the actual text, confirm the cited passages support the teaching point.

## Regeneration

```bash
python3 scripts/atlas/extract_manuscript_excerpts.py   # manuscript excerpts (asserts master sha256)
npx tsx scripts/atlas/build_review_pack.mts            # rewrites all 14 TR files + checksums
```

Filtered areas (TR-03, TR-06/07/08, TR-10, TR-11, TR-12) show the keyword-selected subset; each states its filter note — review the full source module when context requires.

## Files

TR-01-the-promised-seed · TR-02-matthew-and-luke-genealogies · TR-03-the-incarnation-and-prepared-body · TR-04-the-five-principal-covenants · TR-05-former-sacrifices-and-christ-s-perfect-sacrifice · TR-06-christ-s-everlasting-priesthood · TR-07-the-promise-and-oath · TR-08-the-anchor-within-the-heavenly-veil · TR-09-the-dwelling-of-god · TR-10-the-ark-of-salvation · TR-11-god-s-unchanging-sovereignty · TR-12-present-and-future-kingdom-realities · TR-13-paradise-restored · TR-14-the-rod-of-his-strength-epilogue · `manuscript-excerpts.json` (extraction evidence incl. master docx sha256)
