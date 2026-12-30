/**
 * Print credential expiry status from named timestamps only.
 * Secret values are neither read nor printed. No provider is contacted.
 *
 *   node_modules/.bin/tsx ops/ev-r11/credential-expiry.ts
 */

import { classifyCredentialExpiry, credentialExpiryNeedsAttention } from "../../lib/youtube/ev-r11/credential-expiry"

const names = [
  "EV_R11_R2_READ_EXPIRES_AT",
  "EV_R11_R2_STAGING_EXPIRES_AT",
  "EV_R11_YOUTUBE_REFRESH_EXPIRES_AT",
] as const

const now = Date.now()
const reports = names.map((name) => classifyCredentialExpiry(name, process.env[name], now))
for (const report of reports) console.log(JSON.stringify(report))
if (reports.some(credentialExpiryNeedsAttention)) process.exitCode = 2
