/**
 * Isolated EV-OPS-OAUTH-02 private demonstration upload CLI.
 *
 * Default mode is dry-run. This command never claims a production job and
 * never applies a schedule. Simultaneous --dry-run and --execute-live flags
 * are refused before credential access or provider calls.
 *
 * Dry-run:
 *   npx tsx scripts/youtube-oauth-02-private-upload.ts \
 *     --dry-run \
 *     --file /absolute/path/EV-private-test.mp4 \
 *     --approval-record /absolute/path/approval.json
 *
 * Offline mocked rehearsal:
 *   npx tsx scripts/youtube-oauth-02-private-upload.ts \
 *     --rehearse-mocked \
 *     --file /absolute/path/EV-private-test.mp4 \
 *     --approval-record /absolute/path/signed-approval.json
 */

import fs from "node:fs"
import path from "node:path"
import { google } from "googleapis"
import {
  assertExclusiveDemoMode,
  createMockYouTubeClient,
  credentialPresence,
  executePrivateDemoUpload,
  liveUploadAuthorised,
  parseApprovalRecord,
  preparePrivateDemoDryRun,
} from "../lib/youtube/demo/oauth-02-private-upload"

function argValue(argv: string[], flag: string): string | null {
  const index = argv.indexOf(flag)
  if (index >= 0 && argv[index + 1] && !argv[index + 1].startsWith("--")) {
    return argv[index + 1]
  }
  return null
}

function fail(code: string, reason: string): never {
  console.error(
    JSON.stringify(
      {
        event: "ev-oauth-02-private-upload-refused",
        ok: false,
        code,
        reason,
        liveUpload: false,
        jobClaimed: false,
      },
      null,
      2,
    ),
  )
  process.exit(2)
}

async function main() {
  const argv = process.argv.slice(2)
  const cwd = process.cwd()

  const mode = assertExclusiveDemoMode(argv)
  if (!mode.ok) {
    fail(mode.code, mode.reason)
  }

  const filePath = argValue(argv, "--file")
  const approvalPath = argValue(argv, "--approval-record")

  if (!filePath || !approvalPath) {
    fail(
      "usage",
      "Provide --file and --approval-record. Default mode is dry-run.",
    )
  }

  if (!fs.existsSync(approvalPath)) {
    fail("approval_missing", "Approval record file was not found.")
  }

  const approval = parseApprovalRecord(fs.readFileSync(approvalPath, "utf8"))
  const prepared = preparePrivateDemoDryRun({
    cwd,
    filePath: path.resolve(filePath),
    approval,
    argv,
  })

  if (!prepared.ok) {
    fail(prepared.code, prepared.reason)
  }

  if (mode.mode === "dry-run") {
    console.log(
      JSON.stringify(
        {
          event: "ev-oauth-02-private-upload-dry-run",
          ...prepared,
        },
        null,
        2,
      ),
    )
    return
  }

  if (mode.mode === "rehearse-mocked") {
    const mockedChannelId =
      argValue(argv, "--mock-channel-id") ||
      approval.intendedChannelId ||
      "UCmbd1bGgHpnV7RNXd6qG5hg"
    const mockedChannelTitle =
      argValue(argv, "--mock-channel-title") || "The Automation Architect"
    const result = await executePrivateDemoUpload({
      cwd,
      filePath: path.resolve(filePath),
      approval,
      argv,
      youtube: createMockYouTubeClient({
        channelId: mockedChannelId,
        channelTitle: mockedChannelTitle,
      }),
    })
    if (!result.ok) {
      fail(result.code, result.reason)
    }
    console.log(
      JSON.stringify(
        {
          event: "ev-oauth-02-private-upload-rehearse-mocked",
          ok: true,
          mocked: true,
          liveUpload: false,
          videoId: result.videoId,
          channelId: result.channelId,
          channelTitle: result.channelTitle,
          privacyStatus: result.privacyStatus,
          publishAt: result.publishAt,
          jobClaimed: false,
        },
        null,
        2,
      ),
    )
    return
  }

  const live = liveUploadAuthorised({ argv, approval, cwd })
  if (!live.ok) {
    fail(live.code, live.reason)
  }

  const presence = credentialPresence(cwd)
  if (!presence.credentialsFilePresent || !presence.tokenFilePresent) {
    fail(
      "credentials_absent",
      "Isolated credential files are not present. Values were not read.",
    )
  }

  const credentialsPath = path.join(cwd, "credentials", "youtube-oauth.json")
  const tokenPath = path.join(cwd, "credentials", "youtube-token.json")
  const credentials = JSON.parse(fs.readFileSync(credentialsPath, "utf8")) as {
    installed?: {
      client_id?: string
      client_secret?: string
      redirect_uris?: string[]
    }
    web?: {
      client_id?: string
      client_secret?: string
      redirect_uris?: string[]
    }
  }
  const tokens = JSON.parse(fs.readFileSync(tokenPath, "utf8")) as Record<
    string,
    unknown
  >
  const clientInfo = credentials.installed || credentials.web
  if (!clientInfo?.client_id || !clientInfo.client_secret) {
    fail("credentials_shape", "OAuth client file is missing required fields.")
  }

  const oauth2Client = new google.auth.OAuth2(
    clientInfo.client_id,
    clientInfo.client_secret,
    clientInfo.redirect_uris?.[0] || "http://localhost:53682",
  )
  oauth2Client.setCredentials(tokens)
  const youtube = google.youtube({ version: "v3", auth: oauth2Client })

  const result = await executePrivateDemoUpload({
    cwd,
    filePath: path.resolve(filePath),
    approval,
    argv,
    youtube,
  })

  if (!result.ok) {
    fail(result.code, result.reason)
  }

  console.log(
    JSON.stringify(
      {
        event: "ev-oauth-02-private-upload-live",
        ok: true,
        videoId: result.videoId,
        channelId: result.channelId,
        channelTitle: result.channelTitle,
        privacyStatus: result.privacyStatus,
        publishAt: result.publishAt,
        jobClaimed: false,
      },
      null,
      2,
    ),
  )
}

main().catch((error) => {
  fail("unexpected", error instanceof Error ? error.message : String(error))
})
