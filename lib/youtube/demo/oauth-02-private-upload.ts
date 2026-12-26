/**
 * EV-OPS-OAUTH-02 private-only demonstration upload path.
 *
 * This path is isolated from production publishing automation:
 * - it never claims AiJob / YouTubePost rows
 * - it never reads a production schedule
 * - it never sets publishAt
 * - it accepts only the approved sample file and hash
 * - live transfer stays blocked unless a later Director authorisation is present
 *
 * Dry-run construction does not call YouTube and does not read credential files.
 */

import { createHash } from "node:crypto"
import fs, { type ReadStream } from "node:fs"
import path from "node:path"

export const EV_OAUTH_02_TITLE = "EV-OAUTH-02 private upload test"
export const EV_OAUTH_02_DESCRIPTION =
  "Sample media for the Echoes & Visions operator demonstration."
export const EV_OAUTH_02_FILE_NAME = "EV-private-test.mp4"
export const EV_OAUTH_02_SHA256 =
  "364839f1fea5cfd1d8891e30d40b8e65ad180a2ab557ff4d8c1be98ecce249bd"
export const EV_OAUTH_02_INTENDED_CHANNEL_TITLE = "Echoes & Visions"
export const EV_OAUTH_02_ISOLATION_MARKER = ".ev-oauth-02-isolated"
export const EV_OAUTH_02_LIVE_ENV = "EV_OAUTH_02_ALLOW_LIVE_UPLOAD"
export const EV_OAUTH_02_LIVE_ENV_VALUE = "DIRECTOR_AUTHORISED"

const PRODUCTION_SUPABASE_PROJECT_REF = "kqptdgbttfuqkzxzbazw"

const FORBIDDEN_ARG_FLAGS = [
  "--schedule",
  "--scheduled",
  "--publish-at",
  "--publishAt",
  "--youtube-post-id",
  "--youtubePostId",
  "--job-id",
  "--claim",
  "--privacy",
  "--public",
  "--unlisted",
  "--worker",
]

export type Oauth02ApprovalRecord = {
  milestone?: string
  approved?: boolean
  approvedBy?: string | null
  approvedAt?: string | null
  title?: string
  description?: string
  privacyStatus?: string
  publishAt?: string | null
  schedule?: string | null
  fileName?: string
  sha256?: string
  intendedChannelTitle?: string
  intendedChannelId?: string | null
}

export type Oauth02GuardFailure = {
  ok: false
  code: string
  reason: string
}

export type Oauth02DryRunSuccess = {
  ok: true
  mode: "dry-run"
  liveUpload: false
  jobClaimed: false
  schedule: "disabled"
  privacyStatus: "private"
  publishAt: null
  title: string
  description: string
  fileName: string
  sha256: string
  hashMatch: true
  intendedChannelTitle: string
  requestBody: {
    snippet: {
      title: string
      description: string
    }
    status: {
      privacyStatus: "private"
    }
  }
}

export function sha256File(filePath: string): string {
  return createHash("sha256").update(fs.readFileSync(filePath)).digest("hex")
}

export function isolationMarkerPath(cwd: string): string {
  return path.join(cwd, EV_OAUTH_02_ISOLATION_MARKER)
}

export function credentialPresence(cwd: string): {
  credentialsFilePresent: boolean
  tokenFilePresent: boolean
} {
  return {
    credentialsFilePresent: fs.existsSync(
      path.join(cwd, "credentials", "youtube-oauth.json"),
    ),
    tokenFilePresent: fs.existsSync(
      path.join(cwd, "credentials", "youtube-token.json"),
    ),
  }
}

export function forbiddenDemoArgs(argv: string[]): string[] {
  return FORBIDDEN_ARG_FLAGS.filter((flag) => argv.includes(flag))
}

export function productionEnvironmentBlockers(
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  const blockers: string[] = []
  if (env.VERCEL) {
    blockers.push("Vercel runtime is not an isolated desktop demonstration host")
  }
  if (env.YOUTUBE_WORKER_ALLOW_LIVE === "1") {
    blockers.push("YOUTUBE_WORKER_ALLOW_LIVE is armed")
  }
  if (env.YOUTUBE_WORKER_ALLOW_PROD_JOBS === "1") {
    blockers.push("YOUTUBE_WORKER_ALLOW_PROD_JOBS is armed")
  }
  const databaseUrl = env.DATABASE_URL || env.DIRECT_URL || ""
  if (databaseUrl.includes(PRODUCTION_SUPABASE_PROJECT_REF)) {
    blockers.push("Production database URL is present in this environment")
  }
  return blockers
}

export function parseApprovalRecord(raw: string): Oauth02ApprovalRecord {
  return JSON.parse(raw) as Oauth02ApprovalRecord
}

export function validateApprovalRecord(
  record: Oauth02ApprovalRecord,
  options: { requireDirectorApproval: boolean },
): Oauth02GuardFailure | { ok: true } {
  if (record.milestone !== "EV-OPS-OAUTH-02") {
    return {
      ok: false,
      code: "approval_milestone",
      reason: "Approval record milestone must be EV-OPS-OAUTH-02.",
    }
  }
  if (record.title !== EV_OAUTH_02_TITLE) {
    return {
      ok: false,
      code: "approval_title",
      reason: "Approval record title does not match the demonstration title.",
    }
  }
  if (record.description !== EV_OAUTH_02_DESCRIPTION) {
    return {
      ok: false,
      code: "approval_description",
      reason: "Approval record description does not match the demonstration description.",
    }
  }
  if (record.privacyStatus !== "private") {
    return {
      ok: false,
      code: "approval_privacy",
      reason: "Approval record must require private visibility.",
    }
  }
  if (record.publishAt) {
    return {
      ok: false,
      code: "schedule_present",
      reason: "A schedule is present. The demonstration path refuses scheduled publication.",
    }
  }
  if (record.schedule) {
    return {
      ok: false,
      code: "schedule_present",
      reason: "A schedule is present. The demonstration path refuses scheduled publication.",
    }
  }
  if (record.fileName !== EV_OAUTH_02_FILE_NAME) {
    return {
      ok: false,
      code: "approval_file",
      reason: "Approval record file name must be EV-private-test.mp4.",
    }
  }
  if (record.sha256 !== EV_OAUTH_02_SHA256) {
    return {
      ok: false,
      code: "approval_hash",
      reason: "Approval record hash does not match the approved sample.",
    }
  }
  if (record.intendedChannelTitle !== EV_OAUTH_02_INTENDED_CHANNEL_TITLE) {
    return {
      ok: false,
      code: "approval_channel",
      reason: "Approval record intended channel title must be Echoes & Visions.",
    }
  }
  if (options.requireDirectorApproval) {
    if (record.approved !== true || !record.approvedBy || !record.approvedAt) {
      return {
        ok: false,
        code: "approval_missing",
        reason: "Live upload requires a Director approval record. The hash alone does not grant approval.",
      }
    }
  }
  return { ok: true }
}

export function validateSampleFile(filePath: string): Oauth02GuardFailure | {
  ok: true
  sha256: string
  fileName: string
} {
  const fileName = path.basename(filePath)
  if (fileName !== EV_OAUTH_02_FILE_NAME) {
    return {
      ok: false,
      code: "file_name",
      reason: "The demonstration path accepts only EV-private-test.mp4.",
    }
  }
  if (!fs.existsSync(filePath)) {
    return {
      ok: false,
      code: "file_missing",
      reason: "Approved sample file was not found.",
    }
  }
  const sha256 = sha256File(filePath)
  if (sha256 !== EV_OAUTH_02_SHA256) {
    return {
      ok: false,
      code: "file_hash",
      reason: "Sample file SHA-256 does not match the approved hash.",
    }
  }
  return { ok: true, sha256, fileName }
}

export function buildPrivateUnscheduledInsertBody(): Oauth02DryRunSuccess["requestBody"] {
  return {
    snippet: {
      title: EV_OAUTH_02_TITLE,
      description: EV_OAUTH_02_DESCRIPTION,
    },
    status: {
      privacyStatus: "private",
    },
  }
}

export function assertPrivateUnscheduledBody(body: {
  status?: { privacyStatus?: string; publishAt?: string }
}): Oauth02GuardFailure | { ok: true } {
  if (!body.status || body.status.privacyStatus !== "private") {
    return {
      ok: false,
      code: "privacy",
      reason: "Upload body must use private visibility.",
    }
  }
  if (Object.prototype.hasOwnProperty.call(body.status, "publishAt")) {
    return {
      ok: false,
      code: "schedule_mandatory",
      reason: "Upload body includes publishAt. The demonstration path stops when a schedule is present.",
    }
  }
  return { ok: true }
}

export function preparePrivateDemoDryRun(input: {
  cwd: string
  filePath: string
  approval: Oauth02ApprovalRecord
  argv?: string[]
  env?: NodeJS.ProcessEnv
}): Oauth02GuardFailure | Oauth02DryRunSuccess {
  const forbidden = forbiddenDemoArgs(input.argv || [])
  if (forbidden.length > 0) {
    return {
      ok: false,
      code: "forbidden_args",
      reason: `Demonstration path refused scheduling, job, or visibility arguments: ${forbidden.join(", ")}`,
    }
  }

  const envBlockers = productionEnvironmentBlockers(input.env || process.env)
  if (envBlockers.length > 0) {
    return {
      ok: false,
      code: "environment",
      reason: envBlockers.join("; "),
    }
  }

  const approval = validateApprovalRecord(input.approval, {
    requireDirectorApproval: false,
  })
  if (!approval.ok) return approval

  const sample = validateSampleFile(input.filePath)
  if (!sample.ok) return sample

  const requestBody = buildPrivateUnscheduledInsertBody()
  const bodyCheck = assertPrivateUnscheduledBody(requestBody)
  if (!bodyCheck.ok) return bodyCheck

  return {
    ok: true,
    mode: "dry-run",
    liveUpload: false,
    jobClaimed: false,
    schedule: "disabled",
    privacyStatus: "private",
    publishAt: null,
    title: EV_OAUTH_02_TITLE,
    description: EV_OAUTH_02_DESCRIPTION,
    fileName: sample.fileName,
    sha256: sample.sha256,
    hashMatch: true,
    intendedChannelTitle: EV_OAUTH_02_INTENDED_CHANNEL_TITLE,
    requestBody,
  }
}

export function liveUploadAuthorised(input: {
  argv: string[]
  env?: NodeJS.ProcessEnv
  approval: Oauth02ApprovalRecord
  cwd: string
}): Oauth02GuardFailure | { ok: true } {
  if (!input.argv.includes("--execute-live")) {
    return {
      ok: false,
      code: "live_flag_absent",
      reason: "Live upload stays blocked without --execute-live.",
    }
  }
  const env = input.env || process.env
  if (env[EV_OAUTH_02_LIVE_ENV] !== EV_OAUTH_02_LIVE_ENV_VALUE) {
    return {
      ok: false,
      code: "live_env_absent",
      reason: "Live upload stays blocked until a later Director authorisation sets the live environment gate.",
    }
  }
  if (!fs.existsSync(isolationMarkerPath(input.cwd))) {
    return {
      ok: false,
      code: "isolation_marker_missing",
      reason: "Live upload requires the isolated demonstration marker.",
    }
  }
  const approval = validateApprovalRecord(input.approval, {
    requireDirectorApproval: true,
  })
  if (!approval.ok) return approval
  if (!input.approval.intendedChannelId) {
    return {
      ok: false,
      code: "channel_id_unconfirmed",
      reason: "Live upload requires a Director-confirmed intended channel id.",
    }
  }
  return { ok: true }
}

export type Oauth02YouTubeClient = {
  channels: {
    list: (args: {
      part: string[]
      mine: boolean
    }) => Promise<{
      data: {
        items?: Array<{
          id?: string | null
          snippet?: { title?: string | null; customUrl?: string | null }
        }>
      }
    }>
  }
  videos: {
    insert: (args: {
      part: string[]
      requestBody: Oauth02DryRunSuccess["requestBody"]
      media: { body: ReadStream }
    }) => Promise<{ data: { id?: string | null } }>
  }
}

export async function executePrivateDemoUpload(input: {
  cwd: string
  filePath: string
  approval: Oauth02ApprovalRecord
  argv: string[]
  env?: NodeJS.ProcessEnv
  youtube: Oauth02YouTubeClient
}): Promise<
  | Oauth02GuardFailure
  | {
      ok: true
      mode: "live"
      liveUpload: true
      jobClaimed: false
      privacyStatus: "private"
      publishAt: null
      videoId: string
      channelId: string
      channelTitle: string
    }
> {
  const prepared = preparePrivateDemoDryRun({
    cwd: input.cwd,
    filePath: input.filePath,
    approval: input.approval,
    argv: input.argv,
    env: input.env,
  })
  if (!prepared.ok) return prepared

  const live = liveUploadAuthorised({
    argv: input.argv,
    env: input.env,
    approval: input.approval,
    cwd: input.cwd,
  })
  if (!live.ok) return live

  const channels = await input.youtube.channels.list({
    part: ["snippet"],
    mine: true,
  })
  const channel = channels.data.items?.[0]
  const channelId = channel?.id ? String(channel.id) : ""
  const channelTitle = channel?.snippet?.title
    ? String(channel.snippet.title)
    : ""

  if (!channelId || !channelTitle) {
    return {
      ok: false,
      code: "channel_unidentified",
      reason: "Authorised channel identity could not be read.",
    }
  }
  if (channelTitle !== EV_OAUTH_02_INTENDED_CHANNEL_TITLE) {
    return {
      ok: false,
      code: "channel_title_mismatch",
      reason: "Authorised channel title does not match Echoes & Visions.",
    }
  }
  if (channelId !== input.approval.intendedChannelId) {
    return {
      ok: false,
      code: "channel_id_mismatch",
      reason: "Authorised channel id does not match the Director-confirmed destination.",
    }
  }

  const response = await input.youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: prepared.requestBody,
    media: { body: fs.createReadStream(input.filePath) },
  })

  const videoId = response.data.id ? String(response.data.id) : ""
  if (!videoId) {
    return {
      ok: false,
      code: "upload_unclear",
      reason: "YouTube did not return a video id. Reconcile in Studio before any retry.",
    }
  }

  return {
    ok: true,
    mode: "live",
    liveUpload: true,
    jobClaimed: false,
    privacyStatus: "private",
    publishAt: null,
    videoId,
    channelId,
    channelTitle,
  }
}
