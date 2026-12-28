# EV-R11 — Cloudflare R2 and Autonomous YouTube Publication

| Field | Value |
| --- | --- |
| Authority | Director — David George |
| Programme | Echoes & Visions |
| Decision | GO for controlled Preview readiness |
| Production activation | **HOLD / NO-GO** |
| PR | [#38](https://github.com/Dphoshoba/sovereign-ai-system/pull/38) |
| Base | EV-OPS-08K `9abff466` plus the EV-OPS-09 R7 executor candidate from `codex-ev-ops-09-r3-review` (`ae40ff5d`) |

This is the canonical EV-R11 programme document. No earlier EV-R11 document existed in the repository, its branches, GitHub issues or the Project store, so this document was created and the earlier EV-OPS-08 and EV-OPS-09 decisions are carried forward below unchanged.

## 1. Historical evidence and acceptance decisions

| Source | Recorded decision |
| --- | --- |
| EV-OPS-05 | Director accepted Price of Purpose Long cinematic-v5 and Shorts cinematic-v3 by SHA-256. |
| EV-OPS-07R | Re-hash confirmed Long 122,479,306 bytes and Shorts 5,788,664 bytes. |
| EV-OPS-08A to 08C-V2 | Private staging contract, independently approved SHA-256, atomic AiJob claims. R2 accepted in principle. |
| EV-OPS-08C-R1 | Preview AiJob claim columns and private Supabase `video-masters` verified. |
| EV-OPS-08F to 08J | Laptop-independent plan, mocked R2, unarmed executor workflow. R2 deferred while `video-masters` sufficed. |
| EV-OPS-08K | Fail-closed YouTube authentication verification. |
| EV-OPS-09 R3 to R7 | Signed-review dispatch, permanent reservations, private-then-public scheduling, read-only inspection. |
| EV-OPS-OAUTH-02C | Destination channel The Automation Architect (`UCmbd1bGgHpnV7RNXd6qG5hg`). |

Those records remain in place. EV-R11 adds R2 as a further provider and keeps every earlier provider.

## 2. Director-supplied R2 verification evidence

| Item | Evidence |
| --- | --- |
| Bucket | `ev-youtube-masters-prod` |
| Region | Oceania (OC) |
| Endpoint | `https://0d9bf0488e8094702dd0d4d49466eada.r2.cloudflarestorage.com` |
| Object | `youtube-masters/r11-test/long.mp4` |
| Storage class | STANDARD |
| Public Development URL | Disabled |
| Custom public domains | None |
| Authenticated bucket listing | PASS |
| Authenticated media retrieval | PASS |
| Expected size | 127926272 bytes |
| Retrieved size | 127926272 bytes |
| Size discrepancy | Zero |
| Content type | video/mp4 |
| Retrieved SHA-256 | `f53d55831da449d56002bbf0bcd958b8581e36bf2276143421bf60aa7bf3348a` |
| Temporary verification file cleanup | PASS |
| Unsigned S3 request | HTTP 400 with an Authorization error. **Rejection observed.** This is not a definitive anonymous-access certification. |

## 3. Milestone reconciliation

| Milestone | Earlier coverage | EV-R11 work |
| --- | --- | --- |
| M01 Evidence | EV-OPS-08 and 09 records | Consolidated here and in `lib/youtube/ev-r11/evidence.ts` |
| M02 Integrity | `approved-media-fingerprint.ts`, signed SHA-256 | Shared Long and Shorts contract with exact byte size, content type and object identity |
| M03 Credentials | Preview credential checks | Separate bucket-scoped staging and executor tokens |
| M04 Storage | Mock R2, Supabase `video-masters` | Live-capable private R2 adapter |
| M05 Executor | EV-OPS-09 dispatch, unarmed workflow | GitHub Actions executor with R2 retrieval, retries and audit |
| M06 Isolation | `publishDueArticles` omits YouTube | Generic job runner excludes YouTube uploads; environment bindings |
| M07 Verification | EV-OPS-09 rehearsal | Full non-publishing scenario set |
| M08 Readiness | Editorial CI | EV-R11 CI, build and rollback plan |
| M09 Report | — | Consolidated Director report in the Project store |

## 3a. Director acceptance confirmations (M10)

These statements are Director confirmations. They are recorded separately from independently re-observed evidence.

| Confirmation | Record |
| --- | --- |
| Credential rotation | Director confirmed that the previously exposed Cloudflare R2 credentials were rotated. No previous or replacement credential is reproduced here. |
| Local source path | `C:\Users\David\Downloads\EV-R11\EV-R11\youtube-masters\r11-test\long.mp4` |
| Remote object | `youtube-masters/r11-test/long.mp4` in `ev-youtube-masters-prod` |
| Local size | 127926272 bytes |
| Remote size | 127926272 bytes |
| Local and remote SHA-256 | `f53d55831da449d56002bbf0bcd958b8581e36bf2276143421bf60aa7bf3348a` |
| Authenticated retrieval | PASS |
| Byte-size comparison | PASS |
| SHA-256 comparison | PASS |
| Temporary verification file cleanup | PASS |

## 3b. Test-fixture classification (M15)

The Director confirmed that `youtube-masters/r11-test/long.mp4` is a test-only infrastructure verification fixture. It demonstrated private R2 storage, large-object support, authenticated retrieval and media integrity. It is not a publication master and is not retrospectively approved.

| Item | Record |
| --- | --- |
| Classification | `TEST_ONLY` |
| Publication eligibility | `PROHIBITED` |
| Size | 127926272 bytes |
| Verified SHA-256 | `f53d55831da449d56002bbf0bcd958b8581e36bf2276143421bf60aa7bf3348a` |
| Local and remote byte equivalence | PASS |
| Infrastructure integrity verification | PASS |
| Approved publication fingerprint | Not applicable |

The provenance blocker is closed by this classification. The integrity contract is unchanged. Every genuine publication master still needs an independently approved SHA-256, exact byte length, object identity and Director signatures. `validateApprovedBaseline` refuses this object key and this digest.

## 4. Approved media integrity (M02)

The only independently approved masters on record are the Price of Purpose masters:

| Kind | SHA-256 | Bytes |
| --- | --- | --- |
| Long cinematic-v5 | `834dcc8868afd9b58e6072967819fb65b8bddaf12d3adc070e79a48328c6eb68` | 122,479,306 |
| Shorts cinematic-v3 | `dc981de6c62735525df7ee5e180cbba4521892c4ecf688bdf311dfd3b93c31a1` | 5,788,664 |

The stored Shorts master was re-hashed and matches. The Long master bytes are not present in the Project store. The R11 object is classified `TEST_ONLY` in section 3b. Its digest is an infrastructure observation, not an approved publication fingerprint.

`lib/youtube/ev-r11/integrity.ts` applies one contract to Long and Shorts. A baseline must name the kind, article, canonical object key (`youtube-masters/<articleId>/long.mp4` or `shorts.mp4`), SHA-256, exact byte length, `video/mp4` and the approval record it came from. Missing or mismatched baselines fail closed.

Each package carries two Director signatures made with the pinned EV-OPS-09 Ed25519 key:

1. The existing EV-OPS-09 envelope (`EV-OPS-09/private-then-public/v1`).
2. An EV-R11 media attestation over `EV-R11/media-attestation/v1\n` followed by the JSON array `[jobId, environment, bucket, kind, articleId, objectKey, approvedSha256, byteLength, contentType, baselineSource]`.

## 5. Credential security (M03)

The Director confirmed on 29 December 2026 that the previously exposed Cloudflare R2 credentials were rotated. This is a Director confirmation. The credentials themselves were not read, printed or rotated by this programme. Production still needs the dedicated bucket-scoped tokens described below.

| Role | Token | Permission | Scope | Stored in |
| --- | --- | --- | --- | --- |
| Executor | R2 Account API Token | Object Read only | One bucket | GitHub environment `ev-r11-youtube-production` |
| Staging | R2 Account API Token | Object Read & Write | One bucket | Separate staging worker secret store |

Executor environment values:

- Secrets: `EV_R11_R2_READ_ACCESS_KEY_ID`, `EV_R11_R2_READ_SECRET_ACCESS_KEY`, `EV_R11_DATABASE_URL`, `YOUTUBE_OAUTH_CLIENT_JSON`, `YOUTUBE_TOKEN_JSON`
- Variables: `EV_R11_R2_READ_EXPIRES_AT` (ISO-8601 token expiry), `EV_R11_EXECUTOR_ENABLED`

Staging worker values: `EV_R11_R2_STAGING_ACCESS_KEY_ID`, `EV_R11_R2_STAGING_SECRET_ACCESS_KEY`, `EV_R11_R2_STAGING_EXPIRES_AT`.

The executor refuses to start if staging credentials are present in its environment. Tokens are checked for role, bucket scope and expiry before every request. R2's Object Read & Write permission also allows deletion at the provider level; the adapter exposes no delete operation. An R2 bucket lock rule on `youtube-masters/` is recommended to enforce retention at the provider.

No credentials were created, read or rotated by EV-R11.

## 6. Storage abstraction (M04)

`lib/youtube/ev-r11/r2-storage.ts` signs requests with SigV4 and sends them directly to the private R2 endpoint.

- The adapter refuses to run inside Vercel. Bytes move between R2 and a worker only.
- Staging writes are create-only (`If-None-Match: *`). An identical existing object is reused after verification; a conflicting one is refused.
- A staging worker can issue a create-only upload grant valid for at most 15 minutes, so a producer uploads straight to R2.
- Retrieval checks status, content encoding, content type, exact length, storage class, and the `sha256` and `object-key` metadata. It streams into a private temporary file while hashing, re-hashes the file, checks the MP4 signature and always deletes the file.
- Network errors, 408, 429, 5xx and truncated bodies are retried up to three times with backoff. Authentication, missing-object and integrity failures are not retried.
- `storage-providers.ts` selects memory, mock R2, Supabase `video-masters` or Cloudflare R2 without changing the existing providers.

Objects uploaded outside this adapter, including the `r11-test` object, lack the required metadata and are refused.

## 7. Autonomous executor (M05)

`lib/youtube/ev-r11/executor.ts` composes the EV-OPS-09 queue, reservation and provider.

1. An operator stages the master with `ops/ev-r11/stage-media.ts`.
2. The Director signs the envelope and media attestation.
3. `ops/ev-r11/queue-package.ts <env> enqueue <record.json>` stores the review row and the queued job in one transaction.
4. The GitHub Actions executor takes a PostgreSQL advisory lock, observes earlier uploads, and claims due jobs atomically.
5. It verifies both signatures, retrieves and verifies the media, confirms the channel, reserves the publication permanently and uploads once as private with the exact approved `publishAt`.

| Requirement | Implementation |
| --- | --- |
| Atomic claiming | Conditional `queued` to `running` update plus advisory lock |
| Duplicate prevention | Permanent reservation rows and existing video ID checks |
| Idempotency | Completed jobs are never selected again; requeued jobs hit the reservation |
| Bounded retries | Three attempts for storage and identity calls; the upload is never retried |
| Audit | `ev-r11/audit/v1` events in `OperationalEvent` and the job log, allowlisted fields only |
| Exact publishAt | Sent unchanged and compared with the provider receipt |
| No early publication | Private upload with `publishAt`; upload only between 24 hours and 15 minutes before it |

Review records live in `AiJob` rows of type `ev-r11-review`. Revocation uses `ops/ev-r11/queue-package.ts <env> revoke <jobId>`. Row-level security prevents the executor role from writing review rows or deleting anything.

### Scheduler latency and recovery

- The planned schedule is every 15 minutes. GitHub Actions can delay scheduled runs during high load and can drop them. Queued packages open for upload six hours before `publishAt`, which absorbs ordinary delays.
- If no run succeeds before the 15-minute cutoff, the job stays queued and is reported as `schedule_window_closed`. Nothing is published late. A new signed package is required.
- A crashed run leaves its job `running`. After 30 minutes the next run marks it `abandoned_claim` and holds the executor for review.
- An uncertain upload response becomes `reconcile_required` and holds later runs. Reservations are never cleared automatically.
- Failures before reservation mark the job `failed`. They are not requeued automatically.
- A failed run fails the GitHub Actions job, which notifies through GitHub.

## 8. Publication isolation (M06)

Website, newsletter and social publication run in the Vercel cron `publish-scheduled`, which does not reference the YouTube executor. The executor runs in a separate GitHub Actions job, so its failures cannot block those destinations. The generic `/api/ai/jobs/run` worker now skips YouTube upload jobs.

Preview and Production use separate buckets, databases and GitHub environments. Signed media attestations name their environment and bucket. The database URL must use the dedicated `ev_r11_executor` role on the bound project and port 5432.

## 9. Verification (M07)

```bash
npm ci --ignore-scripts
npm ci --prefix tests/ev09/pg --ignore-scripts
npx vitest run tests/ev-r11
bash tests/ev-r11/run-rehearsal.sh
```

The rehearsal uses disposable PostgreSQL, a signature-checking R2 fixture and a simulated YouTube API.

## 10. Monitoring, recovery and maintenance

Operators can maintain the executor without a Director decision for ordinary failures.

| Signal | Where | Operator action |
| --- | --- | --- |
| Failed GitHub Actions job | `EV-R11 YouTube executor` workflow | Read the job log. Audit events are JSON lines with allowlisted fields only. |
| `ev-r11.audit` rows | `OperationalEvent` | Inspect `event`, `code`, `jobId` and `publishAt`. |
| `reconcile_required` or `abandoned_claim` | `AiJob` | Compare the job with YouTube Studio. Do not clear reservation rows. |
| `schedule_window_closed` | Audit and job result | The job stays queued. A new signed package is required. |
| Credential or expiry failure | Audit `credential_rejected` or `credential_expired` | Replace the affected token through the approved secret store. Do not paste values into chat or logs. |

Recovery:

1. Disable the workflow or set `EV_R11_EXECUTOR_ENABLED=0`.
2. Revoke any pending approval.
3. Leave reservations in place.
4. Re-enable only after the hold cause is understood.

Maintenance that does not need the Director: reading audit rows, disabling the workflow, rotating an already authorised token into the existing secret names, and re-running the offline rehearsal. Maintenance that still needs the Director: signing a publication package, creating production credentials, migrating the production database, merging, and activating production.

## 11. Activation, deployment and rollback

Activation requires a separate explicit Director decision.

1. Merge the EV-OPS-08 lineage and EV-R11 into `main` through reviewed pull requests, reconciling the later `main` commits.
2. Apply the additive `AiJob` claim columns from `lib/youtube/cloud-staging/aijob-claim-migration-sql.ts` to the target database and create the role and policies in `R11_DATABASE_ROLE_SQL` (`lib/youtube/ev-r11/database-guard.ts`). Confirm first that enabling row-level security does not affect other non-owner roles.
3. Create the two bucket-scoped R2 Account API Tokens and the GitHub environment restricted to `main`.
4. In a reviewed commit, set `R11_LIVE_ACTIVATION.production` to `true` in `lib/youtube/ev-r11/host.ts`, replace `if: ${{ false }}` in `.github/workflows/ev-r11-youtube-executor.yml` with `if: ${{ github.ref == 'refs/heads/main' && github.run_attempt == 1 }}`, add `schedule: - cron: "*/15 * * * *"`, and regenerate the release manifest.
5. Set `EV_R11_EXECUTOR_ENABLED=1` in the GitHub environment.
6. Deploy the application through the Director CLI controlled release so the generic job runner change is live.

Rollback:

1. Set `EV_R11_EXECUTOR_ENABLED=0` or disable the workflow with `gh workflow disable ev-r11-youtube-executor.yml`.
2. Revoke pending approvals with `queue-package.ts <env> revoke <jobId>`.
3. Revert the activation commit.
4. Inspect any `running` or `reconcile_required` jobs against YouTube Studio before taking further action. Keep reservation rows.
5. Videos already scheduled on YouTube remain scheduled until changed in YouTube Studio.
6. Revoke the R2 tokens and disable the database role if compromise is suspected.

## 12. Cost

No paid service was activated. On the public repository, GitHub Actions standard runners are free. One retained Long master of 127926272 bytes is about 0.119 GiB and fits the R2 Standard free tier of 10 GB-month. From 1 January 2027 the published R2 storage rate for new pay-as-you-go use is USD 0.0185 per GB-month if the free tier is already exhausted. YouTube uploads remain inside the documented daily quota for ordinary volume. Account-specific remaining allowance is unobserved.

## 14. Connected Preview readiness (M16)

Controlled Preview readiness is authorised. Production remains NO-GO. A connected Preview rehearsal may use only Preview credentials and must not upload or publish to YouTube.

Observed on 29 December 2026, then re-checked by name on the same day at 5:52 am ACDT:

| Check | Result |
| --- | --- |
| Preview database identity | `EV_PREVIEW_DATABASE_URL` resolves to project `emmzoeeaznhpwevqprkn` on port 5432. The Production project ref is absent. |
| Executor database binding | The available Preview URL uses the owner role. The executor parser rejects it with `database_binding_rejected`. |
| Claim columns | `claimedBy`, `claimedAt` and `AiJob_claimedBy_idx` are present on Preview. This was a read-only catalog check. |
| Executor role | Re-checked read-only at 5:52 am ACDT. `ev_r11_executor` remains absent. No EV-R11 policies or grants exist. The role was not created. |
| Row-level security | Enabled on `AiJob`, `YouTubePost` and `OperationalEvent`. Force RLS is off. The tables are owned by `postgres`. |
| Preview R2 credentials | Names `EV_R11_R2_READ_ACCESS_KEY_ID`, `EV_R11_R2_READ_SECRET_ACCESS_KEY` and the staging pair are absent from this environment and from the bound app-secret names. |
| Preview YouTube OAuth credentials | Names `YOUTUBE_OAUTH_CLIENT_JSON` and `YOUTUBE_TOKEN_JSON` are absent from this environment and from the bound app-secret names. |
| Bound app-secret names | `EV_PREVIEW_DATABASE_URL`, `EV_PREVIEW_SUPABASE_URL` and `EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY` only. |
| GitHub environments `ev-r11-youtube-preview` and `ev-r11-youtube-production` | Not found. Lookup returned HTTP 404. |
| Other GitHub environment | `ev-ops-youtube-preview` exists. It is not an EV-R11 environment and was not used. |
| GitHub Actions secret names | Repository and environment secret-name listing returned HTTP 403. Values were not requested. |
| Vercel environment names | Not listable here. No Vercel token is present. |
| Live YouTube upload | Not attempted. |
| Production credentials in Preview | Not used. |
| Production bucket `ev-youtube-masters-prod` | Not read. |

Connected retrieval of the test fixture, live R2 authentication, and read-only YouTube channel verification could not run. No token, bucket, role, GitHub environment or paid resource was created. Offline rehearsal remains the evidence for claiming, concurrency, duplicate prevention, scheduling, recovery and temporary-file cleanup.

A connected Preview retrieval still needs a separately authorised private Preview bucket `ev-preview-youtube-masters`, a Preview-only read token, and a Preview copy of a test fixture. The classified `r11-test` object resides in the Production bucket and remains `TEST_ONLY`.

## 15. Integration sequence (M17)

Do not merge without separate authorisation.

1. PR #26, `cursor/ev-ops-08a-foundation-aeb7` into `main`. Head `94d0b599`. Draft, mergeable, editorial and gates checks successful.
2. PR #29, `cursor/ev-ops-08e-r5-config-ad0f` into the 08A branch. Head `d8c61845`. Draft. Editorial check on that head still failed. Re-check before any merge.
3. PR #30, `cursor/ev-ops-08k-auth-fail-closed-f259` into the 08E branch. Head `9abff466`. Draft, mergeable, editorial check successful.
4. PR #38, `cursor/ev-r11-r2-youtube-19ea` into the 08K branch. This merge is clean.
5. Reconcile `main` at `1fdf95b2`. The previously verified head `a9e4118d` is 46 commits ahead and 80 commits behind `main`. Later documentation on this branch does not change the only merge conflict found: `.github/workflows/ev-ops-youtube-auth-verify.yml`, an add/add conflict between the disabled default-branch copy and the 08K verification workflow.

Claim-column SQL is additive and compatible with the Preview schema already observed. Production schema was not inspected.

## 16. Production provisioning package (M18)

No credential is created here. Manual actions, when separately authorised:

1. Create GitHub environment `ev-r11-youtube-production`, restricted to `main`, and Preview environment `ev-r11-youtube-preview` if a connected Preview rehearsal is authorised.
2. Create an R2 Account API Token with Object Read only, scoped to `ev-youtube-masters-prod`. Store the access key ID and secret as `EV_R11_R2_READ_ACCESS_KEY_ID` and `EV_R11_R2_READ_SECRET_ACCESS_KEY`. Store expiry as variable `EV_R11_R2_READ_EXPIRES_AT`.
3. Create a separate R2 Account API Token with Object Read & Write, scoped to the same bucket. Store it only in the staging worker as `EV_R11_R2_STAGING_ACCESS_KEY_ID`, `EV_R11_R2_STAGING_SECRET_ACCESS_KEY` and `EV_R11_R2_STAGING_EXPIRES_AT`. Never place staging credentials in the executor environment.
4. Store `EV_R11_DATABASE_URL`, `YOUTUBE_OAUTH_CLIENT_JSON` and `YOUTUBE_TOKEN_JSON` in the executor environment. The database URL must use `ev_r11_executor` on the bound project and port 5432.
5. After a separate migration authorisation, apply the additive claim-column SQL if the target database lacks those columns, then apply `R11_DATABASE_ROLE_SQL`. Confirm first that existing non-owner roles still work with row-level security.
6. Leave `R11_LIVE_ACTIVATION` false and the executor workflow disabled until a separate activation decision.

Expected cost remains within existing free tiers for ordinary volume. No paid resource is authorised. Monitoring, recovery and rollback remain sections 10 and 11.

## 13. Post-activation checklist

1. Confirm the workflow ran on `main` and that `EV_R11_EXECUTOR_ENABLED=1`.
2. Confirm the executor role can read jobs and cannot write review rows.
3. Confirm one signed Preview package retrieves, verifies and schedules without a laptop.
4. Confirm website, newsletter and social publication still succeed when a YouTube job fails.
5. Confirm audit rows contain no credential values.
6. Confirm temporary media directories are absent after the run.
