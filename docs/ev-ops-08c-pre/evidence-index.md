# EV-OPS-08C-PRE — Evidence index (sanitised, on-branch)

**Purpose:** Make 08A/08B/08C-PRE evidence reviewable without store credentials or private article text.  
**Production HOLD.** Draft PR #26. PR #24 HOLD.

## Programme chain

| Programme | What it delivered | Local verification |
| --- | --- | --- |
| EV-OPS-08A + R1/R2 | Claim parity, Report B FP gates, bound-schedule, invitation wiring | 24 foundation tests |
| EV-OPS-08B M1–M7 | Ownership helpers, synthetic lifecycle, failure matrix, ops guide | +13 integration; 74 combined with publishing suites |
| EV-OPS-08C-PRE | Post-claim ownership enforce, migration proposal, Preview package | See activation package |

## On-branch artefacts

| Path | Contents |
| --- | --- |
| `.agents/skills/echoes-visions-editorial-operations/SKILL.md` | Cloud publication operations (sanitised) |
| `docs/ev-ops-08c-pre/ai-job-claim-ownership-migration-proposal.md` | Migration readiness — not applied |
| `docs/ev-ops-08c-pre/preview-isolation-matrix.md` | Preview isolation requirements |
| `docs/ev-ops-08c-pre/evidence-index.md` | This file |
| `lib/youtube/cloud-jobs/claim.ts` | Claim + ownership |
| `lib/publishing/synthetic-cloud-lifecycle.ts` | Mocked lifecycle |
| `lib/publishing/synthetic-failure-matrix.ts` | Failure decisions |
| `tests/editorial/ev-ops-08a-foundation.test.ts` | 08A suite |
| `tests/editorial/ev-ops-08b-integration.test.ts` | 08B suite |
| `tests/editorial/ev-ops-08c-pre.test.ts` | 08C-PRE suite |
| `docs/ev-ops-08c-pre/youtube-staging-preview-milestone.md` | 08C-YT staging summary (R2 pending approval) |
| `lib/youtube/cloud-staging/preview-dispatch.ts` | Mocked cloud YT staging dispatch |
| `lib/youtube/cloud-staging/storage-limit-probe.ts` | READ-ONLY size-limit / route decision |
| `lib/youtube/cloud-staging/r2-option-proposal.ts` | R2 proposal only — no resources created |
| `tests/editorial/ev-ops-08c-yt-staging.test.ts` | 08C-YT suite (13) |

## Project store packet (Director / coordinator)

Absolute paths under `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/docs/`:

- `ev-ops-08a/` — implementation, R1, R2, private+publishAt design  
- `ev-ops-08b/` — milestones 1–7, acceptance package, operating guide, CI observation  
- `ev-ops-08c-pre/` — milestones + activation package + `youtube-staging-preview-milestone.md`  

No Production secrets, refresh tokens, customer PII, or private article bodies are committed here.
