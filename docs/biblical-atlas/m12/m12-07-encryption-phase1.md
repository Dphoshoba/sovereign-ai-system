# M12-07 — Encryption Remediation Readiness (Phase 1 implemented isolated; Phase 2 rehearsed)

**Status: PREPARED — NOT ACTIVATED.** No production key change, credential rotation, env change or deployment occurred. Everything below lives on branch `hermes/ev-atlas-m12` and the disposable prototype container. Activation of every phase remains David George's explicit authorisation (Release Closure directive).

## 1. Phase 1 (dual-read) — IMPLEMENTED on branch, not deployed

`lib/connectors/utils/encryption.ts` rewritten per the remediation plan (`docs/governance/encryption-key-remediation-plan.md` §Phase 1):

- `encrypt()` uses **only** the configured `ENCRYPTION_KEY`, read at call time, and **fails closed** when unset — no new ciphertext can ever be written under the legacy dev key.
- `decrypt()` **dual-reads**: configured key first, `LEGACY_DEV_KEY` fallback (clearly marked, Phase-3 removal referenced). With the env unset it behaves exactly as production does today (legacy key) — so deploying Phase 1 *before* setting the key changes nothing except blocking new writes (fail-closed); the plan's activation order (key first, then deploy) avoids even that.
- `hash()` unchanged. Sole production writer remains the Gmail OAuth callback; still zero `decrypt()` callers in app/lib (re-grepped).

**Verification (plan §Verification Phase 1, all three + extras):** `tests/connectors/encryption-dual-read.spec.ts` — configured round-trip ✓; legacy fixture decrypts via fallback while configured key set ✓; unset-env legacy decrypt (today's behaviour) ✓; encrypt fails closed unset ✓; configured ciphertext NOT readable by legacy key after env removal ✓; foreign-key ciphertext rejected ✓; malformed rejected ✓. Existing `encryption.spec.ts` updated to exercise the configured-key path. **tests/connectors: 35 files, 745 passed / 3 skipped.**

## 2. Phase 2 (row-atomic re-encryption) — script prepared + ISOLATED REHEARSAL PASSED

`scripts/security/reencrypt_connector_credentials.ts`: per row/field → decrypt (dual-read) → encrypt (configured key, fail-closed) → write → read back → verify under **configured key only** → next; abort on first unverifiable row; idempotent (`skipped-already-configured`); dry-run by default (`REENCRYPT_RUN=1` to write); refuses non-localhost DATABASE_URL unless `ALLOW_PRODUCTION_REENCRYPT=1` (the Phase-2 authorisation gate).

**Rehearsal evidence** (`evidence-reencrypt-rehearsal.json`, disposable proto DB `ev-store-proto`): seeded a legacy-key ciphertext row (accessToken+refreshToken) → dry-run flagged both fields, wrote nothing → run: both `reencrypted-verified` → row reads under the new key (`true/true`) → **legacy key no longer reads it (`false`)** → re-run: both `skipped-already-configured` → seeded rows cleaned up. Rollback window as planned: legacy key stays derivable, so any row is re-derivable during the window.

## 3. Credential inventory — RECONFIRMED (read-only, 2026-12-22)

`scripts/atlas/m11_phase0_encryption_inventory.ts` re-run against production (read-only): `ConnectorConnection` **0 rows** (0 with refresh tokens), `Connector` **0 rows**, `ConnectorCredential` **0 rows** — unchanged from M11-08 Phase 0. Evidence: `evidence-inventory-recheck.json`.

## 4. Historical exposure assessment (separate, per M12-07)

- The legacy dev key is committed in repo history permanently — anyone with repo read access **plus** a database ciphertext dump could decrypt connector tokens. This is the advisory's exact threat model; it predates the Atlas programme.
- **Actual historical exposure: none established.** Production holds **zero** ciphertext rows today (reconfirmed §3), and the sole writer (Gmail OAuth callback) has never been reachable by real user sessions (`user_placeholder` TODO — M11-08 finding), so no production credential was ever stored under the legacy key through the shipped path.
- **Limitation (honest):** a database-only inventory cannot prove rows never existed and were later deleted; Supabase row-level history is not available to this assessment. Given the writer was never session-wired, the plausible-existence case is nil, but the claim is bounded to "no evidence of any historical ciphertext", not a proof of absence.
- Other secrets (Supabase keys, CRON_SECRET, Vercel env) are unrelated to this module and were not touched or assessed here beyond confirming they are not encrypted by it.
- Consequence: Phase 2 re-encryption is a **no-op today** (0 rows) — the remediation's real value is pre-emptive: set the key + deploy Phase 1 **before** any connector integration is wired to real sessions. No rotation is or was needed.

## 5. Activation runbook (each step separately authorised; NOT executed)

1. **Authorisation** recorded naming Phase 1 (+ key provisioning).
2. David generates a strong key privately; `vercel env add ENCRYPTION_KEY production` on **both** projects (`sovereign-ai-executive`, `sovereign-ai-system`) — value never in chat/repo/logs.
3. Deploy the branch change (rides the next authorised release; reversible: removing the env restores today's behaviour exactly).
4. Verify: connector unit suite in CI; if any connector flow is exercised, confirm OAuth refresh + publish paths against both old and new ciphertext (today: nothing to verify live — 0 rows).
5. Phase 2 only when rows exist: backup export first (plan §Phase 2 step 1), then the rehearsed script, then the verification report.
6. Phase 3 (fallback removal) only after Phase 2 reports 100% verified + soak with zero decrypt failures.

Soli Deo Gloria.
