# M06 — Consolidated Authenticated Walkthrough Script (dependency §4)

**One session against the stable release candidate** (tag from `release-candidate-report.md`). Prerequisites: David's credentials entered **by David in the browser** (never via chat/agent); dev or preview server running the tagged candidate; this document open beside the browser. Agent role during the session: observe, record evidence, never type credentials.

**Exact preview URL (M09):** `http://localhost:3111` — dev server running the `v2.1-ev-atlas-rc1` tree (WSL port reaches the Windows browser via localhost). Sign-in: `http://localhost:3111/login`. Key pages: `/biblical-atlas` (hub) · `/biblical-atlas/gallery` (12 plates incl. approved plate 11) · `/biblical-atlas/explore/rod-of-his-strength` (epilogue, R8 master illustration) · `/biblical-atlas/master-timeline` · genealogies/covenants/resources pages. A condensed 12-step numbered session is embedded in the M09 acceptance package (Section H).

## A. Authenticated full-render evidence (closes M01 remainder)

| # | Step | Expected | ✓ |
|---|---|---|---|
| A1 | Sign in as editor role | session established, no console errors | ☐ |
| A2 | `/biblical-atlas` hub | full render (not 307 redirect), all seven theme cards + epilogue | ☐ |
| A3 | Each of the 10 chapter pages | content renders, illustrations load, Scripture links resolve to Bible Gateway hrefs | ☐ |
| A4 | Genealogy explorer (Matthew + Luke) | both datasets render; counting-convention explanation visible; Mary milestone present | ☐ |
| A5 | Epilogue explorer (Rod of His Strength) | 13 entries, threefold table, RodOfStrengthDiagram **above** entries, synthesis safeguards visible | ☐ |
| A6 | Gallery | 11 plates, correction badges on plates 02/06 etc., plate detail modals | ☐ |

## B. Visual matrix (390 / 768 / 1440 px × light / dark)

Spot pages: hub, one chapter (02), genealogy explorer, epilogue explorer, gallery, resource center. Check: no overflow/clipping, diagram legibility, table reflow, contrast of gold-on-navy elements in dark mode. Record screenshots per cell (12 combinations × 6 pages, spot-level).

## C. Role-based security

| # | Step | Expected | ✓ |
|---|---|---|---|
| C1 | Signed out: visit editor routes/APIs | 401/403 or redirect — fail-closed (machine-pinned; verify live) | ☐ |
| C2 | Non-editor account: same routes | denied | ☐ |
| C3 | Editor account: resource download endpoints | allowed | ☐ |
| C4 | Publish-governance surface | HOLD enforced; no public atlas routes activated | ☐ |

## D. Editor download checksum proof

1. As editor, download: master book PDF, workbook PDF, one poster, one deck.
2. Compare sha256 against `resource-inventory.md` / manifest values (agent computes live during session).
3. Record match/mismatch per file. Any mismatch = release blocker.

## E. Sign-off fields

> Walkthrough date/time: ________ Candidate tag: ________ Browser/OS: ________
> A: ☐ pass ☐ fail · B: ☐ pass ☐ fail · C: ☐ pass ☐ fail · D: ☐ pass ☐ fail
> Findings (blockers first): ________
> David George signature/decision: ________

Failures do not roll back automatically — each becomes a register entry with disposition at M09.
