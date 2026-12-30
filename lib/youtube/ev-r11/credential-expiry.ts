/** Offline credential expiry classification. This module sends no network request. */

export const R11_EXPIRY_WARNING_MS = 14 * 24 * 60 * 60_000

export type CredentialExpiryStatus = "missing" | "invalid" | "expired" | "renew_soon" | "current"

export type CredentialExpiryReport = {
  name: string
  status: CredentialExpiryStatus
  expiresAt?: string
}

const EXPIRY_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/

export function classifyCredentialExpiry(
  name: string,
  value: string | undefined,
  now: number,
  warningMs = R11_EXPIRY_WARNING_MS,
): CredentialExpiryReport {
  if (value === undefined || value === "") return { name, status: "missing" }
  if (!EXPIRY_PATTERN.test(value)) return { name, status: "invalid" }
  const expires = Date.parse(value)
  const canonical = Number.isFinite(expires) ? new Date(expires).toISOString() : ""
  if (!canonical || (canonical !== value && canonical.replace(".000Z", "Z") !== value)) {
    return { name, status: "invalid" }
  }
  if (expires <= now) return { name, status: "expired", expiresAt: value }
  if (expires - now <= warningMs) return { name, status: "renew_soon", expiresAt: value }
  return { name, status: "current", expiresAt: value }
}

export function credentialExpiryNeedsAttention(report: CredentialExpiryReport): boolean {
  return report.status === "invalid" || report.status === "expired" || report.status === "renew_soon"
}
