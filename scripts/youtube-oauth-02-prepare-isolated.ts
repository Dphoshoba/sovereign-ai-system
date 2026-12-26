/**
 * Prepare or inspect an isolated EV-OPS-OAUTH-02 demonstration checkout.
 * Reports credential *presence* only. Never reads credential or token values.
 *
 *   npx tsx scripts/youtube-oauth-02-prepare-isolated.ts --inspect
 *   npx tsx scripts/youtube-oauth-02-prepare-isolated.ts --prepare --file /path/EV-private-test.mp4
 */

import fs from "node:fs"
import path from "node:path"
import {
  EV_OAUTH_02_INTENDED_CHANNEL_HANDLE,
  EV_OAUTH_02_INTENDED_CHANNEL_ID,
  EV_OAUTH_02_INTENDED_CHANNEL_TITLE,
  EV_OAUTH_02_ISOLATION_MARKER,
  EV_OAUTH_02_OAUTH_APP_NAME,
  credentialPresence,
  isolationMarkerPath,
  productionEnvironmentBlockers,
  validateSampleFile,
} from "../lib/youtube/demo/oauth-02-private-upload"

function argValue(argv: string[], flag: string): string | null {
  const index = argv.indexOf(flag)
  if (index >= 0 && argv[index + 1] && !argv[index + 1].startsWith("--")) {
    return argv[index + 1]
  }
  return null
}

function report(payload: Record<string, unknown>, exitCode = 0) {
  console.log(JSON.stringify(payload, null, 2))
  process.exit(exitCode)
}

function inspect(cwd: string, filePath: string | null) {
  const presence = credentialPresence(cwd)
  const envBlockers = productionEnvironmentBlockers()
  const markerPresent = fs.existsSync(isolationMarkerPath(cwd))
  const sample = filePath ? validateSampleFile(path.resolve(filePath)) : null

  return {
    event: "ev-oauth-02-isolated-inspect",
    cwd,
    oauthAppName: EV_OAUTH_02_OAUTH_APP_NAME,
    intendedChannelTitle: EV_OAUTH_02_INTENDED_CHANNEL_TITLE,
    intendedChannelHandle: EV_OAUTH_02_INTENDED_CHANNEL_HANDLE,
    intendedChannelId: EV_OAUTH_02_INTENDED_CHANNEL_ID,
    isolationMarkerPresent: markerPresent,
    credentialsFilePresent: presence.credentialsFilePresent,
    tokenFilePresent: presence.tokenFilePresent,
    workerLiveArmed: process.env.YOUTUBE_WORKER_ALLOW_LIVE === "1",
    workerProdJobsArmed: process.env.YOUTUBE_WORKER_ALLOW_PROD_JOBS === "1",
    environmentBlockers: envBlockers,
    sample: sample
      ? sample.ok
        ? { ok: true, fileName: sample.fileName, sha256: sample.sha256 }
        : { ok: false, code: sample.code, reason: sample.reason }
      : null,
    notes: [
      "Credential and token values were not read.",
      "Workers and queues must stay stopped in this environment.",
    ],
  }
}

function main() {
  const argv = process.argv.slice(2)
  const cwd = process.cwd()
  const filePath = argValue(argv, "--file")
  const prepare = argv.includes("--prepare")

  const snapshot = inspect(cwd, filePath)
  if (snapshot.environmentBlockers.length > 0) {
    report({ ...snapshot, ok: false }, 2)
  }
  if (snapshot.tokenFilePresent) {
    report(
      {
        ...snapshot,
        ok: false,
        reason:
          "A token file is already present. Isolated preparation requires a checkout with no token file.",
      },
      2,
    )
  }
  if (snapshot.sample && snapshot.sample.ok === false) {
    report({ ...snapshot, ok: false }, 2)
  }

  if (!prepare) {
    report({ ...snapshot, ok: true })
  }

  const marker = {
    milestone: "EV-OPS-OAUTH-02",
    isolated: true,
    createdAt: new Date().toISOString(),
    credentialValuesRead: false,
  }
  fs.writeFileSync(
    isolationMarkerPath(cwd),
    `${JSON.stringify(marker, null, 2)}\n`,
  )

  report({
    ...inspect(cwd, filePath),
    ok: true,
    prepared: true,
    marker: EV_OAUTH_02_ISOLATION_MARKER,
  })
}

main()
