# M10-A Deployment Record — Protected Editor-Only Atlas Deployment

**Authorisation:** David George, FINAL-015 (2026-12-21): formal acceptance of A0–E evidence + explicit M10-A GO. Scope: protected editor-only deployment and operational verification. **NOT** public publication, commercial distribution, payments or M10-B. `publicationEligible:false` preserved throughout.

## 1. Integration rehearsal refresh (latest baselines, 2026-12-21)

- `git fetch origin` → origin/main at `297352d2` (unchanged since the FINAL-012 rehearsal); candidate ahead 685 / behind 12.
- Expected single conflict re-confirmed on the real merge: `UU vercel.json`, nothing else.

## 2. Integration merge (executed on the candidate branch)

- Merge commit: `3d35c953` — `origin/main` → `hermes/ev-atlas-06r-batch-01-corrections`.
- `vercel.json` resolved with the sanctioned union recipe: **both production crons preserved** (`/api/cron/run-pipeline` @ `0 0 * * *`, `/api/cron/publish-scheduled` @ `*/15 * * * *`) **+ approved `ignoreCommand`** (`node scripts/vercel-ignore-build.mjs`, helper present from origin/main). JSON validated post-resolution.
- Incoming main changes: docs/ops-monitor scripts + vercel.json only — no application-code overlap with atlas surfaces.

## 3. Gates on the merged tree (merge commit `3d35c953`, 2026-12-21)

- Atlas suite: **171/171 passed (8 files)**
- tsc: **0 errors** · eslint: **0 errors**
- Fresh production build (systemd-run scope, MemoryMax 6G): **BUILD_EXIT=0** — compiled successfully in 4.2 min, **685/685 static pages** generated (63 s)
- Anonymous fail-closed probes on merged-tree preview (:3111): hub 307 · chapter 307 · gallery 307 · artwork API 404 · regenerated API 404 · traversal 404 · site root/login unaffected (login 200)
- Authenticated editor navigation on merged-tree preview: hub renders ("From Creation to Eternity", protected-preview/HOLD banner, 21 atlas links); chapter 01 renders with artwork element; credentials re-entered via vault (never in chat)
- B12 production-grade CI: **PENDING PR push** — GitHub-hosted runners require push access (see §5). Local B12 evidence chain complete at `f012-full-suite-comparison.md`; merged-tree full-suite rerun is part of the CI gate once the PR exists.

## 4. Non-regression of existing platform

- Article platform, schedulers, publication services: merge adds no application-code changes to them (incoming = docs/ops scripts); `vercel.json` union preserves both crons + ignoreCommand; post-deploy smoke will re-verify crons registered and public routes unaffected.

## 5. PR + CI + deployment (FINAL-016: credentials supplied, executed)

- GitHub auth verified: `gh` logged in as **Dphoshoba** (scopes: repo, workflow, read:org, gist); remote `https://github.com/Dphoshoba/sovereign-ai-system.git`; branch clean, ahead 688 / behind 0 (fully current with origin/main via merge `3d35c953`).
- Merge brought in exactly the expected main-side files (ops-monitor scripts, `scripts/vercel-ignore-build.mjs`, `vercel.json`) — no application-code overlap, no unrelated changes beyond the reviewed phase-branch lineage.
- Branch pushed; **PR #27 opened: https://github.com/Dphoshoba/sovereign-ai-system/pull/27** (base `main`).
- Remote `vercel.json` verified on the pushed branch: both crons (`/api/cron/run-pipeline` @ `0 0 * * *`, `/api/cron/publish-scheduled` @ `*/15 * * * *`) + `ignoreCommand: node scripts/vercel-ignore-build.mjs`.
- CI: the three pre-existing workflows are branch/path-scoped (gamma / calendar / slack) and do NOT trigger on PRs to main → added `.github/workflows/m10a-release-ci.yml` (commit `ci: M10-A release CI…`): hard gates job (atlas suite 171/171 + tsc + eslint) and B12 full-suite job (JSON report artifact, triaged against `f012-full-suite-comparison.md` baseline families). Run id `50890847294`. Fresh production build on the merged tree was executed locally (BUILD_EXIT=0, 685/685) — CI does not re-run the 8 GB-heap build (runner memory envelope); recorded honestly.
- Next: David's PR approval (mandatory gate) → controlled merge → tag `v2.1` → Vercel deploy → post-deploy smoke (steps 7–11).

## 6. Rollback (unchanged, ready)

- Deploy level: Vercel instant rollback to previous production deployment (David, dashboard).
- Code level: `git revert -m 1 3d35c953` (or the PR merge commit) + redeploy; atlas content is additive.
- Data level: none — no migrations, no production data writes.
- Artwork level: originals never overwritten; rollback = re-point registry entry.
- Abort criteria (re-HOLD): any conflict beyond vercel.json at re-merge time; gates fail on merged tree; any anonymous probe returns 200 on an atlas route.

## 7. Deployment identifiers (FINAL-017 addendum — pinned BEFORE promotion)

- **Live production deployment (read-only inspection via Vercel CLI/API):** project `sovereign-ai-system` (team `davidoshoba-3659s-projects`), alias `https://sovereign-ai-system.vercel.app`
  - **Deployment ID: `dpl_63ZwFF9wRcbVLmFeNwJcgDxwQstd`** · status Ready · target production · created 2026-11-21T22:07:04+10:30
  - **Deployed Git SHA: `a6f6a948`** ("[ev-ops-monitor-only] ops: activate EV-OPS-02 cloud Production monitoring", committed 22:06:56+10:30 — 8 s before the deployment; alias `-git-main-` confirms main-branch source). Main-side commits after `a6f6a948` (11, through tip `297352d2`) never deployed: builds skipped by the project's `ignoreCommand` (ops/governance-only commits — EV-OPS-02 design).
- **Candidate containment:** `a6f6a948` is an ancestor of both `origin/main` (`297352d2`) and the PR head — the merge cannot lose production history. PR head is ahead 688 / behind 0 of origin/main.
- **Scope note (honest):** promoting PR #27 also deploys the 11 undeployed main-side commits (PoP Phase-2 guards, ops-monitor retargets, ignore-build helper) — all previously merged by David via PRs #23/#25, build-skipped since.
- **Cron compatibility (§5):** production vercel.json at `a6f6a948` carries only `run-pipeline` @ `0 0 * * *` + `ignoreCommand`; the candidate adds `publish-scheduled` @ `*/15 * * * *` exactly once — vercel.json is the sole cron source, so no duplicate execution. Both routes at the PR head are hardened to `authorizeCronRequest` (timing-safe Bearer, fail-closed when `CRON_SECRET` unset) versus the old unauthenticated GET at the production SHA.
- **Regression found and fixed pre-merge (§5/§9):** Vercel production env had **no `CRON_SECRET`** → after deploy, BOTH cron routes would 401 (existing daily pipeline would silently break). Remediated: strong random secret generated, added to Production scope via `vercel env add` (value never displayed, never in chat, local temp file destroyed; current live deployment unaffected until redeploy). Verified present via `vercel env ls`.
- **Deleted debug routes (§4):** exactly 4 (`app/api/debug/migrate-social-status`, `app/api/debug/social-status`, `app/api/research/encoding-normalizer-test`, `app/api/research/fact-verification-engine/test-semantic`). No application code imports them; the only references are three security test files that assert the routes stay removed/hardened — all three PASS on hosted CI. No active production dependency.
- **B12 hosted reconciliation (§6):** run `50891073008` → 4,590/4,601, 8 failed: newsletter ×2 + youtube-r1-recovery ×4 = exact documented baseline families; research-audit ×2 = shallow-clone artifact (git-diff vs historical SHA), root-cause fixed with `fetch-depth: 0` (not a test change, no suppression). Re-run `50893067027` → **4,592/4,601, 6 failed — research-audit resolved; residual = only the two baseline families** (newsletter AssertionErrors ×2; youtube ×4 incl. ENOENT on untracked `public/youtube-thumbnails/…` media absent from every fresh checkout). Zero atlas failures on any hosted run.
- **Rollback target (§7):** Vercel instant rollback → **`dpl_63ZwFF9wRcbVLmFeNwJcgDxwQstd`** (git `a6f6a948`). Code level: `git revert -m 1 <merge-commit>` on main + redeploy. Data level: none (no migrations). Post-rollback note: `CRON_SECRET` env can remain (old code ignores it).

## 8. Release execution — **M10-A PRODUCTION LIVE (FINAL-018, 2026-12-21/22)**

- **Authorisation:** David George, EV-ATLAS-FINAL-018 — PR #27 approved at head `ac9eef0a`, CI run `50895557259` verified; merge + deployment explicitly authorised. Pre-merge re-verification: head unchanged `ac9eef0a`, CI conclusion success at same SHA, mergeState CLEAN.
- **Merge:** `gh pr merge 27 --merge` → main tip **`9e00891f`** (merge commit; approved head confirmed ancestor). **Release tag `v2.1` → `9e00891f` pushed.**
- **Project topology discovered (read-only, honest record):** the repo feeds TWO Vercel projects in team `davidoshoba-3659s-projects`:
  - **`sovereign-ai-executive` = the live public production surface** (custom domain `www.echoesandvisions.com` + apex redirect). Git-linked to `main`; built the merge push automatically: **production deployment `dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w` READY @ git `9e00891f`** (~6 min build), alias-verified serving `www.echoesandvisions.com`.
  - **`sovereign-ai-system`** (internal `sovereign-ai-system.vercel.app`): its main→production pipeline has been dormant since ~30 Nov 2026 (no production build for the merge; recent builds are cursor-branch previews). Its production remains `dpl_63ZwFF9wRcbVLmFeNwJcgDxwQstd` @ `a6f6a948` — a pre-existing frozen state, not caused by this release. **Correction to §7 pin:** the originally pinned rollback deployment belongs to THIS project; the custom-domain rollback target is the executive project's previous production (below).
- **Step 2 answer:** the pinned rollback `dpl_63Zw…` corresponds to `sovereign-ai-system.vercel.app`, NOT to `www.echoesandvisions.com`; the live custom-domain rollback target is **`dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD`** (executive production since 13 Dec 2026; manual/CLI deploy, no git meta — closest repo state ≈ main at `de9012af`…`297352d2` era).
- **Step 3 (pre-deploy compatibility):** production DB (Supabase `aws-1-ap-southeast-2` pooler) introspected READ-ONLY via `prisma db pull --print`: candidate schema additions all present live (Connector* models, `isTest` columns ×6, `specificationVersion`, `disputes`) — DB migrated ahead by the BA L2 lineage running on executive since 13 Dec; no migration step needed (build runs `prisma generate` only). Env: `CRON_SECRET` PRESENT on both projects (executive already had it — its lineage code has run cron-auth since 13 Dec; system provisioned pre-merge, §7). `DATABASE_URL` + Supabase keys present both. `ENCRYPTION_KEY` absent on both — pre-existing state with explicit dev-key fallback in `lib/connectors/utils/encryption.ts`; NOT added (a new key would invalidate already-encrypted connector credentials) — advisory item for David. `ARTICLE_IMAGES_BUCKET` falls back to the default bucket name.
- **Step 5 (deployed SHA):** alias inspection confirms `www.echoesandvisions.com` → `dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w`; runtime logs confirm the same deploymentId serving production traffic with `branch: main`.
- **Step 6 (editor navigation):** authenticated editor session (vault credentials re-used via session-cookie transplant localhost→production; credentials never in chat): `/admin` shows nav entry **"Biblical Atlas — From Creation to Eternity"**; clicking it opens `/biblical-atlas` hub (h1 "From Creation to Eternity", protected-preview/HOLD banner).
- **Step 7 (content):** all 10 chapters render with correct artwork incl. corrected editions (ch02 `image12_v2`, ch03 `image15_v2`, ch05 **`image18_v2`**, ch06 `image16_v3`, ch08 `image17_v2`, ch10 `image13_v2`); BibleGateway links `_blank`+`noopener` on every chapter; genealogies/timeline/gallery (12 thumbs)/Rod + salvation explorers render; resources page exposes 59 protected download hrefs; **live production checksums 5/5 PASS byte-exact**: `image18_v2.png` `c6419055…` (3,335,440 B), `image1_v2.png` `817fefbd…` (2,987,102 B), `regen-master-manuscript-revised-v1` `0d98785f…` (8,157,824 B), `regen-master-collection-v1` `b4fba7f4…` (34,103,550 B), `regen-scripture-index-v1` `8ddb1bdc…` (22,764 B).
- **Step 8 (denial):** anonymous — `/biblical-atlas` 307→`/login`, gallery 307, artwork/regen/res APIs 404, traversal 404, `/login` 200. Non-editor — temporary viewer account (`7a3c13d2…`, admin API, no existing roles touched): every atlas page redirected to `/sovereign-ai`, all API probes 404; account deleted afterwards (DELETE 200 → GET 404 → login 400; credential file destroyed).
- **Step 9 (platform regression):** public site live — `/` 307→`/sovereign-ai` 200, `/blog` 200, individual article 200. Cron registrations on executive unchanged by the merge (2 before, 2 after: `run-pipeline` @ `0 0 * * *`, `publish-scheduled` @ `*/15 * * * *`) — vercel.json is the sole cron source, no duplicate execution introduced (the system project's single dormant `run-pipeline` registration predates this release and its pipeline is not deploying). Cron auth fail-closed live: unauthenticated 401, wrong-bearer 401.
- **Step 10 (natural scheduled execution):** live Vercel runtime log capture of the natural `vercel-cron` invocation at **2026-12-21T22:15:14Z** on the NEW deployment: `GET /api/cron/publish-scheduled`, `source:"vercel-cron"` → `{eligible:0, published:0, skipped:0, failed:0}` — **no premature publication**; the same capture shows Prisma queries over the new schema columns succeeding live. Read-only DB check (`scripts/atlas/m10a_premature_publish_check.ts`, re-runnable): publishedSinceDeploy 0, updatedSinceDeploy 0, scheduled-overdue-unpublished 0; status distribution unchanged (published 22, review-required 110, draft 5, review 1, rejected 1, archived 12).
- **Step 11 (identifiers + rollback):** production = executive `dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w` @ `9e00891f`, tag `v2.1`, domain `www.echoesandvisions.com`. **Rollback:** instant — promote previous production `dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD` (dashboard or `vercel promote`); code — `git revert -m 1 9e00891f` + redeploy; data — none (no migrations run; DB untouched by this release); system project untouched at `dpl_63Zw…`. Post-rollback `CRON_SECRET` envs can remain (prior executive build already used it; the system project's dormant build ignores it).
- **Preserved:** `publicationEligible:false` everywhere (atlas content serves only through editor-gated routes; verified live). M10-B, public Atlas access, commercial distribution, storefront and payments remain **HOLD**.

## 9. Release seal — **SEALED (EV-ATLAS-M10-A Release Closure, David George, 2026-12-22)**

> David George: "I acknowledge and accept the successful M10-A production deployment of v2.1."
>
> **Sealed release:** tag `v2.1` @ `9e00891f` · production `dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w` (`www.echoesandvisions.com`, project `sovereign-ai-executive`) · rollback pins `dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD` (custom domain) / `dpl_63ZwFF9wRcbVLmFeNwJcgDxwQstd` (system project) · evidence chain: this record §1–§8, `m10-formal-acceptance-record.md` (signed), `f012-full-suite-comparison.md`, `m06-authenticated-walkthrough.md`, CI runs `50891073008`/`50893067027`/`50895557259`, B12 artifacts. All preserved as-is; no evidence file is to be rewritten hereafter — corrections only by addendum.
> **Monitoring:** Atlas fail-closed invariants added to the EV-OPS-01 hourly production monitor (hub 307, artwork 404, resources 404; monitor pin updated to the sealed deployment) — `ops/ev-ops-01/lib/config.mjs` on main.
> **Security remediation milestone (separate, NOT authorised for execution):** ENCRYPTION_KEY dev-fallback advisory recorded with a non-destructive credential-preserving migration plan at `docs/governance/encryption-key-remediation-plan.md`. **No key rotation or replacement without David's explicit authorisation.**
> **M10-B roadmap preserved:** `m10b-public-launch-roadmap.md` (prepared, NOT executed; Phase 0 preconditions unchanged).
> **Standing guard:** `publicationEligible:false` and all editor-only protection remain until separate public-launch authorisation.

Soli Deo Gloria.
