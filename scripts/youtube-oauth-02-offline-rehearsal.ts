/**
 * Offline EV-OPS-OAUTH-02A rehearsal with mocked providers only.
 * Does not read credentials, call Google, or claim production jobs.
 */

import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {
  EV_OAUTH_02_DESCRIPTION,
  EV_OAUTH_02_FILE_NAME,
  EV_OAUTH_02_SHA256,
  EV_OAUTH_02_TITLE,
  computeApprovalDigest,
  createMockYouTubeClient,
  executePrivateDemoUpload,
  isolationMarkerPath,
  preparePrivateDemoDryRun,
  type Oauth02ApprovalRecord,
} from "../lib/youtube/demo/oauth-02-private-upload"

function argValue(argv: string[], flag: string): string | null {
  const index = argv.indexOf(flag)
  if (index >= 0 && argv[index + 1] && !argv[index + 1].startsWith("--")) {
    return argv[index + 1]
  }
  return null
}

function signedApproval(
  overrides: Partial<Oauth02ApprovalRecord> = {},
): Oauth02ApprovalRecord {
  const record: Oauth02ApprovalRecord = {
    milestone: "EV-OPS-OAUTH-02",
    approvalId: "oauth-02a-rehearsal-001",
    approved: true,
    approvedBy: "Director",
    approvedAt: "2026-12-27T00:00:00.000Z",
    expiresAt: "2026-12-28T00:00:00.000Z",
    title: EV_OAUTH_02_TITLE,
    description: EV_OAUTH_02_DESCRIPTION,
    privacyStatus: "private",
    publishAt: null,
    schedule: null,
    fileName: EV_OAUTH_02_FILE_NAME,
    sha256: EV_OAUTH_02_SHA256,
    intendedChannelTitle: "The Automation Architect",
    intendedChannelId: "UCmbd1bGgHpnV7RNXd6qG5hg",
    ...overrides,
  }
  record.approvalDigest = computeApprovalDigest(record)
  return record
}

async function main() {
  const argv = process.argv.slice(2)
  const filePath = argValue(argv, "--file")
  if (!filePath) {
    console.error("Provide --file for the approved sample.")
    process.exit(2)
  }

  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "ev-oauth-02a-rehearsal-"))
  fs.writeFileSync(
    isolationMarkerPath(cwd),
    '{"milestone":"EV-OPS-OAUTH-02","isolated":true}\n',
  )

  const now = new Date("2026-12-27T01:00:00.000Z")
  const unsigned: Oauth02ApprovalRecord = {
    ...signedApproval(),
    approved: false,
    approvedBy: null,
    approvedAt: null,
    approvalDigest: null,
  }

  const missingApproval = await executePrivateDemoUpload({
    cwd,
    filePath: path.resolve(filePath),
    approval: unsigned,
    argv: ["--rehearse-mocked"],
    youtube: createMockYouTubeClient({
      channelId: "UCmbd1bGgHpnV7RNXd6qG5hg",
      channelTitle: "The  Automation Architect",
    }),
    now,
  })

  const wrongMediaDir = fs.mkdtempSync(path.join(os.tmpdir(), "ev-oauth-02a-media-"))
  const wrongMedia = path.join(wrongMediaDir, EV_OAUTH_02_FILE_NAME)
  fs.writeFileSync(wrongMedia, "not-the-approved-sample")
  const incorrectMedia = preparePrivateDemoDryRun({
    cwd,
    filePath: wrongMedia,
    approval: signedApproval(),
    argv: ["--dry-run"],
  })

  const mismatch = await executePrivateDemoUpload({
    cwd,
    filePath: path.resolve(filePath),
    approval: signedApproval({ approvalId: "oauth-02a-rehearsal-mismatch" }),
    argv: ["--rehearse-mocked"],
    youtube: createMockYouTubeClient({
      channelId: "UCwrongChannel",
      channelTitle: "The Automation Architect",
    }),
    now,
  })

  const happy = await executePrivateDemoUpload({
    cwd,
    filePath: path.resolve(filePath),
    approval: signedApproval({ approvalId: "oauth-02a-rehearsal-happy" }),
    argv: ["--rehearse-mocked"],
    youtube: createMockYouTubeClient({
      channelId: "UCmbd1bGgHpnV7RNXd6qG5hg",
      channelTitle: "The  Automation Architect",
    }),
    now,
  })

  const duplicate = await executePrivateDemoUpload({
    cwd,
    filePath: path.resolve(filePath),
    approval: signedApproval({ approvalId: "oauth-02a-rehearsal-happy" }),
    argv: ["--rehearse-mocked"],
    youtube: createMockYouTubeClient({
      channelId: "UCmbd1bGgHpnV7RNXd6qG5hg",
      channelTitle: "The  Automation Architect",
    }),
    now,
  })

  const report = {
    event: "ev-oauth-02a-offline-rehearsal",
    mockedProviders: true,
    liveUpload: false,
    credentialValuesRead: false,
    jobClaimed: false,
    missingApprovalRejected: missingApproval.ok === false,
    missingApprovalCode: missingApproval.ok ? null : missingApproval.code,
    incorrectMediaRejected: incorrectMedia.ok === false,
    incorrectMediaCode: incorrectMedia.ok ? null : incorrectMedia.code,
    channelMismatchRejected: mismatch.ok === false,
    channelMismatchCode: mismatch.ok ? null : mismatch.code,
    privateVisibility:
      happy.ok === true && happy.privacyStatus === "private",
    publishAtAbsent: happy.ok === true && happy.publishAt === null,
    zeroProductionJobClaims:
      happy.ok === true && happy.jobClaimed === false,
    duplicateUploadRejected: duplicate.ok === false,
    duplicateUploadCode: duplicate.ok ? null : duplicate.code,
    happyPathVideoId: happy.ok ? happy.videoId : null,
  }

  const ok =
    report.missingApprovalRejected &&
    report.incorrectMediaRejected &&
    report.channelMismatchRejected &&
    report.privateVisibility &&
    report.publishAtAbsent &&
    report.zeroProductionJobClaims &&
    report.duplicateUploadRejected

  console.log(JSON.stringify({ ...report, ok }, null, 2))
  process.exit(ok ? 0 : 2)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(2)
})
