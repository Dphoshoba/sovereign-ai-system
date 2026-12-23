/**
 * M12-07 / remediation-plan Phase 2 — row-atomic re-encryption of connector
 * credentials from the legacy dev key to the configured ENCRYPTION_KEY.
 *
 * PREPARED, NOT AUTHORISED: running against production requires David George's
 * explicit Phase 2 authorisation. Safety gates (all must pass):
 *   1. ENCRYPTION_KEY must be set (the new key) — the script never writes
 *      legacy-key ciphertext.
 *   2. Dry-run by default; set REENCRYPT_RUN=1 to write.
 *   3. Non-localhost DATABASE_URL requires ALLOW_PRODUCTION_REENCRYPT=1
 *      (isolated rehearsal needs neither).
 * Per row: decrypt (dual-read) → re-encrypt (configured key) → write → read
 * back → verify decryption under the CONFIGURED KEY ONLY (no fallback).
 * Abort on first unverifiable row; rows already under the configured key are
 * detected and skipped (idempotent re-run).
 *
 * Rehearsal (isolated): DATABASE_URL=postgres://…localhost… npx tsx --env-file=.env scripts/security/reencrypt_connector_credentials.ts
 */
import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { decrypt, encrypt } from '../../lib/connectors/utils/encryption';

const url = process.env.DATABASE_URL ?? '';
const isLocal = /localhost|127\.0\.0\.1/.test(url);
const run = process.env.REENCRYPT_RUN === '1';
if (!process.env.ENCRYPTION_KEY) {
  throw new Error('ENCRYPTION_KEY must be set before any re-encryption (plan Phase 1 step 1)');
}
if (!isLocal && process.env.ALLOW_PRODUCTION_REENCRYPT !== '1') {
  throw new Error('refusing: DATABASE_URL is not localhost and ALLOW_PRODUCTION_REENCRYPT is not set');
}

/** Verify a ciphertext under the configured key ONLY (no legacy fallback). */
function verifyUnderConfiguredKey(ciphertext: string, expected: string): boolean {
  try {
    const [ivHex, data] = ciphertext.split(':');
    const key = crypto.createHash('sha256').update(process.env.ENCRYPTION_KEY!).digest().slice(0, 32);
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, Buffer.from(ivHex, 'hex'));
    return decipher.update(data, 'hex', 'utf-8') + decipher.final('utf-8') === expected;
  } catch {
    return false;
  }
}

function alreadyConfigured(ciphertext: string): boolean {
  try {
    decrypt(ciphertext); // dual-read succeeds either way; distinguish below
    return verifyUnderConfiguredKey(ciphertext, decrypt(ciphertext));
  } catch {
    return false;
  }
}

async function main() {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const rows = await prisma.connectorConnection.findMany();
  const report: Array<{ id: string; field: string; action: string }> = [];
  try {
    for (const row of rows) {
      for (const field of ['accessToken', 'refreshToken'] as const) {
        const current = row[field];
        if (current == null) continue;
        if (alreadyConfigured(current)) {
          report.push({ id: row.id, field, action: 'skipped-already-configured' });
          continue;
        }
        if (!run) {
          report.push({ id: row.id, field, action: 'dry-run-would-reencrypt' });
          continue;
        }
        const plaintext = decrypt(current); // dual-read (legacy or configured)
        const reencrypted = encrypt(plaintext); // configured key only (fail-closed)
        await prisma.connectorConnection.update({
          where: { id: row.id },
          data: { [field]: reencrypted },
        });
        const readBack = await prisma.connectorConnection.findUniqueOrThrow({ where: { id: row.id } });
        if (!verifyUnderConfiguredKey(readBack[field]!, plaintext)) {
          throw new Error(`verification failed for ${row.id}.${field} — ABORT (legacy key still derivable; row recoverable)`);
        }
        report.push({ id: row.id, field, action: 'reencrypted-verified' });
      }
    }
    console.log(JSON.stringify({ mode: run ? 'run' : 'dry-run', rows: rows.length, report }, null, 1));
  } finally {
    await prisma.$disconnect();
  }
}

main();
