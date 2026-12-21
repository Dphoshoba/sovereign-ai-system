# Scripture Translation Permissions Assessment (EV-ATLAS-06R §9)

**Translation used:** King James Version / Authorized Version (KJV) exclusively — machine-verified across all atlas data (every structured reference carries `translation: "KJV"`; no other translation text present).
**Authoritative rights-holder information:** Cambridge University Press, the Crown's patentee (cambridge.org — "Rights and Permissions: KJV", retrieved 2026-12-17). **Permission is NOT assumed granted anywhere this document says a request is required.**

## Rights position (source: Cambridge UP)

- **United Kingdom:** rights in the Authorized Version are **vested in the Crown and administered by Cambridge University Press** (Crown's patentee). Reproduction of up to **500 verses** is permitted for **liturgical and non-commercial educational use**, provided the quoted verses (a) do not amount to a **complete book of the Bible** and (b) do not represent **25% or more of the total text of the work** in which they are quoted, and the acknowledgement is included:
  > _Scripture quotations from The Authorized (King James) Version. Rights in the Authorized Version in the United Kingdom are vested in the Crown. Reproduced by permission of the Crown's patentee, Cambridge University Press_
- **Non-sale materials** (church bulletins, orders of service, **posters, presentation materials or similar media**): a complete copyright notice is not required, but **"KJV" must appear at the end of each quotation**.
- **Commercial publications / anything exceeding the guidelines:** written permission from the Permissions Department, Cambridge University Press (permissions@cambridge.org; "Bibles Request Form — Permissions" asks for verse count, % of work, purpose, territory, formats, print run, price, UK distribution scale).
- **United States (and most other territories):** the KJV is in the **public domain** — no formal permissions required (Yale Divinity Library guidance confirms the US/UK split).

## Atlas exposure by format and territory

| Format / channel | Quotation exposure (measured) | UK position | Non-UK position | Required action before release |
|---|---|---|---|---|
| **Website publication** (app pages, editor-gated → public) | ~300 structured references; full-verse quotation limited (2 verbatim quotations + short in-body quotes; most refs are citations, not reproduced text) | Within 500-verse/25% limits **if** the quoted-verse extent is confirmed < 500 and < 25% per page-work; acknowledgement required | Public domain — acknowledgement good practice | Count quoted verses per surface; add the Cambridge acknowledgement to the atlas footer/about when any surface goes public in/for the UK |
| **Downloadable PDFs** (master PDF, teaching atlas PDF, workbook PDF — own works containing KJV text) | **M09 quoted-verse audit (2026-12-19, extended per prep-acceptance §4 — tiers: full / ≥12 words / 6–11 words; scope incl. candidates, artwork lettering, PPTX notes):** master book **2 full/substantial** (Psalms 115:1; Romans 11:36) + 12 partial; workbook 2 partial; all other registered files 0–2 partial; regenerated epilogue candidates 5 full + 6 substantial + 24 partial each; artwork lettering 1 partial; 47 distinct verses any tier collection-wide — the earlier "verse-saturated / 25% plausibly exceeded" reading conflated mentions with quoted verses and is **withdrawn** | **Within the no-permission guideline for all thirteen registered works** (≤47 ≪ 500 verses; per-work quoted proportion ≤ 1.9–5.7% ≪ 25%, FINAL-002 §5 bounds) — acknowledgement sentence required. **Exception: the four epilogue candidate drafts straddle 25% between measurement bounds (≈12–13% / ≈30–37%)** → resolve at regeneration (exact measurement / density adjustment / permission / UK exclusion) | Public domain | Include the Cambridge acknowledgement in each distributed work; re-run the audit after the §8 coordinated regeneration; courtesy/confirmation request optional (David's decision, F.1) |
| **Posters / presentation materials** (10 posters, 11 decks — non-sale) | Quotations per poster/slide are short | Falls under the **non-sale materials rule**: no full notice needed, **"KJV" must follow each quotation** | Public domain | Audit poster/deck quotations for the "KJV" suffix; add where missing (corrected edition, never overwrite originals) |
| **Printed books** (any print run of master/workbook) | Full works | Commercial print → **written permission required** (no 500-verse shelter for commercial use) | Public domain (US print); check other territories' practice | Cambridge permission request incl. print run + retail price; counsel review |
| **Commercial distribution** (any sale/monetisation, app stores, paid downloads) | All of the above | **Written permission required** | Public domain in most territories; verify per territory of sale | Cambridge request + territory list |
| **Other intended territories** | — | — | KJV public domain in US and (per Cambridge's UK-vested framing) generally outside UK Crown jurisdiction | Record intended territory list with the release manifest; re-check any territory with Bible-rights practice (e.g. UK-derived Crown territories — Isle of Man/Channel Islands: treat as UK) |

## Necessary permission requests (recorded, none assumed granted)

1. **Cambridge University Press Permissions Department** (permissions@cambridge.org, Bibles Request Form): UK distribution of the workbook PDF and printed works — verse-extent and 25% analysis to accompany the request. **Status: NOT YET REQUESTED — owner: David George (B8).**
2. Quoted-verse extent count for the public website surfaces (supports both the 500-verse check and the request form). **Status: analysis prepared; final count at release-scope freeze.**
3. "KJV" suffix audit on posters/deck quotation lettering (rides with the artwork/pack inspection B3/B5; corrections via new editions only).

## Attribution practice (already implemented)

Every reference displays translation identity (KJV); verbatim quotations carry "(KJV)" attribution; genealogy datasets record source URL, retrieval timestamp and sha256. When any surface goes public for UK audiences, add the full Cambridge acknowledgement sentence to the atlas about/footer.

**Assessment owner:** David George · **Prepared:** 2026-12-17 (EV-ATLAS-06R) · **Sources:** Cambridge University Press rights pages (retrieved 2026-12-17), Yale Divinity Library KJV permissions guidance.

**M09 re-verification attempt (2026-12-19):** cambridge.org unreachable at attempt time (curl → 403 bot-wall; real browser → Cloudflare 503). The 2026-12-17 retrieval stands as the current evidence; **re-verify the live page before the permission request is actually sent** (F.1 decision). M09 §6 distinction applied throughout this package: the 1,375 audited figure counts reference MENTIONS, not quoted verses — per-publication quoted-verse counts are in `review-pack/quoted-verse-evidence.json` (Section F of the acceptance package).

**FINAL-002 §5 verification attempts (2026-12-19, second round):** cambridge.org → Cloudflare 503 (real browser, twice); `archive.org/wayback` availability API → no snapshot for the exact URL; `web.archive.org` CDX → Internet Archive services temporarily offline. Live re-verification is therefore **blocked by external outage, recorded honestly**; the corroborated position rests on the 2026-12-17 cambridge.org retrieval + Yale Divinity Library guidance (two independent sources). Per §5, permission is NOT inferred from quotation counts: the written-clarification request (draft ready, quantities corrected to the tiered audit incl. per-work proportions) awaits David's specific authority + confirmed distribution details, and the live CUP terms must be re-verified at send time.
