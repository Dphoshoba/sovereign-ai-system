# EV-R11 — Cloudflare R2 and Autonomous YouTube Publication

| Field | Value |
| --- | --- |
| Authority | Director — David George |
| Programme | Echoes & Visions |
| Decision | Preview GO for the verified scope accepted on 30 December 2026. Final integration candidate prepared. Production remains HOLD. |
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
| M20 Preview provisioning | M16 name-only re-check | Preview role created; remaining consent listed in section 17 |
| M21 Fixture classification | M15 `TEST_ONLY` object | Dedicated Preview fixture fingerprint recorded before staging |
| M22 Integration blockers | M17 sequence | PR #29 successor restores the disabled verification workflow |
| M23 Connected certification | Offline rehearsal | Connected credential checks passed. See section 22. |
| M24 Production preparation | M18 package | Prepared and not executed |
| M25 Director report | M09 store reports | Consolidated acceptance report; Production remains NO-GO |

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

## 3c. Dedicated Preview fixture (M21)

A separate Preview fixture was generated locally for connected rehearsal. Its SHA-256 was recorded before any staging attempt. The Production bucket was not used and was not read.

| Item | Record |
| --- | --- |
| Object key | `youtube-masters/r11-preview-fixture/long.mp4` |
| Classification | `PREVIEW_TEST_ONLY` |
| Publication eligibility | `PROHIBITED` |
| Size | 225894587 bytes |
| Independently recorded SHA-256 | `6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71` |
| MP4 signature | PASS |
| Fingerprint recorded before staging | Yes |
| Staging | Staged. See section 23 and `docs/ev-r11/m37-m38-director-acceptance.md`. |
| Approved publication fingerprint | Not applicable |
| Production bucket | Not used |

This digest demonstrates local byte identity only. It is not publication approval. `validateApprovedBaseline` refuses this object key and this digest, including when the digest is copied onto a genuine master key. Genuine masters still require an independent approved fingerprint. The `TEST_ONLY` classification of `youtube-masters/r11-test/long.mp4` is unchanged.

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

Staging worker values: secrets `EV_R11_R2_STAGING_ACCESS_KEY_ID` and `EV_R11_R2_STAGING_SECRET_ACCESS_KEY`, and variable `EV_R11_R2_STAGING_EXPIRES_AT` (`YYYY-MM-DDTHH:MM:SSZ`). For Preview these live only in GitHub environment `ev-r11-youtube-staging` (section 22).

`EV_R11_DATABASE_URL` has the form `postgresql://ev_r11_executor.<project ref>:<percent-encoded password>@<session pooler host>:5432/postgres`, with no query parameters or fragment. Every connection uses the pinned Supabase CA with certificate verification. `resolveExecutorDatabase` in `lib/youtube/ev-r11/credentials.ts` is the single contract. For Preview only, it drops one trailing `?sslmode=require`, `verify-ca` or `verify-full` and requires host `aws-0-ap-southeast-2.pooler.supabase.com`. Production accepts no query parameters.

The executor refuses to start if staging credentials are present in its environment. Tokens are checked for role, bucket scope and expiry before every request. R2's Object Read & Write permission also allows deletion at the provider level; the adapter exposes no delete operation. The separate Preview staging cleanup in section 22 can delete only 1-byte write-probe objects. An R2 bucket lock rule on `youtube-masters/` is recommended to enforce retention at the provider.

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

Preview and Production use separate buckets, databases and GitHub environments. Signed media attestations name their environment and bucket. The database URL must use the dedicated `ev_r11_executor` role on the bound project and port 5432, in the form given in section 5.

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

## 14. Connected Preview readiness (M16 and M20)

Controlled Preview provisioning is authorised. Production remains NO-GO. A connected Preview rehearsal may use only Preview credentials and must not upload or publish to YouTube.

Observed on 29 December 2026. The latest re-check was at 6:05 am ACDT:

| Check | Result |
| --- | --- |
| Preview database identity | `EV_PREVIEW_DATABASE_URL` resolves to project `emmzoeeaznhpwevqprkn` on port 5432. The Production project ref is absent. Production project `kqptdgbttfuqkzxzbazw` was not contacted. |
| Executor database binding | The available Preview URL uses the owner role. The executor parser rejects it with `database_binding_rejected`. |
| Claim columns | `claimedBy`, `claimedAt` and `AiJob_claimedBy_idx` are present on Preview. No claim migration was applied. |
| Executor role | `ev_r11_executor` is present on Preview only. Login is enabled. The role is not a superuser and cannot bypass row-level security, create roles or create databases. `NOINHERIT` is set. No password is set. |
| Executor grants | `AiJob` SELECT/INSERT/UPDATE; `YouTubePost` SELECT/UPDATE; `OperationalEvent` INSERT. DELETE is absent. |
| Executor policies | Six policies exist for `ev_r11_executor` only. |
| Row-level security | Enabled on `AiJob`, `YouTubePost` and `OperationalEvent`. Force RLS is off. The tables are owned by `postgres`. |
| Preview R2 credentials | Names `EV_R11_R2_READ_ACCESS_KEY_ID`, `EV_R11_R2_READ_SECRET_ACCESS_KEY` and the staging pair are absent. No Cloudflare API token is present. |
| Preview YouTube OAuth credentials | Names `YOUTUBE_OAUTH_CLIENT_JSON` and `YOUTUBE_TOKEN_JSON` are absent. |
| Bound app-secret names | `EV_PREVIEW_DATABASE_URL`, `EV_PREVIEW_SUPABASE_URL` and `EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY` only. |
| GitHub environment `ev-r11-youtube-preview` | Lookup returned HTTP 404. Create returned HTTP 403. |
| GitHub environment `ev-r11-youtube-production` | Not found. It was not created. |
| Other GitHub environment | `ev-ops-youtube-preview` exists. It is not an EV-R11 environment and was not used. |
| GitHub Actions secret names | Repository secret-name listing returned HTTP 403. Values were not requested. |
| Preview bucket `ev-preview-youtube-masters` | Unsigned request returned HTTP 400. That is a rejection observation, not proof that the bucket exists. |
| Dedicated Preview fixture | Generated locally. SHA-256 recorded before staging. Not staged. |
| Live YouTube upload | Not attempted. |
| Production credentials in Preview | Not used. |
| Production bucket `ev-youtube-masters-prod` | Not read. |

Connected retrieval, live R2 authentication, and read-only YouTube channel verification could not run. Offline rehearsal remains the simulated evidence for claiming, concurrency, duplicate prevention, scheduling, recovery and temporary-file cleanup. The classified `r11-test` object remains `TEST_ONLY`. The dedicated Preview fixture remains `PREVIEW_TEST_ONLY`.

## 15. Integration sequence (M17)

Do not merge without separate authorisation.

1. PR #26, `cursor/ev-ops-08a-foundation-aeb7` into `main`. Head `94d0b599`. Draft, mergeable, editorial and gates checks successful.
2. PR #29, `cursor/ev-ops-08e-r5-config-ad0f` into the 08A branch. Head `d8c61845`. Draft. Editorial check on that head failed because the enablement commit removed the disabled-workflow markers required by the editorial tests. Do not merge PR #29. The successor branch `cursor/ev-r11-pr29-disabled-verify-19ea` restores the sealed disabled workflow from `57d247e1` without changing the tests.
3. PR #30, `cursor/ev-ops-08k-auth-fail-closed-f259` into the 08E branch. Head `9abff466`. Draft, mergeable, editorial check successful. This head already contains the fail-closed disabled verification workflow.
4. PR #38, `cursor/ev-r11-r2-youtube-19ea` into the 08K branch. This merge is clean.
5. Reconcile `main` at `1fdf95b2`. Head `fecfa5ed` is 48 commits ahead and 80 commits behind `main`. Later documentation commits change the live count and do not change the only merge conflict: `.github/workflows/ev-ops-youtube-auth-verify.yml`, an add/add conflict between the disabled default-branch copy and the 08K verification workflow. A local merge rehearsal kept the 08K disabled fail-closed workflow and then aborted. Nothing was merged.

Claim-column SQL is additive and compatible with the Preview schema already observed. Production schema was not inspected.

## 16. Production provisioning package (M18)

No credential is created here. Manual actions, when separately authorised:

1. Create GitHub environment `ev-r11-youtube-production`, restricted to `main`, and Preview environment `ev-r11-youtube-preview` if a connected Preview rehearsal is authorised.
2. Create an R2 Account API Token with Object Read only, scoped to `ev-youtube-masters-prod`. Store the access key ID and secret as `EV_R11_R2_READ_ACCESS_KEY_ID` and `EV_R11_R2_READ_SECRET_ACCESS_KEY`. Store expiry as variable `EV_R11_R2_READ_EXPIRES_AT`.
3. Create a separate R2 Account API Token with Object Read & Write, scoped to the same bucket. Name that staging worker before issuing the token. Store it only in the staging worker as `EV_R11_R2_STAGING_ACCESS_KEY_ID`, `EV_R11_R2_STAGING_SECRET_ACCESS_KEY` and `EV_R11_R2_STAGING_EXPIRES_AT`. Never place staging credentials in the executor environment.
4. Store `EV_R11_DATABASE_URL`, `YOUTUBE_OAUTH_CLIENT_JSON` and `YOUTUBE_TOKEN_JSON` in the executor environment. The database URL must use `ev_r11_executor` on the bound project and port 5432, with no query parameters or fragment (section 5).
5. After a separate migration authorisation, apply the additive claim-column SQL if the target database lacks those columns, then apply `R11_DATABASE_ROLE_SQL`. Confirm first that existing non-owner roles still work with row-level security.
6. Leave `R11_LIVE_ACTIVATION` false and the executor workflow disabled until a separate activation decision.

Expected cost remains within existing free tiers for ordinary volume. No paid resource is authorised. Monitoring, recovery and rollback remain sections 10 and 11.

## 17. Director action package (M20 remaining consent)

Complete these Preview-only actions together. Do not paste secret values into chat, logs or pull requests. Production remains closed.

1. Cloudflare account owner: create private bucket `ev-preview-youtube-masters` with public access disabled and no custom public domain. Do not use `ev-youtube-masters-prod`.
2. Cloudflare account owner: mint a Preview executor token with Object Read only, scoped to `ev-preview-youtube-masters`, and a separate Preview staging token with Object Read & Write, scoped to the same bucket. Store them only as Preview secrets.
3. After those credentials exist, stage the dedicated Preview fixture `youtube-masters/r11-preview-fixture/long.mp4` whose SHA-256 is already recorded as `6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71`. Re-hash after retrieval and refuse any mismatch.
4. GitHub account owner: create environment `ev-r11-youtube-preview`. Do not create or modify `ev-r11-youtube-production` in this step.
5. GitHub account owner: store Preview secrets `EV_R11_R2_READ_ACCESS_KEY_ID`, `EV_R11_R2_READ_SECRET_ACCESS_KEY`, `EV_R11_DATABASE_URL`, `YOUTUBE_OAUTH_CLIENT_JSON` and `YOUTUBE_TOKEN_JSON`, plus variables `EV_R11_R2_READ_EXPIRES_AT` and `EV_R11_EXECUTOR_ENABLED=0`. Keep staging credentials out of the executor environment.
6. YouTube account owner: complete Preview OAuth consent for read-only channel verification against The Automation Architect (`UCmbd1bGgHpnV7RNXd6qG5hg`). Do not upload or publish.
7. Preview database owner: set a login password for `ev_r11_executor` on project `emmzoeeaznhpwevqprkn` only, then store `EV_R11_DATABASE_URL` with that role, the Preview project ref, host `aws-0-ap-southeast-2.pooler.supabase.com` and port 5432, preferably with no query parameters (section 5). Do not set a password on Production.

## 18. Connected Preview certification (M23)

Connected GitHub Actions rehearsal waits for section 17. Until then, the offline rehearsal is simulated evidence only:

| Requirement | Simulated offline result | Connected result |
| --- | --- | --- |
| Private R2 authentication | Fake R2 adapter | Not run |
| Large media retrieval | 127926272-byte rehearsal object | Not run. Preview fixture is 225894587 bytes and is not staged |
| Independent SHA-256 verification | PASS, including mismatch refusal | Not run |
| YouTube Long and Shorts executor paths | Simulated upload boundary | Not run |
| Read-only YouTube authentication | Simulated credential failures | Not run |
| Atomic job claiming and concurrent execution protection | PASS | Not run |
| Duplicate-publication prevention | PASS | Not run |
| Scheduling enforcement | PASS | Not run |
| Bounded retries and recovery | PASS | Not run |
| Temporary media cleanup | PASS | Not run |
| Preview/Production isolation | Binding and bucket checks | Preview database identity confirmed. Production untouched |
| Laptop-independent execution | Workflow remains disabled | Not run |

No live YouTube upload endpoint was called.

## 19. Production activation preparation (M24)

Prepared and not executed:

1. Production R2 credential provisioning remains section 16.
2. GitHub environment `ev-r11-youtube-production` remains uncreated.
3. Production database role and migration remain unapplied. Preview role creation does not authorise Production.
4. Integration sequence remains section 15. Do not merge PR #26, #29, #30 or #38 without a separate decision. Resolve the workflow conflict by keeping the 08K disabled fail-closed file.
5. Deployment and rollback remain section 11. `R11_LIVE_ACTIVATION` stays false and the executor workflow stays disabled.
6. Monitoring and alerting remain section 10.
7. Controlled first-publication acceptance requires a signed genuine master, independent SHA-256, Preview certification, Production credentials, and a separate Director GO.
8. Cost: one Preview fixture of 225894587 bytes is about 0.210 GiB and fits the R2 Standard free tier together with ordinary retained masters. No paid resource is authorised.

## 20. Final recommendation (M25)

**NO-GO** for Production. HOLD remains in force.

## 21. Connected Preview verification (M26–M32)

Section 22 supersedes the blocked findings, the staging worker and the deadline recorded here.

Full evidence, security tests, the credential lifecycle proposal and remaining Director decisions are in [`docs/ev-r11/m26-m32-director-acceptance.md`](../ev-r11/m26-m32-director-acceptance.md). This section supersedes the observations in sections 14, 17 and 18.

Outcome of [run 52480837155](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52480837155) on 29 December 2026, 6:53 pm ACDT:

- VERIFIED: all five executor secrets are present, read-only YouTube authentication for the expected channel, and `ev_r11_executor` login on the Preview database with the expected grants.
- SIMULATED: Long and Shorts dispatch to an in-process upload boundary, with every database change rolled back.
- BLOCKED: the R2 credential stored for executor reads accepted a write. `EV_R11_R2_READ_EXPIRES_AT` is unset. `ev-r11-youtube-preview` has no branch restriction. The fixture is not staged.

Components:

- `lib/youtube/ev-r11/preview-verify.ts` checks R2, the database and YouTube independently and exits non-zero if any check is blocked. It accepts the expiry from a variable or a secret. Without an expiry it runs only labelled, time-limited R2 probes.
- `lib/youtube/ev-r11/preview-database.ts` reports sanitised URL contract failures. `parseDatabaseTarget` still prohibits all query parameters. Preview verification alone drops one `sslmode` of `require`, `verify-ca` or `verify-full` and keeps the pinned CA.
- `lib/youtube/ev-r11/readonly-youtube.ts` is limited to token exchange and the own-channel read for project `ev-r11-youtube-preview`.
- `lib/youtube/ev-r11/preview-rehearsal.ts` runs the real dispatch path in rolled-back transactions.
- `ops/ev-r11/preview-stage-fixture.ts` stages or re-verifies the fixture with staging credentials only. The one-time staging worker for this fixture is a Cursor cloud agent reading the private Project store.
- `.github/workflows/ev-r11-preview-verify.yml` runs only on `cursor/ev-r11-preview-verify-19ea` when `ops/ev-r11/preview-verify.trigger` changes, up to run 8 and until 6 January 2027, 10:30 am ACDT. The environment branch policy should allow only that branch.

Preview remains NOT READY. Production remains **NO-GO / HOLD**.

## 22. Preview remediation R2

The Director authorised Preview remediation on 29 December 2026. Details and the provisioning request are in [`docs/ev-r11/m26-m32-director-acceptance.md`](../ev-r11/m26-m32-director-acceptance.md).

Outcome of [run 52501277265](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52501277265) at 8:59 pm ACDT:

- VERIFIED: the replacement executor credential reads `ev-preview-youtube-masters`. A write was refused with 403. One HEAD on a nonexistent key in `ev-youtube-masters-prod` was refused with 403. Unsigned access was refused. YouTube and database checks passed. `ev-r11-youtube-preview` allows only `cursor/ev-r11-preview-verify-19ea`.
- VERIFIED: `EV_R11_R2_READ_EXPIRES_AT` is `2027-01-04T00:00:00Z` (10:30 am ACDT, 4 January 2027). This is a deliberately conservative operational cutoff and the binding deadline for verification and staging. Cloudflare displayed 5 January 2027 (Director-confirmed).
- SIMULATED: the reader refuses to operate at that cutoff. Long and Shorts dispatch to a simulated upload.
- BLOCKED: the fixture is not staged.
- NOT TESTED, Director-confirmed: no custom domains, Public Development URL disabled, "Basin Catalog" disabled, default multipart abort rule enabled, no paid Workers plan.

Staging:

- `.github/workflows/ev-r11-preview-staging.yml` runs only by manual dispatch from `cursor/ev-r11-preview-staging-19ea` in environment `ev-r11-youtube-staging`, with Director approval. It holds no executor, YouTube or database credentials.
- `lib/youtube/ev-r11/fixture-transfer.ts` delivers the fixture encrypted to a one-time runner key through private Preview storage. `ops/ev-r11/send-fixture.ts` is the sender. [Run 52501310401](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52501310401) proved delivery of the exact bytes. `ops/ev-r11/preview-stage-fixture.ts` is removed.
- After a verified upload, staging deletes only 1-byte objects named `youtube-masters/r11-preview-write-probe-<12 hex>/shorts.mp4`.
- Manual dispatch needs the disabled registration stub in [PR #40](https://github.com/Dphoshoba/sovereign-ai-system/pull/40) on `main`. Keep that stub disabled during later integration.
- After success, delete the staging secrets and revoke the staging token.

Section 23 records the later successful staging and connected verification. Production remains **NO-GO / HOLD**.

## 23. Connected staging and final Preview verification (M36–M38)

The current acceptance record is [`docs/ev-r11/m37-m38-director-acceptance.md`](../ev-r11/m37-m38-director-acceptance.md). Sections 21 and 22 remain the history of the earlier blocked runs.

- VERIFIED: [staging run 52695060274](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52695060274) on `d18a07b0` staged `youtube-masters/r11-preview-fixture/long.mp4` as a new object: 225894587 bytes, SHA-256 `6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71`. Probe cleanup removed 1 object. Publication remains prohibited.
- VERIFIED: [verification run 52695684684](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52695684684) retrieved that object with the read-only executor credential and matched the digest. A write was refused with 403. One HEAD on `ev-youtube-masters-prod` was refused with 403. Database grants, locking and concurrency passed. The Production database was not contacted.
- SIMULATED: expiry enforcement, and Long and Shorts dispatch to a simulated upload. Live upload calls: 0.
- VERIFIED: transfer ciphertext, the reply branch and Preview `video-masters` were cleaned up. One staging attempt and one verification run remain unused.
- Director cleanup of the staging secrets and staging tokens was required at that record. The later Director confirmation is in section 24.

Preview is **READY** for that connected scope. Production remains **NO-GO / HOLD**. Do not merge this pull request without a separate Director decision.

## 24. Integration candidate and Production hold (M39–M44)

The Director accepted M33–M38 within the verified Preview scope on 30 December 2026. PREVIEW is GO for that verified scope. PRODUCTION remains **NO-GO / HOLD**.

Director-confirmed cleanup, not independently re-observed because this integration cannot read GitHub environment secrets or Cloudflare tokens:

- `EV-R11-Preview-Staging-RW-V3`, `EV-R11-Preview-Staging-RW-V2` and the original Preview staging token were revoked.
- The GitHub staging environment contains zero secrets and zero variables.
- Staging environment protection rules were retained.
- Preview executor read-only credentials, the Preview environment and the verified fixture were preserved.

Independently rechecked on 30 December 2026:

- Staging environment `ev-r11-youtube-staging` still requires reviewer `Dphoshoba`, disallows admin bypass, and allows only `cursor/ev-r11-preview-staging-19ea`.
- Preview environment `ev-r11-youtube-preview` still allows only `cursor/ev-r11-preview-verify-19ea`.
- `ev-r11-youtube-production` does not exist.
- Staging remains at run 3 of 4. Verification remains at run 7 of 8. Neither unused run was started.
- PR #38 CI on `aab7f2bc` passed.

Integration candidate: branch `cursor/ev-r11-integration-19ea`, based on `main` `7b81249c`, merging PR #38 head `aab7f2bc`. Conflicts were limited to two workflow files. The candidate keeps the disabled EV-OPS-08K fail-closed authentication workflow and the reviewed Preview staging workflow, which refuses every branch except `cursor/ev-r11-preview-staging-19ea`. PR #39 changes only the older disabled authentication workflow. That change is superseded by the 08K workflow already on PR #38 and was not merged into the candidate. A later merge to `main` must restore the disabled default-branch staging stub from PR #40, because the candidate retains the reviewed staging workflow so its tests can run. Current `main` `vercel.json` adds `ignoreCommand` to the same two crons. The sealed release contract on this lineage still authorises only the cron-only bytes. This candidate keeps those authorised bytes so the historical configuration tests stay valid. A later merge to `main` must reconcile `vercel.json` without dropping either cron, and that reconciliation needs its own review. Editorial CI on a pull request to `main` checks out the candidate tip rather than the merge ref, because the digest tests treat any merge commit as unauthorised candidate proof even when the merge tree is identical to the tip. This candidate is not merged.

Production assessment used repository schema, migrations and configuration only. No Production database credential was available, and Preview credentials were not used against Production. `kqptdgbttfuqkzxzbazw` was not contacted. Production claim columns, executor role, R2 tokens, YouTube upload consent and `ev-r11-youtube-production` remain unprovisioned.

Operational gates added on the candidate, with live activation still false:

- A signed review is refused unless the description contains `https://www.echoesandvisions.com`.
- `assessPublicationCandidate` refuses the Preview fixture, a missing Director signature, missing independent re-verification, a missing site direction and an invalid `publishAt`.
- `ops/ev-r11/credential-expiry.ts` classifies named expiry timestamps and contacts no provider.

The first genuine publication candidate is blocked. Historical Price of Purpose digests remain on record, but this programme did not re-verify those bytes, and no Director-signed EV-R11 manifest was supplied. The Preview fixture remains publication-prohibited.

Unattended media staging is designed and not activated. The verified transfer still needs an attending sender. A later design can keep the staging job free of Supabase credentials only if a separately authorised delivery path replaces that attendance. Credential creation is not authorised now.

No merge, Production migration, deployment, credential creation, paid resource, live activation or live YouTube upload is authorised by this section.

## 25. Final integration candidate (M45–M53 preparation)

The Director accepted M33–M44 within their verified scope on 30 December 2026 and authorised preparatory work for M45–M53. Production activation remains **HOLD**. This section does not authorise a merge, migration, deployment, credential creation, paid resource, live activation or upload.

The final candidate is branch `cursor/ev-r11-final-19ea`, started from PR #41 head `2a9c02a57c3ea6280022fde18a1ec9c26308a4b4`.

- `vercel.json` is restored to the Production document on `main`: both existing crons and `ignoreCommand` `node scripts/vercel-ignore-build.mjs`. The authorised byte identity is SHA-256 `7f52e34c114b7d70586e3f7b297698e07566b80b2a999e58f7dd6a114f22f01f`, 253 bytes. The earlier cron-only bytes remain historical evidence only.
- The default-branch Preview staging workflow is restored to the disabled registration stub. It maps no environment and no credentials. The reviewed staging workflow remains only on `cursor/ev-r11-preview-staging-19ea`.
- The EV-OPS-08K authentication workflow remains disabled and fail-closed. The EV-R11 executor workflow remains `if: ${{ false }}`. `R11_LIVE_ACTIVATION` remains false for preview and production.
- Unattended staging is implemented as `stageApprovedMasterUnattended`. It reads a private object with an executor-read source, refuses laptop paths, staging-write sources and publication-prohibited media, verifies SHA-256, writes once with a separate staging-write credential, retries a transient source read at most three times, and wipes the retrieved bytes afterwards. The entry point `ops/ev-r11/unattended-stage.ts` returns `activation_on_hold`. The workflow `.github/workflows/ev-r11-unattended-staging.yml` stays `if: ${{ false }}` and maps no credentials. Isolated tests use mocked providers. Preview storage was not contacted. Production unattended operation remains undemonstrated until Production provisioning.
- Production database `kqptdgbttfuqkzxzbazw` was not inspected. No Production connection exists in this environment. Preview credentials were not used.
- Historical Price of Purpose digests remain unverified. No independently readable master bytes, Director-signed manifest or approved `publishAt` were available. The Preview fixture and the TEST_ONLY object remain publication-prohibited.

PR #38, PR #39 and PR #41 stay open and unmerged. PR #39 remains superseded by the disabled 08K workflow. Gate A is the integration and controlled deployment decision. Gates B and C remain separate.

## 13. Post-activation checklist

1. Confirm the workflow ran on `main` and that `EV_R11_EXECUTOR_ENABLED=1`.
2. Confirm the executor role can read jobs and cannot write review rows.
3. Confirm one signed Preview package retrieves, verifies and schedules without a laptop.
4. Confirm website, newsletter and social publication still succeed when a YouTube job fails.
5. Confirm audit rows contain no credential values.
6. Confirm temporary media directories are absent after the run.
