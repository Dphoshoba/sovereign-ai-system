# M10 Formal Acceptance Record — Echoes & Visions Biblical Teaching Atlas

**For signature by David George (author and programme owner).**
Candidate: branch `hermes/ev-atlas-06r-batch-01-corrections` @ `b268f056` (documentation through FINAL-014 commits). Preview: `http://localhost:3111` (WSL, editor-gated). Date of execution: 2026-12-21.
Status: **PRODUCTION HOLD — acceptance of this record does not authorise deployment.** M10-A executes only on David's explicit GO; M10-B on separate later authorisation.

## A0–E evidence matrix (verified vs outstanding)

| Ref | Check | Result | Evidence |
|---|---|---|---|
| A0 | Hub reached via admin nav entry "Biblical Atlas — From Creation to Eternity" (no manual URL) | **VERIFIED** | walkthrough log, `m06-authenticated-walkthrough.md` (FINAL-014 entry) |
| A1 | Editor session established (credentials private; vault fill, never in chat) | **VERIFIED** | same |
| A2 | Hub full render: seven theme cards + epilogue; protected-preview banner distinguishes authorial approval from publication authorisation | **VERIFIED** | same |
| A3 | All 10 chapters render; single h1; plates load authenticated with correct bytes (ch01 `image2.png` `2c24bce8…`; ch08 corrected `image18_v2.png` `c6419055…`); alt text present; BibleGateway links `_blank`+`noopener` | **VERIFIED** | same + live checksum table (D) |
| A4 | Genealogies: Matthew + Luke datasets (Luke 76 persons, Adam, Mary milestone, counting-convention note) | **VERIFIED** | walkthrough log |
| A5 | Rod of His Strength: R8 diagram above entries, threefold table, synthesis safeguards; R8 panorama unchanged (`1d58439b…`) | **VERIFIED** | walkthrough log; R8 checksum pin |
| A6 | Gallery 12 plates incl. `thumb_image1_v2` + `thumb_image18_v2`; modals open with focus inside, close on Esc | **VERIFIED** | walkthrough log |
| B | Responsive matrix 390/768/1440 × light/dark on hub/chapter/gallery: zero horizontal overflow at every breakpoint | **VERIFIED (with finding)** | walkthrough log. **Finding: the Atlas ships a light-only visual design.** Under dark-scheme emulation the Atlas surfaces remain light (white ground); no native dark theme exists for the Atlas. **Dark-theme verification is NOT claimed.** |
| B2 | Accessibility: single h1 + flat h2 order; visible 3px focus outline on every keyboard stop; modal Esc-close; `lang="en"`; Scripture link semantics | **VERIFIED** | walkthrough log |
| C1 | Anonymous: hub/chapters 307→login; artwork/resources/regenerated APIs 404; traversal 404 | **VERIFIED** | probe log (curl, at walkthrough time) |
| C2 | **Authenticated non-editor denial:** temporary isolated test account (Supabase, `app_metadata.role="viewer"`, created via admin API; no existing user roles modified) — all Atlas pages redirect away (`/sovereign-ai`), all four protected API probes 404. **Account deleted immediately after verification** (admin DELETE 200; GET 404; login rejected 400; local credential file destroyed) | **VERIFIED** | FINAL-014 execution log (this record) |
| C3 | Editor: protected download endpoints serve correct bytes | **VERIFIED** | = D below |
| C4 | Publish-governance: HOLD enforced; no public atlas routes; `publicationEligible:false`; fail-closed everywhere | **VERIFIED** | probes + typed-registry pins (atlas suite 171/171) |
| D | Live authenticated downloads hashed in-session (WebCrypto SHA-256), byte-identical to MANIFEST/registry: master manuscript docx `0d98785f…` (8,157,824 B); collection zip `b4fba7f4…` (34,103,550 B); scripture index `8ddb1bdc…`; `image2.png` `2c24bce8…`; `image18_v2.png` `c6419055…` (3,335,440 B); `image1_v2.png` `817fefbd…` (2,987,102 B); `thumb_image18_v2.jpg` `e3eded54…` — **7/7 PASS** | **VERIFIED** | walkthrough log |
| E | Formal authorial sign-off | **OUTSTANDING — this document** | signature block below |

## Outstanding limitations (honest record — not verified, not claimed)

1. **E signature** — this record awaits David's signature (below).
2. **Dark theme** — Atlas is light-only by design; no dark-theme verification claimed (B finding).
3. **Production-grade CI hardware** — B12 was verified on the development host with full per-file isolation evidence (`f012-full-suite-comparison.md`); a CI-hardware re-run remains a GO-time pre-promotion step.
4. **Production build at exact final docs commit** — BUILD_EXIT=0 (685/685) was executed at `50ffe6ca`; subsequent commits changed artwork intake, content (timeline/ch01), regenerated collection files and docs only. A fresh production build on the merged tree is a scripted GO-time gate (runbook).
5. **CUP permission** — application COMPLETE-FINAL, NOT SENT; permission not granted or claimed. Gates M10-B and any paid UK distribution only.
6. **Premium storefront** — NOT implemented; editor-controlled protected delivery exists and must not be described as a storefront (M10-B scope, roadmap prepared not executed).

## Preservation statement (§9)

Verified teaching content (author-approved C.1–C.12), all artwork originals + corrected editions (v2/v3 files, never overwritten), the 33-file regenerated publication collection (checksum-pinned) and the confirmed hybrid publishing model are preserved unchanged by this verification round.

## Signature — **EXECUTED (FINAL-015)**

> **Recorded 2026-12-21 (FINAL-015, David George, authorial reviewer):** "I formally accept the completed A0–E verification evidence and the documented limitations. I hereby authorise M10-A — Protected Editor-Only Deployment." Acceptance record `d0370dca`. This authorisation covers M10-A only: protected editor-only deployment and operational verification. It does **not** authorise public publication, commercial distribution, payments activation or M10-B execution. `publicationEligible:false` is preserved throughout.
>
> Signature: **David George (recorded via FINAL-015 directive, 2026-12-21)**  Date: **2026-12-21**
>
> M10-A GO (separate, explicit): ☒ **given 2026-12-21 (FINAL-015)** — execution evidence: `m10a-deployment-record.md`

Soli Deo Gloria.
