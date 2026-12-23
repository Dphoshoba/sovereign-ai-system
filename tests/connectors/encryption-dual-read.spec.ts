/**
 * M12-07 Phase 1 (dual-read) verification — remediation plan §Verification:
 * "encrypt with configured key, decrypt; legacy ciphertext fixture decrypts
 * via fallback; encrypt without configured key throws."
 */

import crypto from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { decrypt, encrypt } from '../../lib/connectors/utils/encryption';

const CONFIGURED = 'm12-test-configured-key';
const LEGACY_DEV_KEY = 'default-dev-key-change-in-production-please-do-it-now';

function legacyEncrypt(text: string): string {
  const key = crypto.createHash('sha256').update(LEGACY_DEV_KEY).digest().slice(0, 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  return `${iv.toString('hex')}:${cipher.update(text, 'utf-8', 'hex') + cipher.final('hex')}`;
}

afterEach(() => {
  delete process.env.ENCRYPTION_KEY;
});

describe('Phase 1 dual-read (remediation plan)', () => {
  it('round-trips under the configured key', () => {
    process.env.ENCRYPTION_KEY = CONFIGURED;
    const ciphertext = encrypt('refresh-token-abc');
    expect(decrypt(ciphertext)).toBe('refresh-token-abc');
  });

  it('decrypts legacy ciphertext via fallback while the configured key is set', () => {
    process.env.ENCRYPTION_KEY = CONFIGURED;
    const legacy = legacyEncrypt('pre-migration-token');
    expect(decrypt(legacy)).toBe('pre-migration-token');
  });

  it('preserves today\'s behaviour while ENCRYPTION_KEY is unset (legacy decrypt)', () => {
    delete process.env.ENCRYPTION_KEY;
    expect(decrypt(legacyEncrypt('unset-env-token'))).toBe('unset-env-token');
  });

  it('fails closed: encrypt refuses to run without ENCRYPTION_KEY', () => {
    delete process.env.ENCRYPTION_KEY;
    expect(() => encrypt('never-under-legacy')).toThrow(/ENCRYPTION_KEY/);
  });

  it('never writes legacy-key ciphertext once configured', () => {
    process.env.ENCRYPTION_KEY = CONFIGURED;
    const ciphertext = encrypt('new-token');
    // Ciphertext must NOT be readable under the legacy key alone.
    delete process.env.ENCRYPTION_KEY;
    expect(() => decrypt(ciphertext)).toThrow();
  });

  it('rejects foreign-key ciphertext after trying both keys', () => {
    process.env.ENCRYPTION_KEY = CONFIGURED;
    const foreignKey = crypto.createHash('sha256').update('some-third-key').digest().slice(0, 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', foreignKey, iv);
    const foreign = `${iv.toString('hex')}:${cipher.update('x', 'utf-8', 'hex') + cipher.final('hex')}`;
    expect(() => decrypt(foreign)).toThrow();
  });

  it('still rejects malformed input', () => {
    process.env.ENCRYPTION_KEY = CONFIGURED;
    expect(() => decrypt('invalid-format')).toThrow(/Invalid encrypted text format/);
  });
});
