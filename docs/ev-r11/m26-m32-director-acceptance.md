# EV-R11: M26 to M32 Director acceptance report

**Superseded for the current Preview decision.** This file is kept as the history of the blocked state. The current acceptance record is [`m37-m38-director-acceptance.md`](./m37-m38-director-acceptance.md).

Authority: David George, Director, Echoes & Visions
Status authorised: connected Preview verification and Director Remediation Directive R2
Recorded: 29 December 2026. All times are ACDT (Adelaide).

| Decision | Result |
| --- | --- |
| Overall acceptance classification | **BLOCKED** |
| Preview readiness | **NOT READY** |
| Production readiness recommendation | **NO-GO / HOLD** |

Each result is VERIFIED, SIMULATED, BLOCKED or NOT TESTED. VERIFIED means an observed result or a passing test of the real code. SIMULATED means the real code ran against simulated providers or inputs. BLOCKED means an external precondition failed or is missing. Statements from the Director that no check observed are labelled Director-confirmed and classified NOT TESTED.

## 1. Executive summary

Connected verification ran on a GitHub-hosted runner ([run 52501277265](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52501277265), 8:59 pm ACDT). Every credential check passed.

- **R2 passed.** The replacement executor credential reads `ev-preview-youtube-masters`. Writes to that bucket and access to `ev-youtube-masters-prod` were both refused with HTTP 403.
- **YouTube and the Preview database passed again.** The environment `ev-r11-youtube-preview` now allows only `cursor/ev-r11-preview-verify-19ea`.
- **The fixture is the remaining blocker.** An isolated, manually dispatched staging workflow is built. The encrypted transfer of the exact fixture to a GitHub runner was proven end to end without credentials. The write to R2 has been tested only in simulation.
- **One decision comes first.** GitHub requires a file on `main` before a new workflow can be dispatched manually. Draft [PR #40](https://github.com/Dphoshoba/sovereign-ai-system/pull/40) holds a disabled registration stub and is unmerged.
- **Deadline.** Staging and the final verification must finish before **10:30 am ACDT on 4 January 2027**.

## 2. Milestone results

| Milestone | Result | Basis |
| --- | --- | --- |
| M26 Repository and configuration reconciliation | VERIFIED | Repository, PRs, secret presence, cutoff, branch restriction and URL contract |
| M27 Connected credential verification | VERIFIED | R2, database and YouTube checks passed. Bucket privacy settings remain Director-confirmed. |
| M28 Preview media staging | BLOCKED | Transfer proven. Staging waits for the decision and provisioning in section 13. |
| M29 End-to-end connected rehearsal | BLOCKED | Database, YouTube identity and simulated dispatch ran on the runner. Retrieval from R2 is missing. |
| M30 Security and resilience | SIMULATED | Every case has an automated test (section 8). |
| M31 CI and release readiness | VERIFIED | Required local tests passed. GitHub Actions links are in section 3. |
| M32 Director acceptance package | VERIFIED | This record. |

## 3. Branches, pull requests and CI

| Item | Value |
| --- | --- |
| Release candidate branch | `cursor/ev-r11-r2-youtube-19ea` |
| Candidate code commit | `21fe175c48e599e61cdcbb96d6c2418a72b82b53`. Later commits on this candidate change documentation only. |
| Connected verification branch | `cursor/ev-r11-preview-verify-19ea` |
| Staging branch | `cursor/ev-r11-preview-staging-19ea`, at the same commit as PR #38 |
| Registration stub branch | `cursor/ev-r11-staging-registration-19ea` at `376ed80b8448e9a077a1ef9b03d978f99c35dfd2` |
| Head when remediation began | `df9a64ddc481297350e0f054137cb99ed01487a1`, unchanged since the previous report |

| PR | Base | Result | Status |
| --- | --- | --- | --- |
| [#38](https://github.com/Dphoshoba/sovereign-ai-system/pull/38) | `cursor/ev-ops-08k-auth-fail-closed-f259` | VERIFIED | Draft, no conflict with its base |
| [#40](https://github.com/Dphoshoba/sovereign-ai-system/pull/40) | `main` | BLOCKED | Draft. Disabled dispatch registration stub awaiting the Director's decision. |
| [#39](https://github.com/Dphoshoba/sovereign-ai-system/pull/39) at `e3b98133bb3d6b08ca8da600641ae3e1e135d11c` | `cursor/ev-ops-08a-foundation-aeb7` | VERIFIED | Draft, clean. Unchanged successor to #29. |
| [#29](https://github.com/Dphoshoba/sovereign-ai-system/pull/29) at `d8c61845` | `cursor/ev-ops-08a-foundation-aeb7` | BLOCKED | Known editorial failure from the enabled workflow. Left untouched because #39 replaces it. |
| [#26](https://github.com/Dphoshoba/sovereign-ai-system/pull/26), [#30](https://github.com/Dphoshoba/sovereign-ai-system/pull/30) | Upstream in the stack | VERIFIED | Draft, clean |

Integrating this lineage with `main` (`1fdf95b2`) has one add/add conflict in `.github/workflows/ev-ops-youtube-auth-verify.yml`. Neither PR #38 nor #39 conflicts with its own base. Resolving the conflict now would pull 80 unrelated `main` commits into the stack, so it stays with the integration step. The planned resolution keeps the 08K disabled, fail-closed workflow. If PR #40 merges, `.github/workflows/ev-r11-preview-staging.yml` becomes a second add/add conflict, to be resolved by keeping the disabled stub.

| Run | Commit | Result | Outcome |
| --- | --- | --- | --- |
| [52479366377](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52479366377) connected verification | `50ca3287` | BLOCKED | Stopped at `database_binding_rejected`. Duplicate run 52479369383 on PR #38 failed the same way. |
| [52480837155](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52480837155) connected verification | `2bc21a08` | BLOCKED | The earlier R2 credential could write. Superseded. |
| [52481376514](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52481376514), [52481372086](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52481372086) offline CI | `df9a64dd` | VERIFIED | Passed |
| [52500779542](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52500779542) connected verification | `b0483dc3` | BLOCKED | My error: a new source file was left out of the commit. The job stopped before contacting any provider. |
| [52500823834](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52500823834) connected verification | `41096d19` | BLOCKED | Surrounding whitespace in `EV_R11_R2_READ_ACCESS_KEY_ID`. No R2 request was sent. |
| [52501277265](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52501277265) connected verification | `21fe175c` | BLOCKED | Evidence in section 5. Only the missing fixture is blocked. |
| [52501310401](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52501310401) transfer rehearsal | `a5165324` | VERIFIED | Exact fixture delivered to a GitHub runner. No credentials or R2. |
| [52370872112](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52370872112) editorial CI, PR #39 | `e3b98133` | VERIFIED | Passed |
| [PR #38 checks](https://github.com/Dphoshoba/sovereign-ai-system/pull/38/checks) and [PR #40 checks](https://github.com/Dphoshoba/sovereign-ai-system/pull/40/checks) | Heads of both PRs | NOT TESTED | This file is committed before those runs finish. Their outcome is on the linked checks pages. |

Local results: 107 of 107 EV-R11 unit tests, 21 of 21 PostgreSQL rehearsal checks, and lint of `lib/youtube/ev-r11`, `ops/ev-r11` and `tests/ev-r11`, which `.github/workflows/ev-r11-verify.yml` covers. Vercel cancelled its builds on these pushes through the ignored build step.

## 4. Configuration (M26)

| Check | Result | Evidence |
| --- | --- | --- |
| Five executor secrets present | VERIFIED | Confirmed by name inside the workflow: `EV_R11_R2_READ_ACCESS_KEY_ID`, `EV_R11_R2_READ_SECRET_ACCESS_KEY`, `EV_R11_DATABASE_URL`, `YOUTUBE_OAUTH_CLIENT_JSON`, `YOUTUBE_TOKEN_JSON` |
| Executor token `EV-R11-Preview-Executor-RO-V2` replaced both secrets | VERIFIED for behaviour | The stored credential now reads and cannot write. The token's name in Cloudflare is Director-confirmed. |
| Staging names absent from the executor environment | VERIFIED | A separate step checked presence as a boolean, without receiving values. |
| `EV_R11_R2_READ_EXPIRES_AT` | VERIFIED | `2027-01-04T00:00:00Z`, stored as an environment secret. The verifier accepts a variable or a secret. |
| `EV_R11_EXECUTOR_ENABLED` | VERIFIED | Unset, so the live executor stays disabled |
| Live activation disabled | VERIFIED | `R11_LIVE_ACTIVATION` is false for both environments and the executor workflow keeps `if: ${{ false }}`. `ev-r11-youtube-production` does not exist. |
| Environment branch restriction | VERIFIED | `ev-r11-youtube-preview` has one custom rule, branch `cursor/ev-r11-preview-verify-19ea`. Read through the API and again inside the run. |

### Credential expiry dates

| Credential | Result | Expiry |
| --- | --- | --- |
| R2 executor operational cutoff | VERIFIED | 10:30 am ACDT on 4 Jan 2027 (`2027-01-04T00:00:00Z`). The Director chose this deliberately conservative cutoff. It is the binding deadline for verification and staging. |
| R2 executor token in Cloudflare | NOT TESTED | Director-confirmed: Cloudflare displayed 5 January 2027 |
| YouTube Preview refresh token | VERIFIED | Google reported 594774 seconds left at about 9:00 pm on 29 Dec 2026, so about 6:13 pm ACDT on 5 Jan 2027 |
| R2 staging token `EV-R11-Preview-Staging-RW-V2` | NOT TESTED | Director-confirmed: held privately, intended one-day TTL |
| `ev_r11_executor` database role | VERIFIED | No `VALID UNTIL` is set, so the password does not expire |

### Database URL contract

The canonical form for every environment has no query parameters:

`postgresql://ev_r11_executor.<project ref>:<percent-encoded password>@<session pooler host>:5432/postgres`

For Preview the project ref is `emmzoeeaznhpwevqprkn` and the host is `aws-0-ap-southeast-2.pooler.supabase.com`. The stored Preview URL ends in `?sslmode=require`.

| Discrepancy | Resolution |
| --- | --- |
| The verifier accepted the stored Preview URL and the Preview executor loader refused it. | Both use `resolveExecutorDatabase`. For Preview it drops one exact trailing `?sslmode=require`, `verify-ca` or `verify-full`. |
| `src/lib/preview-postgres.ts` pins one Preview pooler. EV-R11 accepted any pooler and the IPv6-only direct host. | Preview is pinned to `aws-0-ap-southeast-2.pooler.supabase.com`. |
| `parseDatabaseTarget` tolerated surrounding whitespace and an empty `?` or `#`. | It refuses them. It still refuses every query parameter. |
| The operator tool `queue-package.ts` skipped the CA fingerprint, scheme, database path and fragment checks. | It applies the same transport rules through `resolveOperatorDatabase`. |
| The live executor did not confirm that the TLS session was authorised. | It now refuses to continue unless the session is encrypted and authorised. |

`pg` receives separate connection fields and always uses the pinned Supabase CA with `rejectUnauthorized: true`. Role, project and port 5432 are unchanged. Production keeps the strict form with no query parameters, because Production is on hold and has no stored credential. Earlier runbook sections omitted the query rule and now state it.

## 5. Connected verification evidence (M27)

Source: [run 52501277265](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52501277265).

### Cloudflare R2

| Check | Result | Evidence |
| --- | --- | --- |
| Bucket and endpoint | VERIFIED | Authenticated `list-type=2&max-keys=1` on `https://0d9bf0488e8094702dd0d4d49466eada.r2.cloudflarestorage.com` returned the listing for `ev-preview-youtube-masters`. |
| Unsigned access refused | VERIFIED | HTTP 400 `InvalidArgument` on the S3 endpoint |
| Executor write denied | VERIFIED | After the successful read, a create-only 1-byte PUT returned HTTP 403 `AccessDenied`. |
| Access to Production media denied | VERIFIED | One HEAD on a random nonexistent key in `ev-youtube-masters-prod`, signed with the Preview token, returned HTTP 403. No object content was requested. |
| Expiry recorded | VERIFIED | `2027-01-04T00:00:00Z`, matching the Director's cutoff |
| Expiry enforcement | SIMULATED | With the real credential and recorded cutoff, the reader refused both an open session and a new one when its clock was moved to the cutoff. Zero requests were sent. |
| Staging and executor tokens are different | BLOCKED | The executor token cannot write. The staging token has not been observed. |
| Bucket privacy settings | NOT TESTED | Director-confirmed from screenshots: no custom domains, Public Development URL disabled, "Basin Catalog" disabled, default multipart abort rule enabled, no paid Workers plan. |

**Engineering judgement on whitespace.** `EV_R11_R2_READ_ACCESS_KEY_ID` was stored with surrounding whitespace. Preview verification and staging now remove surrounding whitespace only when the remainder has the exact Cloudflare shape (32 or 64 lowercase hex characters). The value must still pass the normal checks and authenticate. The live executor remains strict.

### Supabase Preview `emmzoeeaznhpwevqprkn`

| Check | Result | Evidence |
| --- | --- | --- |
| Executor login | VERIFIED | Session pooler, port 5432, `current_user` and `session_user` both `ev_r11_executor` |
| TLS | VERIFIED | Pinned CA `807025AD…CAFA`, certificate authorised. Connecting without that CA was refused earlier with `SELF_SIGNED_CERT_IN_CHAIN`. |
| Least privilege | VERIFIED | Only `AiJob` SELECT/INSERT/UPDATE, `YouTubePost` SELECT/UPDATE and `OperationalEvent` INSERT. Six policies. No other table access. Job insert, review insert and delete were refused live. |
| Schema and indexes | VERIFIED | `claimedBy`, `claimedAt`, `AiJob_claimedBy_idx` and primary keys present. No migration applied. |
| Concurrency | VERIFIED | A second session was refused the advisory lock, then admitted after release. A concurrent insert of the same reservation blocked. |
| No leftovers | VERIFIED | After the earlier run: 0 executor jobs or reservations, 0 `YouTubePost` rows, 0 EV-R11 audit rows. The same rolled-back code ran again. |
| Production database isolated | VERIFIED | The parsers refuse `kqptdgbttfuqkzxzbazw` for Preview. It was not contacted. |

### YouTube

| Check | Result | Evidence |
| --- | --- | --- |
| Parser compatibility and separate client | VERIFIED | `installed` client JSON, `project_id` `ev-r11-youtube-preview`, not the live publication client or its project |
| Refresh-token exchange | VERIFIED | Succeeded on the first attempt |
| Exact scope | VERIFIED | Only `https://www.googleapis.com/auth/youtube.readonly` |
| Channel identity | VERIFIED | `UCmbd1bGgHpnV7RNXd6qG5hg`, The Automation Architect, `@automationarchitectlab` |
| No upload, change, deletion or publication | VERIFIED | The transport permits only `POST` to the token endpoint and `GET` to `channels?part=snippet&mine=true` |

## 6. Media integrity and staging (M28)

| Check | Result | Evidence |
| --- | --- | --- |
| Local bytes recomputed | VERIFIED | 225894587 bytes, SHA-256 `6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71` |
| Classification | VERIFIED | `PREVIEW_TEST_ONLY`. `validateApprovedBaseline` refuses the key and the digest. |
| Durable private copy | VERIFIED | Five parts in the private Project store at `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/media/ev-r11/` |
| Private transfer to a GitHub runner | VERIFIED | [Run 52501310401](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52501310401) received 225894587 bytes with the recorded SHA-256 in under two minutes. |
| Environment inspection from a runner | VERIFIED | The same run accepted the real branch policy and refused a missing environment, a missing reviewer and a missing approval. |
| Accepting a configured reviewer and approval | SIMULATED | `tests/ev-r11/ev-r11-preview-staging.test.ts`. No environment in this repository has a reviewer yet. |
| Create-only staging, reuse, overwrite refusal and probe cleanup | SIMULATED | `ev-r11-preview-fixture.test.ts` and `ev-r11-preview-staging.test.ts` |
| Object present in R2 | BLOCKED | Authenticated HEAD returned 404 |
| Retrieval with executor credentials | NOT TESTED | Needs the staged object |

The historical `youtube-masters/r11-test/long.mp4` was not used. The Cursor-secrets handoff is withdrawn.

### Manual dispatch

GitHub's documentation states that `workflow_dispatch` "will only trigger a workflow run if the workflow file exists on the default branch" and that the Run workflow button appears only then. The API can dispatch a workflow that has already run once, but a dispatch-only workflow cannot get that first run without another trigger. No push trigger was substituted.

[PR #40](https://github.com/Dphoshoba/sovereign-ai-system/pull/40) therefore proposes a disabled stub on `main`, following EV-OPS-08J-R3 (`439c868a`). That precedent was later dispatched successfully on a candidate branch. The stub has no permissions, environment or secrets. The PR also adds its path to `scripts/vercel-ignore-build.mjs` so that merging skips the application build. Later integration must keep the disabled stub on `main`.

### Staging workflow controls

`.github/workflows/ev-r11-preview-staging.yml` and `lib/youtube/ev-r11/preview-staging.ts` enforce these controls:

- Runs only on `workflow_dispatch` from `cursor/ev-r11-preview-staging-19ea`, started by `Dphoshoba`, on the first attempt, for at most four runs, before the cutoff. The dispatch input must equal the commit being run.
- A first job with no environment confirms that `ev-r11-youtube-staging` exists with the exact settings in section 13. This prevents GitHub from creating an unprotected environment. It also refuses staging configuration stored at repository level.
- The staging job repeats that inspection and confirms that `Dphoshoba` approved this run.
- It refuses executor, YouTube, database and Supabase credentials. Only the three staging values reach the process.
- Fixture traffic is limited to the one fixture key in the Preview bucket. An identical existing object is verified and reused.

### Private transfer

1. The staging runner creates a one-time X25519 key pair and publishes only the public key as a one-day artifact.
2. A cloud agent encrypts the fixture with a fresh AES-256-GCM key and places the ciphertext in the existing private `video-masters` bucket on Preview Supabase.
3. The agent seals that key and a 30-minute download link to the runner's public key. Only this sealed message is placed on the temporary branch `cursor/ev-r11-transfer-reply-19ea`.
4. The runner decrypts in memory and checks size and SHA-256. The agent then deletes the ciphertext and the branch.

The runner holds no Supabase credential, and the Director handles no keys. Encryption is required because the storage CDN was observed serving a signed link after deletion. The cost of this design is that an agent must attend the run. The runner waits 20 minutes for delivery.

| Option considered | Outcome |
| --- | --- |
| Director-generated key pair | Private, but needs key generation on Windows, an extra secret and another round trip |
| Supabase credential in the staging environment | Would expose broad Preview access to the staging job |
| Ciphertext committed to git | Adds 225 MB to public history permanently |
| GitHub release or secret written by the agent | This integration lacks that access |

The rehearsal used the same transfer code from a temporary branch, which has been deleted. Preview storage was confirmed empty afterwards.

## 7. Rehearsal (M29)

The connected rehearsal ran on the GitHub-hosted `ubuntu-24.04` runner. The executor role cannot create jobs or posts, as designed, so on the runner the real queue, claim, reservation and dispatch code ran against session-private copies of the Preview tables inside one transaction that rolled back. Because row-level policies do not apply to those copies, the same rehearsal was also run on the real public tables of the Preview database from an owner session: the owner seeded namespaced rows, `SET LOCAL ROLE ev_r11_executor` ran dispatch under the real policies, and everything rolled back. The approvals in both runs were synthetic, because only the Director can sign a real one.

| Step | Result | Evidence |
| --- | --- | --- |
| Job eligibility | SIMULATED | A job not yet due was skipped |
| Approved manifest validation | VERIFIED | The manifest contract accepted valid fields and refused a missing digest. A forged Director signature was refused. A genuine signed manifest was not available. |
| Exact `publishAt` preservation | SIMULATED | The millisecond `publishAt` matched in the upload call and the stored receipt |
| Atomic claiming under real policies | VERIFIED | Owner-seeded run on the public tables, rolled back |
| Duplicate claim and duplicate dispatch | SIMULATED | Second claimant got `lost_race`. Duplicate media got `reservation_blocked`. |
| Media retrieval from R2 | BLOCKED | Fixture not staged. Local rehearsal of retrieval is SIMULATED. |
| SHA-256 verification | SIMULATED | Dispatch refused tampered bytes with `media_mismatch` |
| YouTube read-only authentication | VERIFIED | The confirmed channel ID fed the dispatch step on the runner |
| Long and Shorts dispatch to simulated upload | SIMULATED | Both reached `scheduled_accepted` through `queuePass` and `dispatch`. The upload port is an in-process function and zero live upload calls were made. |
| Retry | SIMULATED | Bounded retries in the R2 adapter, the YouTube adapter and the executor. The connected calls needed none. |
| Reconciliation | SIMULATED | A lost upload response became `reconcile_required` and was not resubmitted |
| Failure isolation | SIMULATED | A failed job did not stop the next. One blocked provider did not stop the others in the connected run. |
| Temporary cleanup | VERIFIED | No `ev-r11-*` files remained on the runner. No R2 media was downloaded there. |
| Audit evidence | VERIFIED | An audit insert worked under the executor's real policy and rolled back. The run log holds per-check JSON. |
| Operator monitoring | SIMULATED | A simulated processing observation was classified and saved |
| Independence from the Director's laptop | VERIFIED | Run 52501277265 ran on a GitHub-hosted runner with GitHub environment secrets |

## 8. Security and resilience (M30)

"Offline" means `tests/ev-r11/rehearsal.ts` on disposable PostgreSQL. "Preview DB" means `tests/ev-r11/preview-rehearsal.ts`. "Unit" means `tests/ev-r11/ev-r11-preview-verify.test.ts`.

| Case | Result | Test and fail-closed behaviour |
| --- | --- | --- |
| Expired credentials | SIMULATED | Unit `gates on expiry from a variable or a secret` makes no R2 request. Offline `expired storage credentials` and `provider-expired storage credentials`. |
| Missing credentials | VERIFIED | Unit `checks every provider independently` and `entry points fail closed` |
| Incorrect OAuth scopes | SIMULATED | Unit `rejects wider scopes before reading the channel` |
| Incorrect channel identity | SIMULATED | Unit `rejects another channel and reports its ID`. Preview DB `Preview verifier fails closed …`. |
| Wrong environment binding | VERIFIED | Storage test `binds each environment to its own bucket and database`. Unit database cases and `keeps the Preview fixture transfer off Production`. |
| Unapproved media | SIMULATED | Offline `missing, tampered, cross-environment and revoked approvals are refused` |
| SHA-256 mismatch | SIMULATED | Offline `SHA-256 mismatch`. Fixture test `refuses wrong local bytes, conflicts and tampered remote bytes`. |
| Duplicate claims | SIMULATED | Offline `concurrent job claiming yields one upload` and `duplicate execution does not republish` |
| Network interruption | SIMULATED | Offline `retry exhaustion`. Unit `recovers from interruption and fails closed on timeout`. |
| Executor timeout | SIMULATED | Unit `fails closed on timeouts, unverified TLS and leftover media` covers storage, database statement and overall verification timeouts. Offline `abandoned_claim` covers a dead worker. |
| Partial failures | SIMULATED | Offline `interrupted execution holds for review without resubmission`. Unit independence test. |
| Unexpected workflow reruns | VERIFIED | Unit `refuses reruns, other hosts, excess runs and staging credentials` for the Preview gate. Offline duplicate execution for repeated ticks. |
| Production activation attempts | VERIFIED | Storage test `keeps live execution on hold` runs the Production entry point with every enabling setting and gets `activation_on_hold` |
| Unprotected staging environment or tampered transfer | SIMULATED | `ev-r11-preview-staging.test.ts` refuses missing or altered protection, other recipients and altered ciphertext. |
| GitHub job cancellation at `timeout-minutes`, and the live executor's own `rerun_rejected` branch | NOT TESTED | The live gate stops at `activation_on_hold` first, and no connected job was forcibly cancelled |

## 9. Credential lifecycle

### Current limits

- **Google OAuth Testing mode.** An external app in Testing status issues refresh tokens that expire after seven days. The current one expires around 6:13 pm ACDT on 5 January 2027. After that, exchange fails with `invalid_grant`. To renew, repeat consent for the same client with only `youtube.readonly` and replace `YOUTUBE_TOKEN_JSON`.
- **R2 tokens.** Cloudflare fixes the TTL when a token is created. Renewal means creating a replacement, updating the key pair and the matching expiry value together, verifying, then revoking the old token. The recorded expiry is an application gate and should be at or before the TTL set in Cloudflare.

### Proposal, not activated

1. Keep a register with no secret values: name, environment, owner, scope, issue date, expiry date.
2. Production executor R2 token: 90-day TTL, replaced 14 days before expiry with an overlap of at most one day. Staging tokens: issued per staging session for one day and revoked afterwards.
3. The live executor already fails closed on expiry. Add a warning 14 days ahead through the existing audit trail.
4. For unattended YouTube use, move consent out of Testing only by a separate Director decision and without adding scopes. Even then Google can revoke a refresh token, for example after six months unused, so monitor `invalid_grant` and re-consent yearly.
5. Store `EV_R11_DATABASE_URL` with no query parameters and the expiry as a variable, which is the only form the live executor reads. Rotate the role password every 90 days and consider `VALID UNTIL`.
6. Restrict every secret-bearing environment to one exact branch. Prove write denial for each new read token before use.

### Revoking superseded Preview credentials

The superseded write-capable Preview token and the staging token can be revoked without affecting unrelated systems, on this evidence:

- No code on `main` references R2 credentials or the R2 endpoint. The only consumers of the `EV_R11_R2_*` names are the EV-R11 workflows on this candidate.
- No `EV_R11_R2_*`, YouTube or database secret checked by the rehearsal exists at repository level, and `ev-r11-youtube-production` does not exist.
- The executor now works with the replacement, and Production R2 tokens have not been provisioned by this programme.

Cloudflare token usage and Vercel settings were not visible. Before revoking, confirm in Cloudflare that the token is limited to `ev-preview-youtube-masters`. If the earlier value was an account-wide token that other systems use, replace it there first.

## 10. How to repeat the verification

Offline, from the repository root:

```
npm ci --ignore-scripts
npm ci --prefix tests/ev09/pg --ignore-scripts
node_modules/.bin/vitest run tests/ev-r11
bash tests/ev-r11/run-rehearsal.sh
```

Owner-assisted Preview database rehearsal: `node_modules/.bin/tsx tests/ev-r11/preview-owner-rehearsal.ts` with `EV_PREVIEW_DATABASE_URL` set.

Connected: change the last line of `ops/ev-r11/preview-verify.trigger` and push that commit to `cursor/ev-r11-preview-verify-19ea`. No other branch or file triggers it. GitHub reruns are rejected. The workflow stops after run number 8, leaving two runs, and at 10:30 am ACDT on 4 January 2027. Each run sends one denial-only HEAD to the Production bucket.

## 11. Outstanding blockers

1. Manual dispatch needs the stub in PR #40 on `main`.
2. `ev-r11-youtube-staging` and its credentials are not provisioned.
3. The fixture must be staged and then retrieved in one more connected run.
4. Production still needs the items in sections 16 and 19 of `docs/operations/EV-R11-R2-YOUTUBE.md`.

## 12. Decisions, rollback and recovery

Preview: **NOT READY**. Production: **NO-GO / HOLD**.

- Now: leave `R11_LIVE_ACTIVATION` false and the executor workflow disabled. `gh workflow disable ev-r11-preview-verify.yml` stops further connected runs.
- Staging: reject the pending approval, or disable `ev-r11-preview-staging.yml` and delete `ev-r11-youtube-staging`. Reverting PR #40 removes dispatch registration.
- R2: revoke the affected token in Cloudflare. The fixture can be deleted in the Cloudflare dashboard.
- Database: nothing to undo. On suspected compromise, run `ALTER ROLE ev_r11_executor NOLOGIN` on `emmzoeeaznhpwevqprkn`.
- YouTube: remove access for `ev-r11-youtube-preview` in the Google account's third-party connections and delete `YOUTUBE_TOKEN_JSON`.

## 13. Director provisioning request

Complete these steps before 10:30 am ACDT on 4 January 2027. Never put secret values in chat.

**1. Decide on PR #40.** To allow manual dispatch, approve and merge [PR #40](https://github.com/Dphoshoba/sovereign-ai-system/pull/40). Declining leaves staging blocked.

**2. Create the environment.** In Settings, Environments, New environment, create `ev-r11-youtube-staging`:

| Setting | Value |
| --- | --- |
| Required reviewers | On, with only `Dphoshoba` |
| Prevent self-review | Off, because you start and approve the run |
| Wait timer | Off |
| Allow administrators to bypass configured protection rules | Off |
| Deployment branches and tags | Selected branches and tags, one Branch rule named exactly `cursor/ev-r11-preview-staging-19ea` |

Required reviewers are available because this repository is public. Save the protection rules. Add nothing else to this environment.

**3. Prepare the staging token.** Use `EV-R11-Preview-Staging-RW-V2` if at least two hours remain. Otherwise create a replacement now: Object Read & Write, only `ev-preview-youtube-masters`, one-day TTL.

**4. Add the credential contract** inside `ev-r11-youtube-staging`, not at repository level and not in `ev-r11-youtube-preview`:

| Name | Kind | Format |
| --- | --- | --- |
| `EV_R11_R2_STAGING_ACCESS_KEY_ID` | Environment secret | Cloudflare Access Key ID, 32 characters |
| `EV_R11_R2_STAGING_SECRET_ACCESS_KEY` | Environment secret | Cloudflare Secret Access Key, 64 characters |
| `EV_R11_R2_STAGING_EXPIRES_AT` | Environment variable | UTC `YYYY-MM-DDTHH:MM:SSZ`, at or before the token's expiry, between 30 minutes and 48 hours ahead |

In PowerShell, `[DateTime]::UtcNow.AddHours(12).ToString("yyyy-MM-ddTHH:mm:ssZ")` prints a cutoff 12 hours ahead.

**5. Start the transfer.** Tell the coordinator "ready to stage the EV-R11 fixture" and wait for confirmation that the sender is listening. The agent runs this from `cursor/ev-r11-preview-staging-19ea` and waits up to an hour:

```
npm ci --ignore-scripts --no-audit --no-fund
node_modules/.bin/tsx ops/ev-r11/send-fixture.ts /cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/media/ev-r11
```

**6. Dispatch.** Open Actions, **EV-R11 Preview staging**, Run workflow. Select branch `cursor/ev-r11-preview-staging-19ea`. For `reviewed_revision` enter the full 40-character SHA at the head of that branch, which the coordinator supplies. When the run waits, choose Review deployments, select `ev-r11-youtube-staging` and approve. Start a new dispatch if a retry is needed, because reruns are rejected.

**7. Verify.** After staging succeeds, the agent starts one connected verification run.

**8. Clean up.** The staging job deletes the 1-byte probe object under `youtube-masters/r11-preview-write-probe-` after verifying the fixture, and the agent removes the transfer ciphertext. If the log shows a `probeCleanup` failure, delete that object in the Cloudflare dashboard. Then you:

1. Delete the two staging secrets and the variable, or the whole `ev-r11-youtube-staging` environment.
2. Revoke the staging token and the superseded Preview token in Cloudflare, after the check in section 9.

Keep the executor credential until verification has finished. Integration with `main`, the lifecycle proposal and any Production step remain separate decisions.
