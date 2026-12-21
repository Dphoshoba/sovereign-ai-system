# Security Remediation Milestone — Connector Encryption Key (ENCRYPTION_KEY)

**Status: RECORDED — NOT AUTHORISED FOR EXECUTION.** No key rotation, replacement or migration step may run without David George's explicit authorisation (Release Closure directive, 2026-12-22). This plan is non-destructive and credential-preserving by design.

## The advisory (pre-existing; discovered during M10-A FINAL-017/018 verification, not introduced by the Atlas release)

- `lib/connectors/utils/encryption.ts` derives its AES-256-CBC key from `sha256(process.env.ENCRYPTION_KEY)` and falls back to a **hardcoded development key** (`'default-dev-key-change-in-production-please-do-it-now'`) when the env var is unset.
- `ENCRYPTION_KEY` is **not set** on either Vercel production project (`sovereign-ai-executive`, `sovereign-ai-system`) — verified read-only at M10-A. Production connector credentials are therefore encrypted under the dev-fallback key.
- Exposure: the fallback key is committed in the repository. Anyone with repo read access **and** a database dump could decrypt stored connector secrets (OAuth tokens/refresh tokens in `ConnectorConnection`).
- Deliberately NOT fixed at M10-A: simply setting a new `ENCRYPTION_KEY` would make every existing ciphertext undecryptable (`decipher.final` throws on wrong key) — silently breaking live connector integrations. Hence this staged, reversible plan.

## Non-destructive migration plan (each phase separately authorised)

**Phase 0 — Inventory (read-only, zero risk).**
Scripted count + per-connector listing of rows carrying encrypted payloads (`ConnectorConnection` and any other callers of `encrypt()`/`decrypt()` — grep the call sites first; record exact table/column set). Output: inventory report, no writes.

**Phase 1 — Dual-read (no data change).**
1. David generates a strong new key privately and sets `ENCRYPTION_KEY` on both Vercel projects (`vercel env add`, value never in chat/repo/logs).
2. Code change in `encryption.ts` only: `decrypt()` tries the configured key first; on decipher failure falls back to the legacy dev key (constant kept in a clearly-marked `LEGACY_DEV_KEY` with a removal-phase reference). `encrypt()` uses ONLY the configured key (fails closed if unset — no new data ever written under the legacy key).
3. Deploy; verify connector flows (OAuth refresh, publish paths) work for both old and new ciphertexts. Fully reversible: removing the env var restores today's behaviour exactly.

**Phase 2 — Re-encryption migration (one-off, admin-gated, reversible window).**
1. Encrypted backup export of all affected rows first (stored privately; checksummed).
2. Migration script (admin-authenticated, never public): per row → decrypt with legacy fallback → re-encrypt with configured key → write → immediately read back and verify decryption → only then next row. Transactional per row; dry-run mode; progress + per-row verification report.
3. Legacy key remains derivable (it is in repo history forever) → any row can be re-derived during the window; the backup export plus dual-read makes the phase fully rollback-able.

**Phase 3 — Remove fallback (point of no return; separate authorisation).**
Only after Phase 2 reports 100% verified rows AND a soak period with zero decryption failures (monitor logs): remove the `LEGACY_DEV_KEY` branch; `decrypt()` fails closed on unknown-key ciphertext. From this point legacy ciphertexts are unreadable — hence the explicit separate gate.

## Credential preservation guarantees

- No connector is ever re-authorised by the user at any phase; OAuth refresh tokens keep working throughout (dual-read bridges every intermediate state).
- No destructive operation precedes a verified backup; every write is read-back verified in the same step.
- Abort at any phase leaves the system consistent: Phase 1 is env-toggle reversible, Phase 2 is row-atomic with backup, Phase 3 is the only irreversible step and is explicitly gated.

## Verification (smallest sufficient proof per phase)

- Phase 1: unit test — encrypt with configured key, decrypt; legacy ciphertext fixture decrypts via fallback; encrypt without configured key throws.
- Phase 2: migration report — rows in = rows verified; spot-decrypt sample under new key only (fallback disabled in the script's verification pass).
- Phase 3: existing suite + one pinned test asserting `decrypt()` rejects legacy-key ciphertext after fallback removal.

Owner: David George (authorisation of every phase). Executor: agent, only per explicit directive. Recorded in `m10a-deployment-record.md` §9 (release seal) and the master tracker.

Soli Deo Gloria.
