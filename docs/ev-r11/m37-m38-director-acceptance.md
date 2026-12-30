# EV-R11: M37 to M38 Director acceptance report

Authority: David George, Director, Echoes & Visions
Status authorised: complete M37 and M38 after successful staging
Recorded: 30 December 2026. All times are ACDT (Adelaide).

This record supersedes the blocked Preview findings in `m26-m32-director-acceptance.md`. That earlier file stays as the history of the blocked state. Production remains **NO-GO / HOLD**.

| Decision | Result |
| --- | --- |
| Overall acceptance classification | **VERIFIED** for the connected Preview scope in this record |
| Preview readiness | **READY** for that scope |
| Production readiness recommendation | **NO-GO / HOLD** |
| Outstanding Director action | Credential cleanup in section 6, after the pre-revocation check |

Each result is VERIFIED, SIMULATED, BLOCKED or NOT TESTED. VERIFIED means an observed result or a passing test of the real code. SIMULATED means the real code ran against simulated providers or inputs. Statements from the Director that no check observed are labelled Director-confirmed and classified NOT TESTED.

## 1. Executive summary

Staging run [52695060274](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52695060274) succeeded on reviewed commit `d18a07b0b66edddfe8ed0ce6a973e8d43b97c4ae`. Connected verification run [52695684684](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52695684684) then succeeded. No later verification run was started.

- The fixture `youtube-masters/r11-preview-fixture/long.mp4` is in `ev-preview-youtube-masters`: 225894587 bytes, SHA-256 `6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71`.
- The restricted executor credential retrieved those bytes and matched the digest.
- A write with that credential was refused with HTTP 403. One denial-only HEAD on the Production bucket was refused with HTTP 403. Production database `kqptdgbttfuqkzxzbazw` was not contacted.
- Long and Shorts dispatch reached a simulated upload. Live upload calls: 0.
- Temporary transfer ciphertext, the reply branch and the earlier 1-byte write probe are gone. Preview `video-masters` is empty.
- One staging attempt and one verification run remain unused.
- Director cleanup of the staging secrets and staging tokens is still required. The executor read-only token stays in place.

## 2. Milestone results

| Milestone | Result | Basis |
| --- | --- | --- |
| M36 Connected staging | VERIFIED | Run 52695060274 |
| M37 Final connected verification | VERIFIED | Run 52695684684. Dispatch and expiry enforcement are labelled SIMULATED where the run did so. |
| M38 Cleanup and acceptance | VERIFIED | Transfer resources and the probe were removed. Director credential cleanup is still open. |

## 3. Runs

| Run | Commit | Time on 30 Dec | Result |
| --- | --- | --- | --- |
| [52653849621](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52653849621) EV-R11 CI | `d18a07b0` | 11:51 am | VERIFIED. Editorial CI [52653840126](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52653840126) and [52653840769](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52653840769) also passed. |
| [52695060274](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52695060274) staging attempt 3 | `d18a07b0` | 4:59 pm to 5:03 pm | VERIFIED. Both jobs passed. Duration 3 minutes 40 seconds. `Dphoshoba` started and approved it. |
| [52695684684](https://github.com/Dphoshoba/sovereign-ai-system/actions/runs/52695684684) verification run 7 | `7ee5d509` | 5:04 pm to 5:05 pm | VERIFIED. `ok: true`. No check blocked. |

The verification branch head is `d5bbb749` plus the trigger line. The verifier files on that head are the same as on `d18a07b0`. The diagnostic commit changed only staging code, its tests and the release manifest.

Staging attempts used: 3 of 4. Verification runs used: 7 of 8. The unused staging attempt and the unused verification run were left unused.

## 4. M37 evidence

### Staging artifact and fixture

The staging job logged:

`{"bucket":"ev-preview-youtube-masters","objectKey":"youtube-masters/r11-preview-fixture/long.mp4","sha256":"6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71","byteLength":225894587,"reused":false,"publication":"prohibited","probeCleanup":{"removed":1}}`

The recorded staging cutoff in that job was `2026-12-30T14:23:36Z`, which is 12:53:36 am ACDT on 31 December. One evidence artifact was produced: the 267-byte public transfer key `ev-r11-transfer-request`. It expires at 5:02 pm ACDT on 31 December. The private key was removed on the runner. The artifact cannot decrypt the fixture.

| Check | Result | Evidence |
| --- | --- | --- |
| Environment protection | VERIFIED | Preflight logged `environment_protected`. Approval state `approved` by `Dphoshoba`. |
| Fixture staged new | VERIFIED | `reused: false`, size and SHA-256 match the approved record |
| Probe cleanup | VERIFIED | `probeCleanup.removed` is 1 |
| Publication | VERIFIED | Logged `prohibited`. The fixture remains `PREVIEW_TEST_ONLY`. |
| Runner cleanup | VERIFIED | The temporary-file step succeeded |

### Connected verification

Source: the job log of run 52695684684. Every check below was observed in that log.

| Check | Result | Evidence |
| --- | --- | --- |
| Gate | VERIFIED | Live activation disabled, staging credentials absent, first attempt |
| Executor secrets present by name | VERIFIED | The five executor names were present. Values were not logged. |
| Fixture present | VERIFIED | Authenticated HEAD returned 200 |
| Retrieval with the executor read-only credential | VERIFIED | 225894587 bytes, SHA-256 `6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71` |
| Executor write denied | VERIFIED | HTTP 403 `AccessDenied` |
| Production bucket isolated | VERIFIED | One HEAD on `ev-youtube-masters-prod` returned HTTP 403. No object content was requested. |
| Unsigned access refused | VERIFIED | HTTP 400 `InvalidArgument` |
| Executor expiry recorded | VERIFIED | `2027-01-04T00:00:00Z`, matching the Director cutoff of 10:30 am ACDT on 4 January |
| Expiry enforcement | SIMULATED | The reader refused at the recorded cutoff and sent 0 requests |
| Database login, TLS, grants and schema | VERIFIED | `ev_r11_executor` on Preview `emmzoeeaznhpwevqprkn`, pinned CA, expected grants |
| Locking and concurrency | VERIFIED | A second session was excluded from the advisory lock, then admitted. Reservation, denial, concurrency and audit checks rolled back. |
| Production database refused | VERIFIED | The parser refuses a cross-environment binding. Production was not contacted. |
| YouTube read-only identity | VERIFIED | Scope `youtube.readonly`, channel `UCmbd1bGgHpnV7RNXd6qG5hg`. Google reported 522488 seconds left, so about 6:13 pm ACDT on 5 January 2027. |
| Long and Shorts dispatch | SIMULATED | Both reached a simulated upload. Tables were session copies and rolled back. Identity was the connected read-only channel. Media was synthetic. Live upload calls: 0. |
| Temporary cleanup | VERIFIED | No temporary media remained on the runner |
| Independence from the Director's laptop | VERIFIED | Both runs used GitHub-hosted `ubuntu-24.04` runners and GitHub environment secrets. The laptop was used only to create and store the staging credential. |

An owner session then repeated the database grants, the advisory lock, the exercised grants, and dispatch on session copies and under row-level security. Every change rolled back. Live upload calls: 0. A later read-only check found 0 leftover executor jobs, 0 rehearsal `YouTubePost` rows, 0 EV-R11 audit rows and 0 advisory locks.

## 5. M38 cleanup already done

| Item | Result | Evidence |
| --- | --- | --- |
| Transfer ciphertext removed | VERIFIED | The sender logged `transfer_cleaned_up`. Preview `video-masters` listed 0 objects, and `storage.objects` returned no rows. |
| Reply branch removed | VERIFIED | `cursor/ev-r11-transfer-reply-19ea` returned HTTP 404 |
| Probe object removed | VERIFIED | Staging logged `probeCleanup.removed` 1. The bucket was not listed again, because that needs a staging or executor credential. |
| Sender stopped | VERIFIED | No sender process remained |
| Fixture retained | VERIFIED | Retrieval in run 52695684684 still matched the recorded digest. The fixture stays in the private Preview bucket for later authorised Preview checks. It is not a publication master. |
| Public transfer artifact | VERIFIED as harmless | The artifact holds only the one-time public key and expires at 5:02 pm ACDT on 31 December. No action is required. |

## 6. Credential revocation and cleanup checklist

Do these steps after reading this record. Never put secret values in chat. Leave the executor token and the Preview executor environment in place.

**Keep**

| Item | Why |
| --- | --- |
| Cloudflare token `EV-R11-Preview-Executor-RO-V2` | Verified read-only Preview credential. Binding cutoff 10:30 am ACDT on 4 January 2027. |
| GitHub environment `ev-r11-youtube-preview` and its executor secrets | Needed for any later authorised Preview verification. One verification run remains, and this record does not use it. |
| Preview database role `ev_r11_executor` on `emmzoeeaznhpwevqprkn` | Connected verification used it. |
| YouTube Preview client and `YOUTUBE_TOKEN_JSON` | Read-only channel check. Refresh token lasts until about 6:13 pm ACDT on 5 January 2027. |
| Fixture object `youtube-masters/r11-preview-fixture/long.mp4` | Staged Preview test object. Publication remains prohibited. |

**Remove after the check below**

The operational staging cutoff is 12:53:36 am ACDT on 31 December. After that time the staging job refuses the stored expiry even if the secrets remain. Removal should still happen, so the write credential is not left in GitHub or Cloudflare.

1. In Cloudflare account `0d9bf0488e8094702dd0d4d49466eada`, open R2 API tokens. Confirm that `EV-R11-Preview-Staging-RW-V3` is limited to Object Read & Write on `ev-preview-youtube-masters` only. Confirm the same bucket limit for `EV-R11-Preview-Staging-RW-V2` and for any earlier write-capable Preview token that is still listed. If a token is broader than that bucket, stop and report before revoking it.
2. Revoke `EV-R11-Preview-Staging-RW-V3`.
3. Revoke `EV-R11-Preview-Staging-RW-V2` if it is still listed. Its earlier refusal does not prove that Cloudflare has already revoked it.
4. Revoke any earlier write-capable Preview token that is still listed and limited to `ev-preview-youtube-masters`.
5. In GitHub, open environment `ev-r11-youtube-staging`. Delete secrets `EV_R11_R2_STAGING_ACCESS_KEY_ID` and `EV_R11_R2_STAGING_SECRET_ACCESS_KEY`, and delete variable `EV_R11_R2_STAGING_EXPIRES_AT`. Deleting the whole environment is also sufficient. This integration cannot read those names: the API returned HTTP 403.
6. Do not delete `ev-r11-youtube-preview`, the executor secrets, or `EV-R11-Preview-Executor-RO-V2`.
7. Do not dispatch the remaining staging attempt or start verification run 8 unless a later instruction authorises it.

No code on `main` uses these R2 names. Production R2 tokens were not created by this programme.

## 7. Outstanding items

1. Director cleanup in section 6.
2. A genuine Director-signed manifest and a real scheduled publication have not been rehearsed.
3. Production prerequisites are listed in the separate integration and Production readiness proposal held for Director approval. None of those steps is authorised now.

## 8. Decisions

Preview: **READY** for the connected scope verified here. Production: **NO-GO / HOLD**.

Leave `R11_LIVE_ACTIVATION` false and the executor workflow disabled. Do not merge PR #38 or any other pull request in this lineage without a separate Director decision.
