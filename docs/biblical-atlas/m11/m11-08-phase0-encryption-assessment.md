# M11-08 Phase 0 — Encryption Assessment (READ-ONLY; separately authorised by EV-ATLAS-M11 §M11-08)

**Executed:** 2026-12-22 · **Executor:** Hermes (agent) · **Authorisation:** EV-ATLAS-M11 §M11-08 ("Perform the separately authorised read-only Phase 0 encryption assessment"). **No keys rotated, no records altered, no live credentials modified** — every step below is a read. Remediation plan (execution NOT authorised): `../../governance/encryption-key-remediation-plan.md`.

## 1. Affected credential stores — inventory (code)

- **Encryption module:** `lib/connectors/utils/encryption.ts` — AES-256-CBC; key = `sha256(process.env.ENCRYPTION_KEY ?? 'default-dev-key-change-in-production-please-do-it-now')`; ciphertext format `iv(32 hex):cipher(hex)`; also exports one-way `hash()` (sha256).
- **Production call sites (exhaustive, repo-wide grep of `*.ts`/`*.tsx`):**
  1. `app/api/connectors/gmail/oauth/callback/route.ts` — the ONLY writer: encrypts Gmail OAuth `accessToken` + `refreshToken` into `ConnectorConnection` via upsert.
  2. `tests/connectors/encryption.spec.ts` — test-only.
- **No `decrypt()` call sites exist anywhere in app/ or lib/** — stored ciphertext is currently write-only; nothing in production reads it back today.
- **Storage schema:** `ConnectorConnection.accessToken String @db.Text` (non-nullable, comment "Encrypted"), `refreshToken String? @db.Text` (nullable, "Encrypted"), `status` default "active"; `userId String` free-form. No other model stores values produced by `encrypt()` (repo-wide import search: the module has exactly the two importers above).

## 2. Affected credential stores — inventory (live database, read-only)

Script: `scripts/atlas/m11_phase0_encryption_inventory.ts` (re-runnable; prints counts + ciphertext SHAPE only — never plaintext). Result against the production Supabase pooler (2026-12-22):

```json
{ "total": 0, "withRefresh": 0, "byUser": [], "connectors": [], "shape": null }
```

**`ConnectorConnection`: 0 rows. `Connector`: 0 rows. `ConnectorCredential` (second "Encrypted"-comment model): 0 rows, zero code writers.** The store is EMPTY — the Gmail callback has never completed in production, consistent with its unfinished state (`userId = 'user_placeholder'` TODO; not session-bound).

## 3. Exposure assessment

- **Current exposure: NONE actual.** Zero ciphertext rows exist; the dev-fallback key currently protects no real credential.
- **Latent exposure (activates on first connector use):** if a Gmail connection is completed before `ENCRYPTION_KEY` is set, the OAuth refresh token lands in the DB encrypted under a key that is committed in the repository — recoverable by anyone with repo read access + a DB dump. Severity would be HIGH for that credential (refresh tokens are long-lived); likelihood gated by the fact that the flow is currently unwired to real sessions.
- **Secondary observations (recorded, not fixed — no engineering changes authorised):** (a) the callback uses a hardcoded placeholder user — any completed flow would attribute tokens to `user_placeholder`; (b) AES-256-CBC without MAC — malleable ciphertext; acceptable only while the store stays empty; the remediation plan's Phase 1 code change is the natural place to consider an authenticated mode as a NEW-key-only format (decision for David, flagged not assumed).

## 4. Operational dependencies

- Gmail connector UI/route family (`app/api/connectors/gmail/*`, `lib/connectors/gmail/*`, `lib/connectors/sdk/*`) — no other feature reads `ConnectorConnection` today.
- Vercel env: `ENCRYPTION_KEY` absent on BOTH production projects (verified at M10-A FINAL-017/018, re-confirmed by this assessment's scope).
- Monitoring: cron/monitoring frameworks do not touch connector credentials.

## 5. Migration & credential-preservation evidence (readiness)

Because the store is empty, the governance plan's phases collapse safely:
- **Phase 1 (dual-read + env set)** remains the correct first step and is now ZERO-RISK for existing data (there is none to break).
- **Phase 2 (re-encryption)** is presently a NO-OP (0 rows) — its value is protection against rows created between Phase-1-deploy and key-set; the row-atomic script spec stands unchanged for that window.
- **Phase 3 (fallback removal)** unchanged; still the only irreversible step, still separately gated.
- **Preservation guarantee strengthens:** with no ciphertext in existence, setting a fresh key before first connector use preserves every credential by definition — no re-encryption, no re-authorisation by any user, ever.
- **Recommended sequencing (PROPOSAL, requires David's authorisation):** set `ENCRYPTION_KEY` (generated privately) + deploy the Phase-1 dual-read/fail-closed-encrypt change **before** the Gmail connector is ever wired to real sessions; keep Phases 2–3 as the standing procedure if any legacy-key row appears before the switch.

**Status: Phase 0 COMPLETE — read-only, evidence above. No rotation performed; none authorised.**

Soli Deo Gloria.
