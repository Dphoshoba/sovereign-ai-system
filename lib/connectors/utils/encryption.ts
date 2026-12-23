/**
 * Encryption/Decryption Utilities
 * Secure token storage for connectors
 *
 * Remediation plan: docs/governance/encryption-key-remediation-plan.md
 * Phase 1 (dual-read) is implemented here — NOT deployed; activation requires
 * David George's explicit authorisation and ENCRYPTION_KEY being set first:
 *   - encrypt() uses ONLY the configured ENCRYPTION_KEY and FAILS CLOSED when
 *     it is unset — no new ciphertext is ever written under the legacy key.
 *   - decrypt() tries the configured key first, then falls back to the legacy
 *     development key for ciphertext written before the key was provisioned
 *     (which preserves today's exact behaviour while ENCRYPTION_KEY is unset).
 *   - Phase 3 (separate authorisation) removes the LEGACY_DEV_KEY branch.
 */

import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';

/**
 * Legacy development fallback (Phase 1 dual-read; removal = Phase 3).
 * This value is committed in repo history forever — see the remediation plan's
 * historical-exposure assessment. It is NEVER used by encrypt().
 */
const LEGACY_DEV_KEY = 'default-dev-key-change-in-production-please-do-it-now';

/**
 * Normalize an encryption secret to exactly 32 bytes (256 bits) for AES-256
 */
function normalizeKey(secret: string): Buffer {
  const hash = crypto.createHash('sha256').update(secret).digest();
  return hash.slice(0, 32); // AES-256 requires 32 bytes
}

/**
 * The configured production key. Read at CALL time (not module load) so the
 * fail-closed behaviour tracks the live environment.
 */
function configuredKey(): Buffer {
  const configured = process.env.ENCRYPTION_KEY;
  if (!configured) {
    throw new Error(
      'ENCRYPTION_KEY is not set — refusing to encrypt with the legacy development key',
    );
  }
  return normalizeKey(configured);
}

function decipherWithKey(key: Buffer, encryptedText: string): string {
  const [ivHex, encrypted] = encryptedText.split(':');

  if (!ivHex || !encrypted) {
    throw new Error('Invalid encrypted text format');
  }

  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

  let decrypted = decipher.update(encrypted, 'hex', 'utf-8');
  decrypted += decipher.final('utf-8');

  return decrypted;
}

/**
 * Encrypt sensitive data (tokens, secrets) — configured key only, fail-closed.
 */
export function encrypt(text: string): string {
  const key = configuredKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, 'utf-8', 'hex');
  encrypted += cipher.final('hex');

  // Return IV + encrypted data (IV doesn't need to be secret)
  return `${iv.toString('hex')}:${encrypted}`;
}

/**
 * Decrypt sensitive data — dual-read: configured key first, legacy fallback.
 */
export function decrypt(encryptedText: string): string {
  const configured = process.env.ENCRYPTION_KEY;
  if (configured) {
    try {
      return decipherWithKey(normalizeKey(configured), encryptedText);
    } catch {
      // Not decryptable under the configured key — try the legacy dev key
      // (ciphertext written before ENCRYPTION_KEY was provisioned).
    }
  }
  return decipherWithKey(normalizeKey(LEGACY_DEV_KEY), encryptedText);
}

/**
 * Hash a value (one-way, for comparison)
 */
export function hash(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex');
}
