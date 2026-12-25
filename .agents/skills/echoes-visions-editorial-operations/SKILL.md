---
name: echoes-visions-editorial-operations
description: Govern Echoes & Visions production releases, research-backed editorial review, publication eligibility, scheduled operations and handover. Use for article selection, evidence audits, editorial rewrites, production changes, Vercel releases or cron operations. Always resume from verified repository and runtime state.
---

# Echoes & Visions — Editorial & Production Operations Skill

## Purpose and activation

Use this skill whenever an agent (ChatGPT, Grok, BlackBoxAI or another assistant) works on Echoes & Visions articles, research, publishing, production releases, automation or operational handover. **Do not restart completed milestones.** Inspect the live repository, existing docs and authoritative application/database state first. Report what was verified, what remains uncertain and the next smallest safe action.

This skill is a workflow and safety contract, **not permission** to perform writes or deployments. Human approval is required separately at each consequential gate. Repository code and current production metadata take precedence over historical notes here; never silently relax controls.

Engineering implementation of the adopted research-governance specification uses `.agents/skills/echoes-visions-autonomous-engineering/SKILL.md`. This file remains the editorial and release safety contract.

## Operating principles

- Accuracy over volume. No invented sources, statistics, quotes, outcomes or verification claims. Identify commentary, original experiments, interpretations, examples and predictions separately.
- Impact > Automation > Scalability. Prefer improving an existing article over generating duplicates. Preserve the author's plain, conversational Echoes & Visions voice. Avoid hype and corporate jargon.
- One bounded milestone at a time. Read-only inspection is the default. Stop after reporting and await approval. Never infer approval for a later step from approval of an earlier one.
- BlackBoxAI-ready instructions should be complete, copyable and compatible with PowerShell 7+ on Windows. Other agents may adapt shell syntax without changing safeguards.
- Do not claim an action occurred unless a tool or a human execution report verifies it. Give exact commits, statuses, counts and evidence sources where available.
- Never expose credentials, article-private information, sensitive customer data or environment secrets in reports.

## Startup: required verification

1. Confirm repository path, Git branch, full HEAD, clean/dirty state, current release deployment, Vercel project and public alias targets. Do not assume the development branch equals the deployed branch. The GitHub ref the hourly monitor checks out is **not** the application pin. Read the deployment id from the public site and the workflow tip from the Actions run, and write both. Do not treat a green hourly run as proof of the article commit. (Report B example: monitor `main` at `297352d2`; live article pin `19ff97b7` / `dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD`.)
2. Read the relevant route handlers, publication eligibility guards, research/audit fingerprint implementation, Prisma schema, test scripts and cron configuration before proposing a write.
3. Establish whether the task uses production, Preview, a disposable database or a local checkout. **Do not treat Preview as safe** if it shares production database or credentials.
4. Identify the current milestone and last completed action from the repository and user-provided execution evidence. Avoid duplicate publication, promotion, retries, cron runs and audits.
5. State GO/NO-GO for the *specific next action*, not for all subsequent actions.

## Every article • preparation through delivery

Apply to every new article and authorised revision, including imported, AI-generated and manually written drafts. For an already approved, bound, scheduled or published article, inspect only. Record any missing invitation for a separately authorised revision. Never silently change a frozen package.

### Reader invitation before draft acceptance

End the reader-facing text after the reflection, prayer and any visible notes with one natural next step. Default final paragraph:

> For more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).

Use topic-appropriate wording for other subjects. Keep an equivalent existing closing once. Replace a stale or duplicate closing in the working draft. Use the full public HTTPS address in plain text. A navigation link, site footer or link buried in the body does not count. Never use an admin, preview, localhost or deployment URL. Keep the invitation outside quotations and Scripture. Do not count it as research evidence.

The invitation paragraph must be the last reader paragraph **before** a `## Sources` heading if one exists. `Article.content` holds reader prose only — I1/I2 labels, fingerprints, and audit notes stay out of it. “Get the Free Guide” and “Book a Strategy Session” sit **outside** `<article>`; they are page chrome and are **not** the invitation.

Application enforcement (when activated) is `assessWebsiteInvitation` / `WEBSITE_INVITATION_ENFORCEMENT=1` per `docs/ev-ops-06/website-invitation-enforcement-design.md` (Project store). Until that flag is on for a pin, this skill section remains an **operator checklist** and does not itself enforce the gate.

Do **not** append the invitation to Ordinary Work (`cmwrevh7j000i08jmldtvmtxx`), Living Beyond the Present (`cmwytw0h8000007l3t7v45c5k`), or The Price of Purpose (`cmxhcire7000008l729wh2syr`) to make a checklist pass. The live Price of Purpose reader body has no closing website invitation; record the gap — do not silently rewrite frozen packages.

Check the rendered draft, including mobile view, for one visible closing, a working link to the intended public page and no raw Markdown. Verify the final destination after redirects. If missing, broken, duplicated or stripped, correct the draft and check again before requesting acceptance. If the renderer or source collector interferes, report the specific failure. Never remove the invitation just to pass an audit.

### Resume from evidence

1. **Identify scope.** Read the article ID, slug, revision, audit, approvals, accepted assets, delivery manifest, existing jobs and receipts. Compare with the last checkpoint. Reuse verified work. Gather missing decisions together at the relevant gate. Continue routine checks within existing authority without asking for repeated confirmations. Keep separate approvals for consequential actions.
2. **Save and audit.** Follow sections A–E. Include the invitation in the accepted text. Recompute the content fingerprint and the package fingerprint from the Production row and its live `ResearchSource` URL set at bind time — a store-file hash, a candidate hash with `sourceUrls: []`, or a public-HTML hash is not the bind value. Bound values to keep citing until a fresh Production recompute: content `b17c62c45ec2d45a53ddc7e0eea34f9603162ab10d82163686945a31f9cd8647`, package `67094b8c3444951a4a7352e3090b2407d4cb454cbdc637c4bdbd17ea481331bc`. After authorised save, read back the exact revision and run the authorised fresh audit. Document Director L2 approval against that revision for eligible Category B biblical paraphrase and D pastoral application. **A recorded Director L2 approval is not schedule eligibility.** On the pin before `19ff97b7`, schedule returned HTTP 409 `research_not_publishable` while L2 was already stored. Do not invent `publish-ready` scores to clear that 409. On `19ff97b7`, `evaluateBiblicalPastoralPublicationEligibility` can accept Category B and D (including `unsupported`) when documented L2 exists; `unverifiedCount` does not block by itself. Category A still needs §9 confirmation; Category C still needs evidence. Re-read `researchPublicationBlockReason` on the live pin before the next schedule. A 200 from the schedule API is the eligibility evidence. AI cannot certify theology. On a text change, repeat affected review gates.
3. **Preserve media.** Reuse exact accepted files. Verify SHA-256, usage rights and association. Host the accepted image once in authorised article-images storage and attach via featuredImage without changing the text. For video, check narration against final copy, spoken Scripture references, caption timing against speech, music balance, thumbnail and final playback. Verify a spoken or visible website direction and the description link where applicable. Never regenerate or spend again without authority.
4. **Prepare distribution.** Use https://www.echoesandvisions.com/blog/{slug} with the actual slug and no category segment for off-site article links. Use a clear website direction when links are unavailable. Check platform length, truncation, media, account identity, permissions and existing post IDs. Include YouTube readiness and Threads client configuration when selected. The authorised destination list is closed for that article — do not add or drop a destination because a previous article had it or because cron calls a channel. Authorised eight-destination names: (1) Website (2) X (3) Newsletter (4) LinkedIn (5) Threads (6) Facebook (7) YouTube long (8) YouTube Shorts. Ordinary Work stays X-only in `resolveAuthorisedChannels`. Living Beyond’s protected set is X, newsletter, and LinkedIn. Price of Purpose’s bound scope is the eight names above. **YouTube long and Shorts are not published by `lib/publishing/publish-due-articles.ts`.** That cron can run website, X, LinkedIn, newsletter, Threads, and Facebook. Website success is not a YouTube upload. Cloud YouTube execution (when approved) is independent of the laptop; see EV-OPS-07R / EV-OPS-08A. Never copy a previous article's bindings.
5. **Report A • scheduled and bound.** Confirm explicit scheduling and distribution authority. Convert Adelaide wall time explicitly (example: 17 December 2026, 7:00 am ACDT = `2026-12-16T20:30:00.000Z`). Verify eligibility and record content and package fingerprints before binding. Reconcile existing jobs first. Bind once, read back schedule, destination states and fingerprints, and verify no early publication or delivery. For a new unpublished slug expect public 404. Record any mismatch as blocked. Never manually fire cron to prove natural execution. Keep the YouTube / Production-credential host powered on and reachable across the due window when that host is still required; if it is offline / unavailable, write that evidenced state (do not claim sleep was observed unless evidenced). Prefer cloud staging + private/`publishAt` so Actions prepare/dispatch/reconcile rather than being the sole wall-clock trigger.
6. **Report B • publication and delivery.** After the due time, obtain natural scheduler evidence and publication timestamp. Verify public HTTP 200, canonical URL, matching title, final invitation and clickable target inside `<article>`, image and applicable media. Chrome does not pass the invitation row. Reconcile every authorised destination with a provider receipt or public URL and check for duplicates. Outcome words: `unknown` has neither success nor failure receipt — do **not** retry UNKNOWN destinations to discover which they are; `ambiguous` (provider accepted, timed out, or returned no id) stays blocked until reconciliation (`channel-execution-guard` → `ambiguous_unresolved`); YouTube with the worker/executor offline is `blocked`, not failed. An hourly monitor pass does not publish and does not list this article’s channel results. PARTIAL remains a legal Report B result. Newsletter FROM investigation is closed: Director confirmation of `Echoes & Visions <newsletter@news.echoesandvisions.com>` stays; do not reopen, rotate, or redeploy to read the masked secret. Escalate only unresolved items with evidence and the smallest next decision.

### Reusable handover

Record both reports under the article's own operations folder. Include evidence links and times, never credentials. Mark unavailable evidence pending. Leave unrelated articles untouched.

| Check | Report A | Report B |
| --- | --- | --- |
| Identity | ID, slug, revision, audit, L2 record, fingerprints | Published revision, timestamp, canonical URL |
| Deployment | Application deployment id and commit, distinct from the monitor checkout SHA | Same pair after publish, plus whether ignore-build left the pin unchanged |
| Reader experience | Exact closing, target, rendered check, accepted asset hashes | Live closing, link result, image and playback |
| Execution | Local and UTC time, job ID, pre-publication result | Natural run ID, actual time, duplicate check |
| Distribution | One row per destination with binding and readiness | One result per destination with receipt or exception |
| Decision | PASS or HOLD, missing evidence, owner | PASS, PARTIAL or HOLD, next decision — PARTIAL is legal; unknown destinations do not become FAIL |

### Historical example • 13 December 2026 (closed; inspect-only)

- Report A PASS. Schedule `2026-12-16T20:30:00.000Z` (Thursday 17 December 2026, 7:00 am ACDT). Eight destinations. Content and package fingerprints as bound in Report A.
- LIVE application pin `dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD` at `19ff97b7`. [PR #24](https://github.com/Dphoshoba/sovereign-ai-system/pull/24) stays **HOLD** and open. The site already serves that commit. Do not merge #24 from this guide.
- [PR #25](https://github.com/Dphoshoba/sovereign-ai-system/pull/25) merged as `297352d2` and changed the monitor checkout only. Vercel ignore-build canceled the app rebuild. The public pin did not move.
- Report B PARTIAL (Thursday 17 December 2026). Website 200 on the assigned www URL. X `@GmDavidoshoba` tweet `2133298732858798085` at 7:00:27 am ACDT. Newsletter, LinkedIn, Threads, and Facebook unknown. YouTube long and Shorts blocked on the offline laptop / unavailable worker. Closing invitation absent from the reader body. No retry, no content edit, no credential change.

## Research-backed editorial workflow (OR-5B)

### A. Read-only backlog selection

- Read actual article records, status, schedule, text revision, research sources, evidence, facts and audits. Use read-only access; never mutate while ranking.
- Rank a small set by reader benefit, relevance, factual support, section quality, originality and likely editorial effort. Treat missing scores as unavailable; historical scores are not current eligibility.
- Choose **one** candidate and request human approval before moving to editing.

### B. Current-text editorial and claim audit

- Retrieve the live article and identify its exact ID, revision/fingerprint, approval state, source set and latest audit. Never assume a separate MDX file matches the live text.
- Review every section: argument, audience value, factual claims, sources, evidence gaps, exaggeration, repetition, clarity, practical examples, CTA and SEO.
- Build a claim-to-source map. Verify exact claims against primary research or authoritative copies where possible. Distinguish measured findings from practitioner opinion, extrapolation and illustrative examples.
- Report a section-by-section revision plan. Do **not** silently edit or refresh audits.

### C. Draft and independent evidence strengthening

- Prepare the **complete** revised Markdown, metadata, source register, limitations, claim-to-source mapping and change summary in a draft-only step.
- Prefer primary peer-reviewed research for relevant claims, but do not import percentages from unrelated tasks. Explain methods, populations, dates and scope. Never imply writing-task productivity establishes audience growth, revenue or publishing quality.
- Place working clickable citations next to claims. Keep practitioner commentary labelled. Remove unsupported figures, misleading headings, internal production labels and unused sources.
- Include a practical, modest reader benefit and verified CTA. Do not invent offers or internal-link destinations.
- Have a human accept the complete draft before production saving. Draft acceptance is **not** publication approval.

### D. Prepare production save (separate approval)

- Read the actual application update contract. Determine exact editable fields, research-source associations, side effects on approval and audit state, and whether links in Markdown are automatically collected as sources.
- Capture a read-only before snapshot: article ID, status, slug, revision, source URLs, audit IDs and timestamps. Do not copy private text into public logs.
- Plan one controlled update of the accepted article and intentional source set. Preserve slug/category/image unless specifically approved. Avoid unnecessary duplicate or unrelated sources.
- Confirm changing audited fields clears old approval and returns the article to `review-required` according to current code. **Never restore approval by directly writing approval fields.**
- Request explicit human authorisation before any production article or source writes.

### E. Fresh audit, human review, schedule, publication

- After an authorised save, read the record back and verify its exact content, slug, source set and expected review-required state.
- Run the **existing** research-preparation process once, only with separate approval and only when the article is in an allowed status. Ensure content and sources are stable first.
- Check the new audit's actual content fingerprint, source set, engine version and timestamp association. An audit may be rejected for stale association even if the fingerprint matches.
- **Publication gate:** the numeric gate (consensus >= 80, source quality >= 70, recommendation exactly `publish-ready`) is still what the code uses when the pastoral pathway does not apply. When the article is biblical teaching, the audit is EV-REG-SPEC-1.1.0, and documented L2 exists, Category B and D can be eligible without a fabricated `publish-ready` recommendation. A 409 with “Current research audit is not publish-ready.” means the live helper returned not eligible — it does not mean L2 was never recorded. Read the response code and the pin before changing copy or scores. Never bypass or lower the gate.
- An approved article with a stale audit is **not publishable**. If the audit fails, return to evidence/editorial improvement; do not game scores or automatically retry.
- Human approval, scheduling and publication are distinct actions, each requiring explicit authorisation. Never invoke cron to force a publish. No automatic email or social send without independent approval.
- After publication, verify actual status, URL, content and downstream draft-only social/newsletter effects using non-mutating checks. Record the outcome; do not retry a possibly completed publish.

## Research and audit technical watchpoints

- Source URLs and article content may both participate in the audit fingerprint. `isNonResearchNavigationUrl` drops same-site URLs whose path is not `/blog/{slug}`, so the homepage invitation is not a research source, and a prior essay at `/blog/{slug}` still is. The named predicate `isPromotionalSiteInvitationUrl` is the permanent form of that exclusion. Claims extraction skips the closing invitation sentence when `isWebsiteInvitationPassage` matches. Do not delete the invitation to improve source quality.
- Historical issue: a matching `article-grounded-v7` fingerprint was rejected because the fingerprint note's UTC association timestamp differed from the audit row's timestamp by 10h30m. Reported cause is timezone handling of a timestamp-without-timezone field across runtimes; **hypothesis/implementation finding to reverify in code**, not permission to patch production or waive freshness.
- Journal sites may reject automated fetches. A blocked fetch is not proof that the research is false. Record unavailable verification accurately and use permitted authoritative copies.
- Preserve original DOI and source URLs. A secondary institutional article explaining the same study is not an independent second experiment.

## EV-REG Production programme

EV-REG-1.0.0 Preview remains sealed at `ev-reg-1.0.0-preview-certified` → `d8f59ace…`. Production programme is **closed** under `docs/releases/EV-REG-1.0.0-PRODUCTION-CERTIFICATION.md` (scope: Production deployment, schema compatibility, versioned verifier activation). Live Production: SHA `8be3605f…`, deployment `dpl_7Kdm6gQxWDnFGpyRVpzmXhqzwpb7`, flag `VERSIONED_EDITORIAL_VERIFIER_ENABLED=true`, verifier `article-grounded-ev-reg-1`. Do **not** repeat P0–P5 rollout. Prepare/approve/schedule/publish remain separate human editorial gates; engineering certification does not authorise them.

## Production release and operational workflow (OR-4/OR-5)

- **Ignore-build.** A merge to `main` can be canceled by the ignored-build step and leave the public deployment where it is. PR #23 and PR #25 both did that. A green or canceled Vercel check on `main` is not a promote.
- **Controlled CLI pin.** The application moves when an authorised `vercel` promote from a clean checkout of the intended commit updates `sovereign-ai-executive` and the www / apex aliases. Report A’s pin `dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD` at `19ff97b7` is that kind of move. Record the deployment id after aliases, not the git branch name. Cron may run after a real promotion; ignore-build does not start that cron’s application code.
- First establish release commit and current production baseline. Keep the dirty development worktree untouched. Prepare a **fresh clean isolated worktree** at the intended commit; verify no `.env*`, `.next`, `.vercel`, credentials or unrelated files enter upload.
- Before production deployment, verify TypeScript, focused security/publishing tests, full tests and the **committed** build command in an isolated environment with disposable database and dummy external credentials. Measure build-time DB reads/writes and check for prerendered GET handlers with side effects. Never run a local production build with live secrets.
- Reconfirm project identity, production deployment, alias targets, release commit, cron window and rollback availability immediately before action.
- Staging, promotion and rollback are separate approval gates. A previous verified example of staging used `vercel deploy . --prod --skip-domain --project sovereign-ai-executive --yes` from a clean checkout. **Do not reuse commands without checking installed CLI, environment and current project.** `--skip-domain` may still reassign a team project alias.
- Confirm staged deployment Ready, expected commit and unchanged public aliases before seeking promotion approval. Promote once only after explicit human approval; never auto-retry. Verify public aliases and safe GET/health/auth checks afterward.
- Maintain a confirmed Ready rollback deployment. Rollback itself requires human approval; rollback cannot reverse database writes, sends or publications.
- Cron may execute automatically after promotion. Check the actual schedule and current local time, due articles and gate before cutover. Do not assume a previously recorded cron time remains the next run.
- Operational handover: confirm production health, safe 401 responses on protected routes, read-only publishing readiness counts, logs and next cron risk. Move focus to editorial quality rather than speculative development.

## Mandatory action boundaries

| Action | Default | Approval gate |
| --- | --- | --- |
| Read code, inspect metadata, evaluate sources | Allowed read-only | Confirm scope |
| Draft/rewrite article in response only | Allowed | Human accepts draft |
| Update production article or source rows | Forbidden by default | Separate explicit save approval |
| Generate or refresh production research audit | Forbidden by default | Separate explicit audit approval |
| Approve article | Forbidden by default | Human editorial approval after current passing audit |
| Schedule/publish/send/trigger cron | Forbidden by default | Explicit action-specific approval |
| Commit/push/merge/deploy/promote/rollback | Forbidden by default | Explicit action-specific approval |
| Change database schema, RLS, auth, env or gate | Forbidden by default | Separate engineering/security approval |

## Reporting contract

For each milestone provide: exact scope; verified environment and identity; evidence and test results; article ID/status/fingerprint where relevant; changes made or **no changes made**; unresolved risks; precise GO/NO-GO; one next bounded step. Clearly separate user-reported evidence from direct verification. Stop after reporting. Never imply publication eligibility from stored historical scores.

## Checkpoint — 2026-11-03 (historical; reverify before acting)

These deployment ids and article counts are **not** the December 2026 pin. Current identity is the Startup check, not this checkpoint.

- Project: `echoes-visions-nextjs-cta`; Vercel project `sovereign-ai-executive`.
- Reported live production commit `bdf9c1986325a57f770e2e42563c0476066991ab`, deployment `dpl_9HAjCfaVPwwDn7pNJFGu98B3iK4p`, public domains `www.echoesandvisions.com`, `echoesandvisions.com`, `sovereign-ai-executive.vercel.app`.
- Previously Ready rollback deployment `dpl_AjT98tYkcCVe5zi9YCooAhczEzw6` at `91307479b53b04807d3df52717658be79e4f431f`. These IDs are not permanent assumptions.
- Latest reported OR-5A: 101 `review-required`, 1 approved, 14 published, zero due by the then-next cron. Counts are snapshots, not live facts.
- Selected article `cmqnj9yne000178unzpikqyhr`, working headline **What AI Automation Changes in Content Creation**. Existing slug `ai-automation-is-reshaping-content-creation-here-is-what-actually-changes`.
- **OR-5B.5 complete:** revised Markdown and evidence verified in user-provided report, prepared for a **later separately authorised save**. Nothing saved, audited, approved anew, scheduled or published. Live article still previously reported approved with old content; stored consensus 53, source quality 63, recommendation `review-required`; not eligible.
- Accepted draft sources: Noy & Zhang (2023) https://doi.org/10.1126/science.adh2586 ; Doshi & Hauser (2024) https://doi.org/10.1126/sciadv.adn5290 ; Laban et al. (2024) https://doi.org/10.1145/3654777.3676419 ; MIT News https://news.mit.edu/2023/study-finds-chatgpt-boosts-worker-productivity-writing-0714 ; UXmatters https://www.uxmatters.com/mt/archives/2024/09/ai-powered-content-creation-how-artificial-intelligence-automates-and-streamlines-the-workflow.php ; Floodlight https://www.floodlightnewmarketing.co.uk/blog/future-of-content-creation .
- OR-5B.5 report proposed updating `title`, `excerpt`, `content`, `seoTitle`, `seoDescription`, `seoKeywords` and intentionally replacing stored `ResearchSource` rows, while preserving slug/category/image. **This is a plan, not authority to execute.** Exact final Markdown must be retrieved from the accepted OR-5B.5 artifact/user-provided text, never reconstructed from memory.
- **Next step:** request separate approval for a controlled production article/source save after verifying the current live record and the exact accepted draft. Then separately authorise audit preparation. Do not change the audit timestamp logic as part of editorial saving.

## Cloud publication operations (EV-OPS-08A / 08B / 08D)

Permanent operator contract for laptop-independent Prepare → Report. Re-verify the live Production pin before any Production decision. Draft PR #26 is Preview discussion only — **do not merge #26 or #24 to ship.** Production **NO-GO**.

### EV-OPS-08D HOLD posture

- Preview read-back **PASS** on `emmzoeeaznhpwevqprkn`: `AiJob.claimedBy` / `claimedAt` / `AiJob_claimedBy_idx` present; private `video-masters` present. Do **not** recreate `video-masters`. Do **not** repeat the AiJob additive migration.
- Protected Vercel Preview of the verified candidate was **not deployed** in 08D: deploy credentials and a protected access path were absent. Stop that gate rather than deploying unprotected or to Production.
- Do **not** use `vercel deploy --temporary`.
- GitHub Vercel **Ignore-build is not a deploy** and is not a promote.
- Flags remain default **OFF**. YouTube Long / Shorts remain **UNKNOWN** until live provider evidence.

### Editorial and theological approval

- Prepare for Review, Director L2 (biblical paraphrase / pastoral), editorial approve, schedule, and publish are **distinct** gates. L2 is not schedule eligibility by itself.
- Authorised revision of published content requires Director binding of current + approved revision fingerprints. Never redistribute on revise.
- Do not silently rewrite Ordinary Work, Living Beyond, or Price of Purpose frozen packages.

### Closing website invitation

- Operator checklist always. Application gate: `websiteInvitationGateReason` when `WEBSITE_INVITATION_ENFORCEMENT=1` (default **off**).
- Entry points when armed: prepare, approve, schedule, publish, authorised revise. Rejection must not persist.
- Canonical target: `https://www.echoesandvisions.com/`. Chrome CTAs are not the invitation. Homepage invitation is not a research source (`isPromotionalSiteInvitationUrl`).

### Media, staging, and laptop independence

- Stage accepted media to cloud object keys (`youtube-masters/{articleId}/…`). Verify SHA-256 before dispatch.
- Never treat Windows absolute paths, UNC shares, or a powered-off laptop as the execution host for due-window uploads.
- Synthetic / Preview staging uses `MediaStagingStore` (in-memory in tests). Production bucket wiring is a separate ops approval.

### Schedule and bound package

- Convert Adelaide wall time explicitly to UTC. Bind content + package fingerprints before schedule.
- Optional persistence: `BOUND_SCHEDULE_PERSISTENCE=1` / `persistBoundSchedule` writes an append-only bound-schedule note in the **same** schedule transaction.
- Reschedule replaces intent; cancel clears schedule. Neither force-uploads completed destinations.

### Eight destinations (closed set per article)

1. Website 2. X 3. Newsletter 4. LinkedIn 5. Threads 6. Facebook 7. YouTube long 8. YouTube Shorts

- `publishDueArticles` covers website + X + newsletter + LinkedIn + Threads + Facebook. It does **not** upload YouTube.
- YouTube Long and Shorts are independent AiJobs (`youtube-upload-long` / `youtube-upload-shorts`) with shared authorisation + package identity on **both** `claimNextYoutubeUploadJob` and `tryClaimSpecificYoutubeJob`.
- Successful claim → `status=running` with `claimedBy` / `claimedAt`. Foreign ownership takeover is refused. Concurrent race → one winner.
- Prefer private + `publishAt` behind `YOUTUBE_PREFER_PRIVATE_PUBLISH_AT=1` (default off) so Actions prepare/dispatch/reconcile rather than being the sole Adelaide wall-clock trigger.

### Report A / Report B

- **Report A** (scheduled and bound): schedule UTC, Adelaide wall, eight destinations, fingerprints, pin + deployment id, staging verify. PASS or HOLD.
- **Report B** (publication and delivery): website 200, canonical URL, closing invitation, valid `publishedAt`, expected bound content + package fingerprints, destination receipts. Eight SUCCESS alone is never PASS. Missing expected FP = missing evidence. PARTIAL is legal. Monitor checkout SHA ≠ application pin.

### Exceptions, duplicates, recovery

- Outcome vocabulary: SUCCESS, UNKNOWN, ambiguous, blocked, missing_provider_receipt, skipped_already_published, failed.
- **Never blind-retry** UNKNOWN or ambiguous to discover state. Reconcile first (`reconcileInterruptedYoutubeUpload`, `shouldBlockRetry`).
- Interrupted upload with provider video id → complete from receipt. Submit without id → mark ambiguous.
- Duplicate scheduler / existing external id → block retry. `invalid_grant` → FAIL closed; do not refresh tokens from this guide.
- Stale package fingerprint → refuse claim. Corrupt/missing staged media → refuse dispatch.
- Partial destination success remains PARTIAL. Preserve published content.

### Credential readiness (boolean only)

- `assessYoutubeCredentialReadiness` / `youtubeCredentialsReadyForEnqueue` — presence and grant-state flags only. No secret values in reports. No live OAuth from agents without separate authority.

### Flags (Preview arming only; Production default off)

| Flag | Default | Effect when `1` |
| --- | --- | --- |
| `WEBSITE_INVITATION_ENFORCEMENT` | off | Gate prepare/approve/schedule/publish/revise |
| `BOUND_SCHEDULE_PERSISTENCE` | off | Persist bound-schedule note in schedule txn |
| `YOUTUBE_PREFER_PRIVATE_PUBLISH_AT` | off | Force private + publishAt on upload drafts |
| `PREVIEW_VIDEO_MASTERS_STAGING` | off | Arm Preview `video-masters` live staging |

### Preview readiness (discussion)

Authorised Preview deploy is an isolated, access-protected Vercel Preview (`npx vercel deploy --yes`, never `--prod`). Require deploy credentials and a protected access path (`vercel curl` / SSO). If either is absent, stop that gate. Do not use `--temporary`. Ignore-build cancel ≠ deploy and ≠ promote. Missing CI ≠ PASS. Confirm deployed SHA and Preview identity `emmzoeeaznhpwevqprkn` after any future authorised deploy. YouTube Long/Shorts remain UNKNOWN until live provider evidence exists. Six SUCCESS destinations stay as evidenced.

Store packet: `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/docs/ev-ops-08b/`.  
08D acceptance: `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/docs/ev-ops-08d/ev-ops-08d-acceptance.md`.

### Preview media plane (Director Infrastructure Update)

Authoritative Preview facts (do not re-probe as unknown):

- Preview Supabase `globalFileSizeLimit` raised to **256 MB** — 50 MB restriction resolved for Long (~122 MB).
- Prefer **private Supabase `video-masters`** as the primary media pathway. **Defer R2** provisioning (AUD $0; no create).
- 08C-R1 applied the Preview-only AiJob additive migration and created private `video-masters`. 08D read-back confirmed both. Do **not** recreate the bucket. Do **not** repeat the migration.
- Independently approved SHA-256 remains mandatory before provider dispatch (staged self-hash is not approval).
- Capacity / MIME / cloud-relative key gates run **before** staging. 08C-R1 live interrupted TUS recovery is complete evidence; do not repeat that transfer unless a later authorised programme requires a fresh run.
- Preview-only scripts may run only with `EV_PREVIEW_*` credentials (never bare `DATABASE_URL`, never Production) and only under explicit Director authorisation.
- Feature flag `PREVIEW_VIDEO_MASTERS_STAGING` defaults **OFF**. Bind secrets only via Apps > App Secrets — never paste into chat.

Activation checklist: `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/docs/ev-ops-08c-activation/activation-checklist.md`.  
Controlled Preview package: `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/docs/ev-ops-08c/ev-ops-08c-controlled-preview-acceptance.md`.

## Maintenance

Keep this skill in version control with the application. After each approved milestone, update only the checkpoint and any genuinely reusable process learning, then review the diff and commit **only with explicit approval**. Avoid embedding secrets, private customer data or transient log dumps. If repository agent-discovery conventions differ, add a short pointer from existing `AGENTS.md` or agent instructions rather than duplicating the entire skill. Do not claim every external agent automatically discovers this file; configure each agent's skill path explicitly.
