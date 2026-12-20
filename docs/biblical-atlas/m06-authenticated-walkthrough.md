# M06 — Consolidated Authenticated Walkthrough Script (dependency §4)

**One session against the stable release candidate** (tag from `release-candidate-report.md`). Prerequisites: David's credentials entered **by David in the browser** (never via chat/agent); dev or preview server running the tagged candidate; this document open beside the browser. Agent role during the session: observe, record evidence, never type credentials.

**Exact preview URL (FINAL-005):** `http://localhost:3111` — dev server running the post-reconciliation tree (final release candidate; supersedes the RC1-tagged preview). Sign-in: `http://localhost:3111/login`. Key pages: `/biblical-atlas` (hub) · `/biblical-atlas/gallery` (12 plates incl. approved plate 11 and plate 06 v3) · `/biblical-atlas/explore/rod-of-his-strength` (epilogue, R8 master illustration) · `/biblical-atlas/master-timeline` · genealogies/covenants/resources pages. A condensed 12-step numbered session is embedded in the M09 acceptance package (Section H). Walkthrough scope per FINAL-005 §10: editor access, non-editor restrictions, responsive layouts, accessibility, download integrity.

## A. Authenticated full-render evidence (closes M01 remainder)

| # | Step | Expected | ✓ |
|---|---|---|---|
| A0 | From `/admin` (Articles administration), click the nav entry **“Biblical Atlas — From Creation to Eternity”** (beside Articles) | Atlas hub opens through normal navigation — no manual URL entry; article administration unchanged (FINAL-007 navigation-integration criterion) | ☐ |
| A1 | Sign in as editor role | session established, no console errors | ☐ |
| A2 | `/biblical-atlas` hub | full render (not 307 redirect), all seven theme cards + epilogue | ☐ |
| A3 | Each of the 10 chapter pages | content renders, illustrations load, Scripture links resolve to Bible Gateway hrefs | ☐ |
| A4 | Genealogy explorer (Matthew + Luke) | both datasets render; counting-convention explanation visible; Mary milestone present | ☐ |
| A5 | Epilogue explorer (Rod of His Strength) | 13 entries, threefold table, RodOfStrengthDiagram **above** entries, synthesis safeguards visible | ☐ |
| A6 | Gallery | 12 plates, correction badges on superseded plates, plate 06 v3 lettering legible, plate detail modals | ☐ |

## B. Visual matrix (390 / 768 / 1440 px × light / dark)

Spot pages: hub, one chapter (02), genealogy explorer, epilogue explorer, gallery, resource center. Check: no overflow/clipping, diagram legibility, table reflow, contrast of gold-on-navy elements in dark mode. Record screenshots per cell (12 combinations × 6 pages, spot-level).

## B2. Accessibility (FINAL-005 §10)

| # | Step | Expected | ✓ |
|---|---|---|---|
| B2.1 | Keyboard-only pass: hub → chapter → gallery → epilogue | all interactive elements reachable; focus visible; modals open/close with Esc | ☐ |
| B2.2 | Illustration alt text | every plate view exposes descriptive alt (gallery + chapter IllustrationViewer) | ☐ |
| B2.3 | Heading order on chapter + explorer pages | single h1, logical h2/h3 nesting | ☐ |
| B2.4 | Contrast spot-check | body text and gold-on-navy banners ≥ 4.5:1 (light + dark) | ☐ |
| B2.5 | Scripture links | open in new tab with rel set; link purpose clear from text | ☐ |

## C. Role-based security

| # | Step | Expected | ✓ |
|---|---|---|---|
| C1 | Signed out: visit editor routes/APIs | 401/403 or redirect — fail-closed (machine-pinned; verify live) | ☐ |
| C2 | Non-editor account: same routes | denied | ☐ |
| C3 | Editor account: resource download endpoints | allowed | ☐ |
| C4 | Publish-governance surface | HOLD enforced; no public atlas routes activated | ☐ |

## D. Editor download checksum proof (download integrity, FINAL-005 §10)

1. As editor, download: master book PDF, workbook PDF, one poster, one deck; plus one regenerated-collection file if exposed.
2. Compare sha256 against `resource-inventory.md` / `regenerated-collection/v1/MANIFEST.json` values (agent computes live during session).
3. Record match/mismatch per file. Any mismatch = release blocker.

## E. Sign-off fields

**Session evidence log (2026-12-21, FINAL-009):** author authenticated on the candidate preview and confirmed the hub renders on desktop (author screenshots); navigation-integration entry (A0) live in the admin nav; hub/timeline/genealogies/covenants/explore/resources banners and chapter-card badges reconciled to the decision registers (authorial approval vs publication authorisation now distinguished everywhere); hub epilogue entry (R8 card → Rod of His Strength explorer + Ark of Salvation link) added and pinned; anonymous fail-closed probes re-verified (307/307/404); download integrity at rest re-verified (artwork 18/18, resources 6/6, regenerated collection 33/33 sha256). Remaining in-session items: B responsive matrix, B2 accessibility pass, C non-editor denial (second account), D live download hash comparison during an authenticated session, E formal sign-off.

**FINAL-010 §6 agent-side verification (no credentials required):** responsive — Next default viewport meta + five `@media` blocks in `atlas.css` (card grid, hero, banners reflow); accessibility — suite pins alt text on every gallery image (12/12), labelled download anchors (`aria-label` incl. format + size + approval state), `role="status"` banners, labelled epilogue card link, focus-visible styles (`atlas-focus`); non-editor denial — `canPublishAsEditor` enforced in the atlas layout, chapter route and both protected endpoints, pin-enforced in tests (explorers 316/333, gallery-resources 494/505/515), anonymous probes 307/404; noindex — `robots: { index: false, follow: false }` on the atlas layout; download integrity — delivery allowlist pins (facts ≡ MANIFEST.json, traversal/extension/filename guards) + at-rest sha256 verification. Live in-browser capture of B/B2/C/D inside authenticated surfaces remains David's private-credential session.

> Walkthrough date/time: ________ Candidate: post-reconciliation HEAD ________ Browser/OS: ________
> A: ☐ pass ☐ fail · B: ☐ pass ☐ fail · B2: ☐ pass ☐ fail · C: ☐ pass ☐ fail · D: ☐ pass ☐ fail
> Findings (blockers first): ________
> David George signature/decision: ________

Failures do not roll back automatically — each becomes a register entry with disposition at M09.
