# EV-R11: M26 to M32 Director acceptance report

Authority: David George, Director, Echoes & Visions
Status authorised: connected Preview verification
Recorded: 29 December 2026. All times are ACDT (Adelaide).

| Decision | Result |
| --- | --- |
| Overall acceptance classification | **BLOCKED** |
| Preview readiness | **NOT READY** |
| Production readiness recommendation | **NO-GO / HOLD** |

Each result is VERIFIED, SIMULATED, BLOCKED or NOT TESTED. VERIFIED means an observed result or a passing test of the real code. SIMULATED means the real code ran against simulated providers or inputs. BLOCKED means an external precondition failed or is missing. Director provisioning statements count as VERIFIED only where a check below passed.

## 1. Executive summary

Connected verification ran on a GitHub-hosted runner using the secrets in `ev-r11-youtube-preview` ([run 52480837155](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52480837155), 6:53 pm ACDT). It did not use the Director's laptop.

- **YouTube passed.** The separate Preview client exchanged its refresh token, held exactly the read-only scope, and identified The Automation Architect.
- **The Preview database passed.** `ev_r11_executor` logged in over verified TLS with the expected grants. Claims, locks and reservations were exercised and rolled back. Long and Shorts were dispatched to a simulated upload.
- **R2 failed a security check.** The credential stored as the executor's read-only token successfully wrote an object to `ev-preview-youtube-masters`. Either this token has write permission or the staging token was stored under the read names. The probe left one 1-byte object in that bucket.
- `EV_R11_R2_READ_EXPIRES_AT` is not set, the GitHub environment has no branch restriction, and the Preview fixture is not staged.
- The earlier runbook said to keep staging credentials out of the executor environment but named no staging worker. The fixture bytes also existed only on one temporary machine. The bytes are now preserved in the private Project store, and section 6 defines the handoff.

## 2. Milestone results

| Milestone | Result | Basis |
| --- | --- | --- |
| M26 Repository and configuration reconciliation | BLOCKED | Repository, PRs, secret presence and the URL contract are verified. No expiry date is recorded and the environment has no branch restriction. |
| M27 Connected credential verification | BLOCKED | YouTube and database passed. The R2 write-denial check failed. |
| M28 Preview media staging | BLOCKED | Fixture bytes verified and preserved. Staging needs the handoff in section 6. |
| M29 End-to-end connected rehearsal | BLOCKED | Database, YouTube identity and simulated dispatch ran on the runner. Retrieval from R2 is missing. |
| M30 Security and resilience | SIMULATED | Every case has an automated test (section 8). The connected R2 write-denial failure is counted in M27. |
| M31 CI and release readiness | VERIFIED | Required local tests passed. GitHub Actions links are in section 3. |
| M32 Director acceptance package | VERIFIED | This record. |

## 3. Branches, pull requests and CI

| Item | Value |
| --- | --- |
| Release candidate branch | `cursor/ev-r11-r2-youtube-19ea` |
| Candidate code commit | `2bc21a0891eead690e2d9d52bc276428bf616949`. Later commits on this candidate change documentation only. |
| Connected verification branch | `cursor/ev-r11-preview-verify-19ea`, run 52480837155 at `2bc21a08` |
| PR #38 head when work resumed | `9c05380efca9cc426278c98151301ab6e9966628`, matching the last known head |

| PR | Base | Result | Status |
| --- | --- | --- | --- |
| [#38](https://github.com/Dphoshoba/sovereign-ai-system/pull/38) | `cursor/ev-ops-08k-auth-fail-closed-f259` | VERIFIED | Draft, no conflict with its base |
| [#39](https://github.com/Dphoshoba/sovereign-ai-system/pull/39) at `e3b98133bb3d6b08ca8da600641ae3e1e135d11c` | `cursor/ev-ops-08a-foundation-aeb7` | VERIFIED | Draft, clean. Unchanged successor to #29. |
| [#29](https://github.com/Dphoshoba/sovereign-ai-system/pull/29) at `d8c61845` | `cursor/ev-ops-08a-foundation-aeb7` | BLOCKED | Known editorial failure from the enabled workflow. Left untouched because #39 replaces it. |
| [#26](https://github.com/Dphoshoba/sovereign-ai-system/pull/26), [#30](https://github.com/Dphoshoba/sovereign-ai-system/pull/30) | Upstream in the stack | VERIFIED | Draft, clean |

Integrating this lineage with `main` (`1fdf95b2`) has one add/add conflict in `.github/workflows/ev-ops-youtube-auth-verify.yml`. Neither PR #38 nor #39 conflicts with its own base. Resolving the conflict now would pull 80 unrelated `main` commits into the stack, so it stays with the integration step. The planned resolution keeps the 08K disabled, fail-closed workflow.

| Run | Commit | Result | Outcome |
| --- | --- | --- | --- |
| [52479366377](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52479366377) connected verification | `50ca3287` | BLOCKED | Stopped at `database_binding_rejected`. Duplicate run 52479369383 on PR #38 failed the same way. |
| [52480837155](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52480837155) connected verification | `2bc21a08` | BLOCKED | Evidence in section 5. Exited non-zero by design. |
| [52479376511](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52479376511) EV-R11 offline CI | `50ca3287` | VERIFIED | Passed |
| [52479369402](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52479369402) editorial CI | `50ca3287` | VERIFIED | Passed |
| [52370872112](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52370872112) editorial CI, PR #39 | `e3b98133` | VERIFIED | Passed |
| [PR #38 checks](https://github.com/Dphoshoba/sovereign-ai-system/pull/38/checks) for the final candidate | Head of PR #38 | NOT TESTED | This file is committed before those runs start. Their outcome is on the linked checks page. |

Local results: 77 of 77 EV-R11 unit tests, 21 of 21 PostgreSQL rehearsal checks, and lint of `lib/youtube/ev-r11`, `ops/ev-r11` and `tests/ev-r11`, which `.github/workflows/ev-r11-verify.yml` already covers. On `50ca3287`, outside the required CI subset, 1692 editorial tests passed and two unrelated suites failed: one needs Docker, which this machine lacks, and one fetches live scripture and received no evidence. Vercel cancelled its build on the EV-R11 pushes through the ignored build step.

## 4. Configuration (M26)

| Check | Result | Evidence |
| --- | --- | --- |
| Five executor secrets present | VERIFIED | Confirmed by name inside the workflow: `EV_R11_R2_READ_ACCESS_KEY_ID`, `EV_R11_R2_READ_SECRET_ACCESS_KEY`, `EV_R11_DATABASE_URL`, `YOUTUBE_OAUTH_CLIENT_JSON`, `YOUTUBE_TOKEN_JSON` |
| Staging names absent from the executor environment | VERIFIED | A separate step checked presence as a boolean, without receiving values. This is the placement section 17 of the runbook asked for. |
| `EV_R11_R2_READ_EXPIRES_AT` | BLOCKED | Absent as both a variable and a secret |
| `EV_R11_EXECUTOR_ENABLED` | VERIFIED | Unset, so the live executor stays disabled |
| Live activation disabled | VERIFIED | `R11_LIVE_ACTIVATION` is false for both environments and the executor workflow keeps `if: ${{ false }}`. `ev-r11-youtube-production` does not exist. |
| Environment branch restriction | BLOCKED | `ev-r11-youtube-preview` has no deployment branch policy and no protection rules. Any branch in this repository can run a workflow that reads these secrets. |

### Credential expiry dates

| Credential | Result | Expiry |
| --- | --- | --- |
| YouTube Preview refresh token | VERIFIED | Google reported 602420 seconds left at 6:53 pm on 29 Dec 2026, so about 6:13 pm ACDT on 5 Jan 2027 |
| R2 executor token | BLOCKED | Not recorded anywhere |
| R2 staging token | NOT TESTED | Not available to any worker |
| `ev_r11_executor` database role | VERIFIED | No `VALID UNTIL` is set, so the password does not expire |

### Branch policy to set

In repository Settings, Environments, `ev-r11-youtube-preview`, Deployment branches and tags, choose **Selected branches and tags** and add one branch rule named exactly `cursor/ev-r11-preview-verify-19ea`, with no wildcard and no tag rule. Equivalent commands:

```
gh api -X PUT repos/Dphoshoba/sovereign-ai-system/environments/ev-r11-youtube-preview \
  --input - <<< '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}'
gh api -X POST repos/Dphoshoba/sovereign-ai-system/environments/ev-r11-youtube-preview/deployment-branch-policies \
  -f name=cursor/ev-r11-preview-verify-19ea -f type=branch
```

### Database URL contract

`parseDatabaseTarget` in `lib/youtube/ev-r11/credentials.ts` prohibits every query parameter and remains unchanged for the live executor. The contract for GitHub-hosted runners is:

`postgresql://ev_r11_executor.emmzoeeaznhpwevqprkn:<percent-encoded password>@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres`

The stored URL ended in `?sslmode=require`. Everything else matched exactly. `resolvePreviewDatabase` reports a fixed reason code for each broken rule and never prints values.

**Engineering judgement.** For Preview verification only, one exact trailing `?sslmode=require`, `verify-ca` or `verify-full` is accepted. The parameter is removed and the rest must pass the unchanged strict parser, so project, role, host and port 5432 still apply. `pg` receives separate connection fields and always uses the pinned Supabase CA with `rejectUnauthorized: true`. Accepting this does not affect the live executor. Any other parameter, any weaker `sslmode` such as `disable` or `prefer`, and any repeated parameter is refused.

## 5. Connected verification evidence (M27)

Source: [run 52480837155](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52480837155). Rows marked "probe" ran without a recorded expiry, inside a 60-second limit. The expiry-gated executor reader was not opened.

### Cloudflare R2

| Check | Result | Evidence |
| --- | --- | --- |
| Bucket and endpoint (probe) | VERIFIED | Authenticated `list-type=2&max-keys=1` on `https://0d9bf0488e8094702dd0d4d49466eada.r2.cloudflarestorage.com` returned the listing for `ev-preview-youtube-masters`. The bucket was empty. |
| Unsigned access refused (probe) | VERIFIED | HTTP 400 on the S3 endpoint |
| r2.dev and custom public domains off | NOT TESTED | Needs Cloudflare account access |
| Executor write denied (probe) | BLOCKED | After the successful read, a create-only 1-byte PUT returned **HTTP 200**. Only 403 counts as denial. The object is at `youtube-masters/r11-preview-write-probe-<12 hex>/shorts.mp4`. |
| Staging and executor tokens are different | BLOCKED | Depends on an executor token that cannot write |
| Expiry enforcement | BLOCKED | No expiry recorded |
| Access to Production media denied at the provider | NOT TESTED | `ev-youtube-masters-prod` was deliberately not contacted |
| Access to Production media refused in code | VERIFIED | The verifier is fixed to the Preview bucket, and fixture transfer refuses the Production bucket |

### Supabase Preview `emmzoeeaznhpwevqprkn`

| Check | Result | Evidence |
| --- | --- | --- |
| Executor login | VERIFIED | Session pooler, port 5432, `current_user` and `session_user` both `ev_r11_executor` |
| TLS | VERIFIED | Pinned CA `807025AD…CAFA`, certificate authorised. Connecting without that CA was refused with `SELF_SIGNED_CERT_IN_CHAIN`. |
| Least privilege | VERIFIED | Only `AiJob` SELECT/INSERT/UPDATE, `YouTubePost` SELECT/UPDATE and `OperationalEvent` INSERT. Six policies. No other table access. Job insert, review insert and delete were refused live. |
| Schema and indexes | VERIFIED | `claimedBy`, `claimedAt`, `AiJob_claimedBy_idx` and primary keys present. No migration applied. |
| Concurrency | VERIFIED | A second session was refused the advisory lock, then admitted after release. A concurrent insert of the same reservation blocked. |
| No leftovers | VERIFIED | Afterwards: 0 executor jobs or reservations, 0 `YouTubePost` rows, 0 EV-R11 audit rows |
| Production database isolated | VERIFIED | Both parsers refuse `kqptdgbttfuqkzxzbazw` for Preview. It was not contacted. |

### YouTube

| Check | Result | Evidence |
| --- | --- | --- |
| Parser compatibility and separate client | VERIFIED | `installed` client JSON, `project_id` `ev-r11-youtube-preview`, not the live publication client or its project |
| Refresh-token exchange | VERIFIED | Succeeded on the first attempt |
| Exact scope | VERIFIED | Only `https://www.googleapis.com/auth/youtube.readonly` |
| Channel identity | VERIFIED | `UCmbd1bGgHpnV7RNXd6qG5hg`, The Automation Architect, `@automationarchitectlab` |
| No upload, change, deletion or publication | VERIFIED | The transport permits only `POST` to the token endpoint and `GET` to `channels?part=snippet&mine=true` |

## 6. Media integrity and staging handoff (M28)

| Check | Result | Evidence |
| --- | --- | --- |
| Local bytes recomputed | VERIFIED | 225894587 bytes, SHA-256 `6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71` |
| Classification | VERIFIED | `PREVIEW_TEST_ONLY`. `validateApprovedBaseline` refuses the key and the digest. |
| Durable private copy | VERIFIED | Joining the stored parts reproduces the recorded digest |
| Object present in R2 | BLOCKED | Authenticated HEAD returned 404 |
| Create-only staging, reuse and overwrite refusal | SIMULATED | `tests/ev-r11/ev-r11-preview-fixture.test.ts` |
| Connected staging and remote integrity | BLOCKED | Needs the handoff below |
| Retrieval with executor credentials | NOT TESTED | Needs a staged object and a recorded expiry |
| Staging credentials absent from executor environment | VERIFIED | See section 4. The R2 finding in section 5 leaves open whether a write-capable token sits under the read names. |

The historical `youtube-masters/r11-test/long.mp4` was not used.

### Handoff: the Cursor cloud agent is the one-time staging worker

The fixture is in this Project's private store at `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/media/ev-r11/`. The store refused a single 225 MB file, so it is held as five consecutive parts with per-part hashes. A cloud agent in this Project can read that folder, so the staging credential goes there briefly and the bytes move only over authenticated HTTPS to the private bucket. A separate GitHub environment would need another way to receive 225 MB privately, and a presigned grant would still need a private delivery channel inside its 15-minute limit.

What the Director does:

1. In Cloudflare, replace the executor token as described in section 13. Create a new staging token with **Object Read & Write**, limited to `ev-preview-youtube-masters`, with a TTL of one day.
2. In the Cursor Dashboard, under Cloud Agents secrets, add three secrets for `Dphoshoba/sovereign-ai-system`: `EV_R11_R2_STAGING_ACCESS_KEY_ID`, `EV_R11_R2_STAGING_SECRET_ACCESS_KEY` and `EV_R11_R2_STAGING_EXPIRES_AT` (the token's expiry in ISO-8601 form, `YYYY-MM-DDTHH:MM:SSZ`).
3. Tell the coordinator "stage the EV-R11 Preview fixture". Do not put values in chat.
4. After the coordinator confirms staging, revoke that staging token in Cloudflare and delete the three Cursor secrets.

What the fresh agent does, from `cursor/ev-r11-preview-verify-19ea`:

```
npm ci --ignore-scripts --no-audit --no-fund
node_modules/.bin/tsx ops/ev-r11/preview-stage-fixture.ts preview \
  /cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/media/ev-r11
```

The tool joins the parts, checks size and SHA-256 before contacting R2, refuses any executor credential in its environment, writes once with `If-None-Match: *` and the required metadata, then reads the object back and verifies it. If an identical object already exists it is verified and reused, and `--already-staged` performs that check without local bytes. An upload through the Cloudflare dashboard or a plain `aws s3 cp` lacks the required metadata and would be refused as a conflict.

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
| Independence from the Director's laptop | VERIFIED | Run 52480837155 ran on a GitHub-hosted runner with GitHub environment secrets |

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
| GitHub job cancellation at `timeout-minutes`, and the live executor's own `rerun_rejected` branch | NOT TESTED | The live gate stops at `activation_on_hold` first, and no connected job was forcibly cancelled |

## 9. Credential lifecycle

### Current limits

- **Google OAuth Testing mode.** An external app in Testing status issues refresh tokens that expire after seven days. The current one expires around 6:13 pm ACDT on 5 January 2027. After that, exchange fails with `invalid_grant`. To renew, repeat consent for the same client with only `youtube.readonly` and replace `YOUTUBE_TOKEN_JSON`.
- **R2 tokens.** Cloudflare fixes the TTL when a token is created. Renewal means creating a replacement, updating the key pair and the matching expiry value together, verifying, then revoking the old token. The recorded expiry is an application gate, so it must match the TTL set in Cloudflare.

### Proposal, not activated

1. Keep a register with no secret values: name, environment, owner, scope, issue date, expiry date.
2. Production executor R2 token: 90-day TTL, replaced 14 days before expiry with an overlap of at most one day. Staging tokens: issued per staging session for one day and revoked afterwards.
3. The live executor already fails closed on expiry. Add a warning 14 days ahead through the existing audit trail.
4. For unattended YouTube use, move consent out of Testing only by a separate Director decision and without adding scopes. Even then Google can revoke a refresh token, for example after six months unused, so monitor `invalid_grant` and re-consent yearly.
5. Store `EV_R11_DATABASE_URL` with no query parameters. Rotate the role password every 90 days and consider `VALID UNTIL`.
6. Restrict every secret-bearing environment to one exact branch. Prove write denial for each new read token before use.

## 10. How to repeat the verification

Offline, from the repository root:

```
npm ci --ignore-scripts
npm ci --prefix tests/ev09/pg --ignore-scripts
node_modules/.bin/vitest run tests/ev-r11
bash tests/ev-r11/run-rehearsal.sh
```

Owner-assisted Preview database rehearsal: `node_modules/.bin/tsx tests/ev-r11/preview-owner-rehearsal.ts` with `EV_PREVIEW_DATABASE_URL` set.

Connected: change the last line of `ops/ev-r11/preview-verify.trigger` and push that commit to `cursor/ev-r11-preview-verify-19ea`. No other branch or file triggers it. GitHub reruns are rejected. The workflow stops after run number 8, leaving five runs, and at 10:30 am ACDT on 6 January 2027.

## 11. Outstanding blockers

1. The R2 credential under the executor read names can write.
2. `EV_R11_R2_READ_EXPIRES_AT` is not recorded.
3. `ev-r11-youtube-preview` accepts workflows from any branch.
4. The fixture awaits the staging handoff in section 6, followed by executor retrieval.
5. Production still needs the items in sections 16 and 19 of `docs/operations/EV-R11-R2-YOUTUBE.md`.

## 12. Decisions, rollback and recovery

Preview: **NOT READY**. Production: **NO-GO / HOLD**.

- Now: leave `R11_LIVE_ACTIVATION` false and the executor workflow disabled. `gh workflow disable ev-r11-preview-verify.yml` stops further connected runs, and reverting commits from `9c05380e` onward restores the previous candidate.
- R2: revoke the write-capable token after its replacement works, and delete the single probe object under `youtube-masters/r11-preview-write-probe-`. The verifier has no delete operation. Before the replacement is in place, another connected run would add one more such object.
- Database: nothing to undo. On suspected compromise, run `ALTER ROLE ev_r11_executor NOLOGIN` on `emmzoeeaznhpwevqprkn`.
- YouTube: remove access for `ev-r11-youtube-preview` in the Google account's third-party connections and delete `YOUTUBE_TOKEN_JSON`.

## 13. Remaining Director decisions

1. **Replace the R2 executor credential.** Confirm that the tokens were not swapped. Otherwise create an **Object Read only** token limited to `ev-preview-youtube-masters` with a fixed TTL. Update `EV_R11_R2_READ_ACCESS_KEY_ID` and `EV_R11_R2_READ_SECRET_ACCESS_KEY` in `ev-r11-youtube-preview`.
2. **Record its expiry** as the environment variable `EV_R11_R2_READ_EXPIRES_AT`, for example `2027-03-29T00:00:00Z`.
3. **Apply the branch policy** in section 4. Confirm in Cloudflare that public access and custom domains are off for `ev-preview-youtube-masters`.
4. **Approve the staging handoff** in section 6 and complete its four steps.
5. **Optionally** remove `?sslmode=require` from `EV_R11_DATABASE_URL` and add `EV_R11_EXECUTOR_ENABLED=0`. Neither blocks the next Preview run.
6. **Authorise one more connected run** before 6:13 pm ACDT on 5 January 2027, then accept or reject Preview certification.
7. **Decide on the lifecycle proposal** in section 9 when convenient. Integration with `main` and any Production step remain separate, later decisions.
