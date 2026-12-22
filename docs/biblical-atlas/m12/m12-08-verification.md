# M12-08 — Final Verification Record (M11/M12 candidate)

Candidate: branch `hermes/ev-atlas-m12` (draft PR #28 for hosted CI; **merge forbidden** without David George's written GO). Baseline: M11 tip `0b76b16e`; hosted baseline residual set recorded at FINAL-016 (4,592/4,601; residual 6 = newsletter ×2 + youtube-r1 ×4).

## 1. Equivalent-environment regression (hosted CI — the M12-08 preference)

Run 51049456231 (code candidate) and 51052577429 (final candidate incl. docs/package/animatic) on GitHub-hosted runners (ext4-class, no NTFS/contention artefacts), `fetch-depth: 0`. **Both runs: gates SUCCESS; both B12 completions: 4,623/4,634 with the identical 6 exact-name baseline residuals** (artifacts downloaded and names extracted):

- **gates job: SUCCESS** — atlas suite, `tsc --noEmit`, eslint atlas surfaces, **plus the new M11/M12 hard gates** (storefront+security eslint, store+connector suites).
- **b12-full-suite job: 4,623 passed / 6 failed / 4,634 total.** The 6 failures are **exact-name identical to the recorded hosted baseline residual**: `newsletter-subscribe-response` ×2 (recorded vi.fn acknowledgement AssertionErrors) and `youtube-r1-recovery` ×4 (ENOENT on untracked local media that exists only in the main NTFS checkout). **Zero atlas, learn, store or connector failures.** Artifact: `b12-full-suite-report` (downloaded, exact names extracted).
- Two CI defects found and fixed at root before this green run: (a) `generated/store-client` is gitignored so CI never generated the standalone store client → TS2307 + cascading TS7006; fix = `npx prisma generate --schema prisma/store.prisma` in both jobs; (b) hard-gate scope predated the store tree → lint+suite steps added.

## 2. Local NTFS full suite (recorded honestly; contention/FS-sensitive)

4,532 passed / 73 failed / 25 skipped (4,630). Failure population = M11's classified set (17 solo-pass load artefacts + 8 baseline-family) **plus a 9-file delta**, every delta file solo-re-run on the same tree:

| Delta file | Solo | Classification |
|---|---|---|
| atlas-gallery-resources | PASS | NTFS 5 s timeout artefact (checksums-over-disk) |
| admin-api-authorisation | PASS | parallel-load artefact |
| article-approval-audit-route | PASS | parallel-load artefact |
| article-lifecycle-mutation-inventory | PASS | parallel-load artefact |
| article-lifecycle-route-coverage | PASS | parallel-load artefact |
| social-mutation-security | PASS | parallel-load artefact |
| gamma-2-stage-5-release-cutover-checklist | PASS | parallel-load artefact |
| credential-sdk-init | FAIL 1 | **exact baseline name** "imports send routes and agent clients without credentials", 5 s timeout family |
| youtube-r1-recovery | FAIL 4 | **exact baseline names**, ENOENT untracked local media (deterministic environmental) |

Zero unexplained failures; the population fluctuates run-to-run exactly as recorded at FINAL-012 (NTFS vs ext4 changes membership, not families). M12 code changes (encryption dual-read, store client wiring, workflow, docs, learn pins) touch none of the failing suites; `tests/connectors` fully green (745 passed incl. the 7 new dual-read tests).

## 3. Schema-drift guardians + editor boundary (M12-08 named checks)

- `research-audit-article-3-evidence-coverage` + `-source-identity`: **green** (27/27 in the M11 fix-check; production `prisma/schema.prisma` byte-identical to the pinned added-line expectation — the Store* models live in standalone `prisma/store.prisma`).
- `api-editor-boundary`: **green** (6/6 solo; every new API route rejects anonymous before side effects; loopback fetches bounded by `AbortSignal.timeout(10_000)`).

## 4. Database-backed tests cannot write to production (audit)

Every test file referencing prisma does so through `vi.mock("@/lib/prisma", …)` or `vi.mock("@prisma/client")` (verified by grep across `tests/`); the only suites touching a real database are `tests/store/m11-storefront-integration.test.ts`, which (a) requires `STORE_TEST_DATABASE_URL` matching `localhost|127.0.0.1` and not `supabase`, else `describe.skip`, and (b) points `DATABASE_URL` at that same local URL inside the suite. Full-suite runs use repo-standard env with the scoped var unset → integration self-skips (25 skips observed). No test instantiates a real client against the production pooler.

## 5. Other gates on the candidate

eslint scoped 0 · atlas+store+connectors suites green · production build BUILD_FINAL_EXIT=0 (M11 tree; M12 adds no app-code beyond encryption.ts + tests + workflow, type-checked by CI) · 36/36 responsive captures + DOM a11y assertions · transaction smoke PASS (pre- and post-refactor) · encryption rehearsal evidence green · bundle reconciliation RECONCILED.

## 6. Outstanding limitations (honest)

- Local NTFS suite retains its recorded artefact population (hosted CI is the equivalent-environment evidence).
- Keyboard-only walkthrough on RC remains an RC acceptance item.
- Gelato unit pricing / Ingram shipping+handling remain ⬜ account-gated (m12-02/05).
- CI B12 job is `continue-on-error` by design (report + triage, not a hard gate); hard gates are atlas/tsc/eslint/store suites.

Soli Deo Gloria.
