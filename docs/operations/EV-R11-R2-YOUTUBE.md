# EV-R11 — Cloudflare R2 and Autonomous YouTube Publication

| Field | Value |
| --- | --- |
| Authority | Director — David George |
| Programme | Echoes & Visions |
| Decision | Proceed with engineering and verification |
| Production activation | **HOLD** |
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

## 4. Approved media integrity (M02)

The only independently approved masters on record are the Price of Purpose masters:

| Kind | SHA-256 | Bytes |
| --- | --- | --- |
| Long cinematic-v5 | `834dcc8868afd9b58e6072967819fb65b8bddaf12d3adc070e79a48328c6eb68` | 122,479,306 |
| Shorts cinematic-v3 | `dc981de6c62735525df7ee5e180cbba4521892c4ecf688bdf311dfd3b93c31a1` | 5,788,664 |

The stored Shorts master was re-hashed and matches. The Long master bytes are not present in the Project store. No approval record exists for `youtube-masters/r11-test/long.mp4`, and its size and digest differ from the approved Long master. The test object is therefore **not approved for publication**, and the retrieved digest is not used as a baseline.

`lib/youtube/ev-r11/integrity.ts` applies one contract to Long and Shorts. A baseline must name the kind, article, canonical object key (`youtube-masters/<articleId>/long.mp4` or `shorts.mp4`), SHA-256, exact byte length, `video/mp4` and the approval record it came from. Missing or mismatched baselines fail closed.

Each package carries two Director signatures made with the pinned EV-OPS-09 Ed25519 key:

1. The existing EV-OPS-09 envelope (`EV-OPS-09/private-then-public/v1`).
2. An EV-R11 media attestation over `EV-R11/media-attestation/v1\n` followed by the JSON array `[jobId, environment, bucket, kind, articleId, objectKey, approvedSha256, byteLength, contentType, baselineSource]`.

## 5. Credential security (M03)

No record of the previously exposed temporary R2 credentials or of their revocation was found. The earlier EV-SEC-03 incident concerned other credentials and was closed in EV-SEC-04. Revocation of the temporary R2 credentials is **unconfirmed** and needs Director confirmation.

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

## 10. Activation, deployment and rollback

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
