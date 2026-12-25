# EV-OPS-08C-V — Activation package (on-branch summary)

**Draft PR #26.** Production HOLD. PR #24 HOLD. No deploy / live YouTube / billing / migration applied / resource create in this programme.

## Findings

- **Preview Supabase storage entitlement / `globalFileSizeLimit`:** unobserved (no service-role READ). 122 479 306-byte Long support **unproven**. Preview host `emmzoeeaznhpwevqprkn` ≠ Prod `kqptdgbttfuqkzxzbazw`.
- **Recommended media plane:** private **R2** pending Director GO (no create; AUD $0). Approvals stay in Supabase. Supabase `video-masters` only if later live READ proves Pro-class ≥122 MB (+ ≥256 MiB design).
- **Preview DB:** `AiJob.claimedBy` / `claimedAt` / index **unobserved** live — treat absent. Additive migration proposal retained; **not applied**.
- **Hardening:** provider `publishAt` must **exactly** match authorised schedule before marking scheduled; accepted media SHA verified before dispatch.
- **Actions unit CI:** historically absent because `gamma-ci` targets `gamma` only. Added `.github/workflows/ev-ops-editorial-unit.yml` (editorial vitest + tsc; placeholders; no deploy). Ignore-build cancel ≠ promote; missing Actions ≠ PASS.

## Tests

102 editorial/publishing vitest + tsc (raised heap). See store packet for full register.

## Director decisions still required

R2 create **or** Supabase live limit READ + video-masters; AiJob ownership migration on Preview; Preview deploy; treat new Actions unit as required evidence; keep Prod/#24 HOLD.

**Tip:** `581326e2`  

Store packet: `/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/docs/ev-ops-08c-v/ev-ops-08c-v-activation-package.md`
