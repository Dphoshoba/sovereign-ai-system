# EV-R11 — M26 to M32 Director acceptance report

Authority: David George — Director, Echoes & Visions.  
Status: AUTHORISED FOR PREVIEW VERIFICATION.  
Production: **HOLD / NO-GO**.

Director provisioning statements were treated as confirmed inputs. They are independent verification only where a check below is marked VERIFIED.

## Executive summary

Connected Preview verification was authorised. This run re-read the repository, PR #38, PR #39 and CI, then continued independent checks that do not require secret values.

Independently verified: branch and PR state, Preview database identity, executor role attributes and grants, TLS CA fingerprint, database URL parser contract, local Preview fixture digest, unsigned rejection of the Preview bucket, and continued disablement of live activation.

Connected R2 authentication, YouTube refresh-token exchange, executor database login, and fixture staging remain **BLOCKED** in this runtime. The required Preview secrets are not present here. GitHub environment secret and variable names could not be listed (HTTP 403). Values were not requested.

A laptop-independent Preview verification workflow was added. It does not upload to YouTube and does not enable Production. Staging cannot finish on that runner until the recorded fixture bytes are available there and staging credentials are mapped only to the staging job.

Production recommendation: **NO-GO / HOLD**.

## Milestone results

| Milestone | Classification | Result |
| --- | --- | --- |
| M26 Repository and configuration reconciliation | VERIFIED, with secret-name listing BLOCKED | PR #38 head was `9c05380e` before this branch. Activation remains disabled. Query parameters are prohibited. |
| M27 Connected credential verification | Partial VERIFIED; connected auth BLOCKED | Preview DB catalog, grants, TLS and isolation checked. R2 and YouTube authenticated calls were not possible here. |
| M28 Preview media staging | BLOCKED | Local fixture re-hash matched. Staging credentials are unavailable in this runtime. The historical `r11-test` object was not used. |
| M29 End-to-end connected Preview rehearsal | Offline SIMULATED; connected BLOCKED | Offline rehearsal passed. Connected claiming, retrieval and read-only YouTube auth were not executed. No live upload was called. |
| M30 Security and resilience | Offline SIMULATED / VERIFIED; connected cases BLOCKED | Fail-closed offline cases passed. Credential expiry dates could not be read. Lifecycle proposal recorded and not activated. |
| M31 CI and release readiness | Local VERIFIED; GitHub Actions pending at commit time | Unit tests, rehearsal, editorial CI subset and typecheck passed locally. |
| M32 Director acceptance package | VERIFIED | This document. |

## Branch and SHA

| Item | Value |
| --- | --- |
| Verification branch | `cursor/ev-r11-preview-verify-19ea` |
| Base head before this work | `9c05380efca9cc426278c98151301ab6e9966628` |
| PR #38 | https://github.com/Dphoshoba/sovereign-ai-system/pull/38 draft, base `cursor/ev-ops-08k-auth-fail-closed-f259` |
| PR #39 | https://github.com/Dphoshoba/sovereign-ai-system/pull/39 draft, head `e3b98133bb3d6b08ca8da600641ae3e1e135d11c` |
| Coordinator checkout | `/home/ubuntu/ev-r11` was not edited |

The release-candidate SHA is the commit that contains this report.

## CI

Previous heads remained green when re-read:

- PR #38 `9c05380e`: EV-R11 tests and rehearsal, EV-R11 production build, editorial vitest + tsc.
- PR #39 `e3b98133`: editorial CI.

GitHub Actions links for the new head are recorded after the push.

Local results on this branch:

- `vitest run tests/ev-r11`: 35 passed
- `bash tests/ev-r11/run-rehearsal.sh`: passed, including simulated Long and Shorts dispatch
- Editorial CI subset: 287 passed
- `tsc --noEmit`: passed
- Full `tests/editorial`: 1692 passed, 20 skipped, 2 unrelated failures. `article-governance-postgres.concurrency.test.ts` could not start disposable PostgreSQL because Docker is absent. `mission-006r4-live-research-pipeline.test.ts` received zero live scripture evidence. Neither failure is caused by the EV-R11 changes.

## Connected verification evidence

| Check | Classification | Evidence |
| --- | --- | --- |
| Preview database identity | VERIFIED | Owner URL uses pooler user `postgres.emmzoeeaznhpwevqprkn`, port 5432, path `/postgres`, no query string. Production ref absent. |
| Production database connectivity | VERIFIED | `kqptdgbttfuqkzxzbazw` was not contacted. |
| Executor role attributes | VERIFIED | `ev_r11_executor` can login, password is set, not superuser, no bypass RLS, no create role or database, `NOINHERIT`. |
| Executor role authentication | BLOCKED | `EV_R11_DATABASE_URL` is absent from this runtime. |
| Least-privilege grants | VERIFIED | `SET ROLE ev_r11_executor`: AiJob SELECT/INSERT/UPDATE; YouTubePost SELECT/UPDATE; OperationalEvent INSERT. DELETE absent. Six executor policies. RLS enabled. |
| TLS certificate verification | VERIFIED | Pinned CA SHA-256 `807025AD50D4ED219D2C9C7D299C004F824EB00CF7F65AFEF607D07B72E6CAFA`. Owner session `ssl=on` with `rejectUnauthorized`. |
| Schema and indexes | VERIFIED | `claimedBy`, `claimedAt`, `AiJob_claimedBy_idx` present. No migration applied. |
| Claiming and concurrency on Preview | BLOCKED | No EV-OPS-09 jobs exist. Executor login secret unavailable. Offline concurrency rehearsal SIMULATED. |
| Database URL query parameters | VERIFIED | `parseDatabaseTarget` rejects `url.search`. A URL with `?sslmode=require` is `database_binding_rejected`. |
| Preview bucket unsigned request | VERIFIED | GET `ev-preview-youtube-masters` returned HTTP 400. |
| Production bucket | NOT TESTED | `ev-youtube-masters-prod` was not requested. |
| R2 executor HEAD/GET, write denial, expiry | BLOCKED | Read credentials are not in this runtime. |
| Staging/executor separation in this process | VERIFIED | Staging names are absent from this runtime. GitHub environment placement remains unlisted. |
| YouTube refresh, scope, channel | BLOCKED | OAuth JSON is not in this runtime. Isolated read-only adapter is present and refuses upload scopes in unit tests. |
| Live YouTube upload | NOT TESTED | No upload endpoint was called. |
| Secret and variable names in GitHub | BLOCKED | Environment exists. Secret and variable listing returned HTTP 403. Expiry dates and branch restrictions could not be read. No deployment branch policy was observed. |
| Activation disabled | VERIFIED | `R11_LIVE_ACTIVATION` false/false. Executor workflow `if: ${{ false }}`. Production environment absent. |

## Media integrity evidence

| Item | Classification | Value |
| --- | --- | --- |
| Object key | VERIFIED locally | `youtube-masters/r11-preview-fixture/long.mp4` |
| Local SHA-256 recomputed | VERIFIED | `6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71` |
| Local size | VERIFIED | 225894587 bytes |
| Classification | VERIFIED | PREVIEW_TEST_ONLY, publication prohibited |
| Remote staging | BLOCKED | Staging credentials unavailable here. Fixture bytes are not on the GitHub runner. |
| Executor retrieval | BLOCKED | Depends on staging and read credentials. |
| Historical object substituted | VERIFIED | `youtube-masters/r11-test/long.mp4` was not used. |

## Security test results

| Case | Classification | Result |
| --- | --- | --- |
| Missing credentials | VERIFIED | Preview verify exits with `database_missing` and prints no secret values. |
| Expired credentials | SIMULATED | Offline rehearsal refuses expired storage credentials. Connected expiry BLOCKED. |
| Incorrect OAuth scopes | VERIFIED in unit tests | Read-only adapter rejects upload scope and mixed scopes. Live token NOT TESTED. |
| Incorrect channel identity | VERIFIED in unit tests | Adapter rejects a non-destination channel. Live channel NOT TESTED. |
| Wrong environment binding | VERIFIED | Parser and R2 client reject Production binding for Preview fixture transfer. |
| Unapproved media | VERIFIED | Preview fixture fails `validateApprovedBaseline`. |
| SHA-256 mismatch | SIMULATED | Offline rehearsal refuses mismatch. Connected mismatch BLOCKED. |
| Duplicate claims | SIMULATED | Offline rehearsal: concurrent claim yields one upload. |
| Network interruption | SIMULATED | Offline rehearsal recovers or exhausts bounded retries. |
| Executor timeout | SIMULATED | Offline retry exhaustion holds. Connected timeout NOT TESTED. |
| Partial failures | SIMULATED | Interrupted execution holds for review without resubmission. |
| Unexpected workflow reruns | VERIFIED | Live gate returns `rerun_rejected` unless attempt is 1. Preview workflow also requires attempt 1. |
| Production activation attempts | VERIFIED | `run-executor.ts production` returns `activation_on_hold`. |

## Credential lifecycle requirements

Proposal only. Not activated.

- Keep Preview and Production credentials in separate environments.
- Restrict the Preview environment to the authorised branches. No branch policy was observed.
- Record and enforce R2 expiry variables. Rotate before expiry.
- Keep staging credentials out of the executor job.
- Google OAuth Testing-mode refresh tokens expire after seven days. Renew the Preview refresh token before expiry. Do not expand scopes.
- Store `EV_R11_DATABASE_URL` without query parameters.
- Required executor names: `EV_R11_R2_READ_ACCESS_KEY_ID`, `EV_R11_R2_READ_SECRET_ACCESS_KEY`, `EV_R11_R2_READ_EXPIRES_AT`, `EV_R11_DATABASE_URL`, `YOUTUBE_OAUTH_CLIENT_JSON`, `YOUTUBE_TOKEN_JSON`.
- Required staging names, staging store only: `EV_R11_R2_STAGING_ACCESS_KEY_ID`, `EV_R11_R2_STAGING_SECRET_ACCESS_KEY`, `EV_R11_R2_STAGING_EXPIRES_AT`.

## Outstanding blockers

1. This runtime cannot read Preview executor, staging, or YouTube secret values, and GitHub will not list those names to this integration.
2. The dedicated fixture is not staged. Staging credentials and runner-local fixture bytes are not available together.
3. Executor database login, connected claiming, R2 authenticated retrieval, and YouTube read-only channel confirmation have not passed.
4. Preview environment branch restriction is absent.
5. Credential expiry dates were not observable.

## Preview readiness decision

**NOT READY** for connected Preview certification. Independent configuration and offline rehearsal are in place. Connected credential and media checks remain blocked.

## Production readiness recommendation

**NO-GO / HOLD.**

No merge, deployment, Production migration, Production credential use, or live publication.

## Rollback and recovery

- Leave `R11_LIVE_ACTIVATION` false and the executor workflow disabled.
- Do not enable `EV_R11_EXECUTOR_ENABLED`.
- If a Preview token is suspected compromised, revoke the Preview R2 tokens and disable `ev_r11_executor` on project `emmzoeeaznhpwevqprkn` only.
- Temporary `ev-r11-*` directories are removed by the verification workflow.
- The Preview fixture, once staged, remains publication-prohibited.

## Exact remaining Director decisions

1. Confirm, by a name-only GitHub environment review the Director can perform, that the Preview environment contains the executor secret and variable names listed above, and that staging names are stored outside the executor job.
2. Restrict `ev-r11-youtube-preview` to the authorised Preview branches.
3. Make the recorded Preview fixture bytes available to the staging worker without chat transfer of credentials, then authorise staging of `youtube-masters/r11-preview-fixture/long.mp4` only.
4. After connected checks pass, decide whether Preview certification is accepted. Production activation remains a separate decision and is not recommended.
