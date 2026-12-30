/**
 * Unattended staging entry point. Live activation stays false, so this
 * command holds before reading credentials or media.
 *
 *   tsx ops/ev-r11/unattended-stage.ts <preview|production>
 */

import { R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"

const environment = process.argv[2]
if (environment !== "preview" && environment !== "production") {
  console.error(JSON.stringify({ hold: "usage" }))
  process.exitCode = 1
} else if (R11_LIVE_ACTIVATION[environment] !== true) {
  console.error(JSON.stringify({ hold: "activation_on_hold" }))
  process.exitCode = 1
} else {
  console.error(JSON.stringify({ hold: "unattended_staging_not_armed" }))
  process.exitCode = 1
}
