# Preview isolation matrix (EV-OPS-08C-PRE)

**Status:** Procedure / checklist — **no Preview deploy executed by this programme.**

| Control | Required Preview state | Must NOT |
| --- | --- | --- |
| Database | Separate Preview Postgres (`emmzoeeaznhpwevqprkn` only) | Reuse Production `kqptdgbttfuqkzxzbazw` |
| Media storage | Private / disposable bucket or in-memory staging for tests | Point at Production masters |
| Article data | Synthetic fixtures or explicitly copied anonymised rows | Publish or mutate live Price of Purpose / Ordinary Work / Living Beyond |
| Providers | Mocked YouTube / Meta / newsletter clients | Live upload, post, or send |
| Notifications | Disabled or stubbed | Fire real reader or ops emails |
| Credentials | Preview vault / dummy placeholders | Pull or reuse Production OAuth / DB URL |
| Flags | Explicit Preview env only: invitation / bound-schedule / private+publishAt as authorised | Arm Production flags |
| Cron / publish-due | Disabled or dry-run against synthetic due set | Trigger Production cron |
| Vercel target | Preview deployment only (`--prod` forbidden) | Promote aliases / Production pin |
| Rollback | Redeploy prior Preview revision; leave additive columns | Drop Production objects |

## Incremental costs (no spend authorised now)

| Item | Estimate |
| --- | --- |
| Engineering / tests already done | AUD $0 paid API |
| Preview disposable DB idle | Quote separately if Director authorises |
| Live provider calls | AUD $0 — mocked only |

## Outstanding gaps

1. Live Preview schema confirmation that `AiJob.claimedBy` / `claimedAt` are absent (READ ONLY) — not done this run.  
2. GitHub Actions unit vitest workflow for this branch — **absent** (only `gamma-ci.yml` targets `gamma`).  
3. Authorised Preview deploy — **not started**.

## EV-R11 follow-on

The Cloudflare R2 adapter and GitHub Actions YouTube executor are described in `docs/operations/EV-R11-R2-YOUTUBE.md`. The R11 test object is `TEST_ONLY` and prohibited from publication. The dedicated Preview fixture is `PREVIEW_TEST_ONLY` and also prohibited from publication. The decisions recorded above are unchanged.
