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

import { directorPolicy, reserveOnce, verifyPinnedApproval } from "./oauth-02-authority"
import { createHash } from "node:crypto"
import fs, { type ReadStream } from "node:fs"
import path from "node:path"

export const EV_OAUTH_02_TITLE = "EV-OAUTH-02 private upload test"
export const EV_OAUTH_02_DESCRIPTION =
  "Sample media for the Echoes & Visions operator demonstration."
export const EV_OAUTH_02_OAUTH_APP_NAME = "Echoes & Visions"
export const EV_OAUTH_02_FILE_NAME = "EV-private-test.mp4"
export const EV_OAUTH_02_SHA256 =
  "364839f1fea5cfd1d8891e30d40b8e65ad180a2ab557ff4d8c1be98ecce249bd"
export const EV_OAUTH_02_INTENDED_CHANNEL_TITLE = "The Automation Architect"
export const EV_OAUTH_02_INTENDED_CHANNEL_HANDLE = "@AutomationArchitectLab"
export const EV_OAUTH_02_INTENDED_CHANNEL_ID = "UCmbd1bGgHpnV7RNXd6qG5hg"

export function normaliseChannelTitle(title: string): string {
  return title.trim().replace(/\s+/g, " ")
}

export function channelHandleMatches(
  observed: string | null | undefined,
  expected = EV_OAUTH_02_INTENDED_CHANNEL_HANDLE,
): boolean {
  if (!observed) return false
  const left = observed.replace(/^@/, "").toLowerCase()
  const right = expected.replace(/^@/, "").toLowerCase()
  return left === right
}

export const EV_OAUTH_02_ISOLATION_MARKER = ".ev-oauth-02-isolated"
export const EV_OAUTH_02_LEDGER_FILE = ".ev-oauth-02-approval-ledger.json"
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

const MODE_FLAGS = ["--dry-run", "--execute-live", "--rehearse-mocked"] as const

export type Oauth02ApprovalRecord = {
  milestone?: string
  approvalId?: string | null
  approved?: boolean
  approvedBy?: string | null
  approvedAt?: string | null
  expiresAt?: string | null
  directorSignature?: string | null
  approvalDigest?: string | null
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

export type Oauth02LedgerStatus = "in_flight" | "consumed" | "ambiguous"

export type Oauth02LedgerEntry = {
  approvalId: string
  sha256: string
  channelId: string | null
  status: Oauth02LedgerStatus
  videoId?: string | null
  recordedAt: string
}

export type Oauth02Ledger = {
  milestone: "EV-OPS-OAUTH-02"
  entries: Oauth02LedgerEntry[]
}

export function sha256File(filePath: string): string {
  return createHash("sha256").update(fs.readFileSync(filePath)).digest("hex")
}

export function isolationMarkerPath(cwd: string): string {
  return path.join(cwd, EV_OAUTH_02_ISOLATION_MARKER)
}

export function approvalLedgerPath(cwd: string): string {
  return path.join(cwd, EV_OAUTH_02_LEDGER_FILE)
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

export function selectedDemoModes(argv: string[]): string[] {
  return MODE_FLAGS.filter((flag) => argv.includes(flag))
}

export function assertExclusiveDemoMode(
  argv: string[],
): Oauth02GuardFailure | { ok: true; mode: "dry-run" | "execute-live" | "rehearse-mocked" } {
  const modes = selectedDemoModes(argv)
  if (modes.length > 1) {
    return {
      ok: false,
      code: "conflicting_mode_flags",
      reason:
        "Simultaneous demonstration mode flags are refused before credential access or provider calls.",
    }
  }
  if (modes[0] === "--execute-live") {
    return { ok: true, mode: "execute-live" }
  }
  if (modes[0] === "--rehearse-mocked") {
    return { ok: true, mode: "rehearse-mocked" }
  }
  return { ok: true, mode: "dry-run" }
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

export function canonicalApprovalBinding(record: Oauth02ApprovalRecord) {
  return {
    approvalId: record.approvalId ?? null,
    approved: record.approved === true,
    approvedAt: record.approvedAt ?? null,
    approvedBy: record.approvedBy ?? null,
    description: record.description ?? null,
    expiresAt: record.expiresAt ?? null,
    fileName: record.fileName ?? null,
    intendedChannelId: record.intendedChannelId ?? null,
    intendedChannelTitle: record.intendedChannelTitle ?? null,
    milestone: record.milestone ?? null,
    privacyStatus: record.privacyStatus ?? null,
    publishAt: record.publishAt ?? null,
    sha256: record.sha256 ?? null,
    title: record.title ?? null,
  }
}

export function computeApprovalDigest(record: Oauth02ApprovalRecord): string {
  return createHash("sha256")
    .update(JSON.stringify(canonicalApprovalBinding(record)))
    .digest("hex")
}

export function validateApprovalRecord(
  record: Oauth02ApprovalRecord,
  options: {
    requireDirectorApproval: boolean
    now?: Date
    fileSha256?: string
  },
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
  if (options.fileSha256 && record.sha256 !== options.fileSha256) {
    return {
      ok: false,
      code: "approval_media_mismatch",
      reason: "Approval record SHA-256 is not bound to the supplied media file.",
    }
  }
  if (record.intendedChannelTitle !== EV_OAUTH_02_INTENDED_CHANNEL_TITLE) {
    return {
      ok: false,
      code: "approval_channel",
      reason: "Approval record intended channel title must be The Automation Architect.",
    }
  }
  if (record.intendedChannelId !== EV_OAUTH_02_INTENDED_CHANNEL_ID) {
    return {
      ok: false,
      code: "channel_id_unconfirmed",
      reason:
        "Approval record intended channel id must be the Director-confirmed destination UCmbd1bGgHpnV7RNXd6qG5hg.",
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
    if (!record.approvalId) {
      return {
        ok: false,
        code: "approval_id_missing",
        reason: "Director approval requires a unique approval id for single-use protection.",
      }
    }
    if (record.intendedChannelId !== EV_OAUTH_02_INTENDED_CHANNEL_ID) {
      return {
        ok: false,
        code: "channel_id_unconfirmed",
        reason: "Live upload requires the Director-confirmed intended channel id.",
      }
    }
    if (!record.expiresAt || Number.isNaN(Date.parse(record.expiresAt))) {
      return {
        ok: false,
        code: "approval_expiry_missing",
        reason: "Director approval requires a valid expiresAt timestamp.",
      }
    }
    const now = options.now ?? new Date()
    if (now.getTime() >= Date.parse(record.expiresAt)) {
      return {
        ok: false,
        code: "approval_expired",
        reason: "Director approval has expired.",
      }
    }
    const expectedDigest = computeApprovalDigest(record)
    if (!record.approvalDigest || record.approvalDigest !== expectedDigest) {
      return {
        ok: false,
        code: "approval_unauthentic",
        reason: "Approval digest does not match the bound approval fields.",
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

export function readApprovalLedger(cwd: string): Oauth02Ledger {
  const ledgerPath = approvalLedgerPath(cwd)
  if (!fs.existsSync(ledgerPath)) {
    return { milestone: "EV-OPS-OAUTH-02", entries: [] }
  }
  const parsed = JSON.parse(fs.readFileSync(ledgerPath, "utf8")) as Oauth02Ledger
  return {
    milestone: "EV-OPS-OAUTH-02",
    entries: Array.isArray(parsed.entries) ? parsed.entries : [],
  }
}

export function writeApprovalLedger(cwd: string, ledger: Oauth02Ledger) {
  fs.writeFileSync(approvalLedgerPath(cwd), `${JSON.stringify(ledger, null, 2)}\n`)
}

export function findLedgerEntry(
  ledger: Oauth02Ledger,
  approvalId: string,
): Oauth02LedgerEntry | undefined {
  return ledger.entries.find((entry) => entry.approvalId === approvalId)
}

export function assertApprovalUnused(
  cwd: string,
  approvalId: string,
): Oauth02GuardFailure | { ok: true } {
  const existing = findLedgerEntry(readApprovalLedger(cwd), approvalId)
  if (!existing) return { ok: true }
  if (existing.status === "ambiguous" || existing.status === "in_flight") {
    return {
      ok: false,
      code: "ambiguous_outcome_no_retry",
      reason:
        "A previous demonstration upload outcome is ambiguous. Reconcile in Studio before any retry.",
    }
  }
  return {
    ok: false,
    code: "approval_already_used",
    reason: "This Director approval has already been consumed. Duplicate uploads are refused.",
  }
}

export function recordLedgerStatus(
  cwd: string,
  entry: Oauth02LedgerEntry,
) {
  const ledger = readApprovalLedger(cwd)
  const next = ledger.entries.filter((item) => item.approvalId !== entry.approvalId)
  next.push(entry)
  writeApprovalLedger(cwd, { milestone: "EV-OPS-OAUTH-02", entries: next })
}

export function preparePrivateDemoDryRun(input: {
  cwd: string
  filePath: string
  approval: Oauth02ApprovalRecord
  argv?: string[]
  env?: NodeJS.ProcessEnv
}): Oauth02GuardFailure | Oauth02DryRunSuccess {
  const mode = assertExclusiveDemoMode(input.argv || [])
  if (!mode.ok) return mode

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

  const sample = validateSampleFile(input.filePath)
  if (!sample.ok) return sample

  const approval = validateApprovalRecord(input.approval, {
    requireDirectorApproval: false,
    fileSha256: sample.sha256,
  })
  if (!approval.ok) return approval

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
  now?: Date
  fileSha256?: string
}): Oauth02GuardFailure | { ok: true } {
  const mode = assertExclusiveDemoMode(input.argv)
  if (!mode.ok) return mode
  if (mode.mode !== "execute-live" && mode.mode !== "rehearse-mocked") {
    return {
      ok: false,
      code: "live_flag_absent",
      reason: "Live upload stays blocked without --execute-live.",
    }
  }
  const env = input.env || process.env
  if (
    mode.mode === "execute-live" &&
    env[EV_OAUTH_02_LIVE_ENV] !== EV_OAUTH_02_LIVE_ENV_VALUE
  ) {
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
    now: input.now,
    fileSha256: input.fileSha256,
  })
  if (!approval.ok) return approval
  if (mode.mode === "execute-live") {
    const record = input.approval
    if (typeof record.approvalId !== "string" || !record.approvalId.trim() ||
        !verifyPinnedApproval(computeApprovalDigest(record), record.directorSignature)) {
      return { ok: false, code: "director_signature_required",
        reason: "Live approval requires a trusted Director signature." }
    }
    if (!directorPolicy()) {
      return { ok: false, code: "live_policy_disabled",
        reason: "Director identity is pinned for offline review only. Live execution is disabled." }
    }
  }
  return assertApprovalUnused(input.cwd, String(input.approval.approvalId))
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
  now?: Date
}): Promise<
  | Oauth02GuardFailure
  | {
      ok: true
      mode: "live" | "rehearse-mocked"
      liveUpload: boolean
      jobClaimed: false
      privacyStatus: "private"
      publishAt: null
      videoId: string
      channelId: string
      channelTitle: string
    }
> {
  const mode = assertExclusiveDemoMode(input.argv)
  if (!mode.ok) return mode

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
    now: input.now,
    fileSha256: prepared.sha256,
  })
  if (!live.ok) return live

  const approvalId = String(input.approval.approvalId)
  const root = mode.mode === "execute-live" ? directorPolicy()?.reservationRoot : input.cwd
  if (!root || !reserveOnce(root, approvalId)) {
    return { ok: false, code: "reservation_refused",
      reason: "Approval already reserved or storage unavailable. Stop and reconcile." }
  }
  recordLedgerStatus(input.cwd, {
    approvalId,
    sha256: prepared.sha256,
    channelId: input.approval.intendedChannelId ?? null,
    status: "in_flight",
    recordedAt: (input.now ?? new Date()).toISOString(),
  })

  try {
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
      recordLedgerStatus(input.cwd, {
        approvalId,
        sha256: prepared.sha256,
        channelId: channelId || null,
        status: "ambiguous",
        recordedAt: (input.now ?? new Date()).toISOString(),
      })
      return {
        ok: false,
        code: "channel_unidentified",
        reason: "Authorised channel identity could not be read.",
      }
    }
    if (normaliseChannelTitle(channelTitle) !== EV_OAUTH_02_INTENDED_CHANNEL_TITLE) {
      recordLedgerStatus(input.cwd, {
        approvalId,
        sha256: prepared.sha256,
        channelId,
        status: "consumed",
        recordedAt: (input.now ?? new Date()).toISOString(),
      })
      return {
        ok: false,
        code: "channel_title_mismatch",
        reason: "Authorised channel title does not match The Automation Architect.",
      }
    }
    if (
      channelId !== EV_OAUTH_02_INTENDED_CHANNEL_ID ||
      channelId !== input.approval.intendedChannelId
    ) {
      recordLedgerStatus(input.cwd, {
        approvalId,
        sha256: prepared.sha256,
        channelId,
        status: "consumed",
        recordedAt: (input.now ?? new Date()).toISOString(),
      })
      return {
        ok: false,
        code: "channel_id_mismatch",
        reason: "Authorised channel id does not match the Director-confirmed destination.",
      }
    }
    const customUrl = channel?.snippet && "customUrl" in channel.snippet
      ? channel.snippet.customUrl
      : null
    if (customUrl && !channelHandleMatches(String(customUrl))) {
      recordLedgerStatus(input.cwd, {
        approvalId,
        sha256: prepared.sha256,
        channelId,
        status: "consumed",
        recordedAt: (input.now ?? new Date()).toISOString(),
      })
      return {
        ok: false,
        code: "channel_handle_mismatch",
        reason: "Authorised channel handle does not match @AutomationArchitectLab.",
      }
    }

    const response = await input.youtube.videos.insert({
      part: ["snippet", "status"],
      requestBody: prepared.requestBody,
      media: { body: fs.createReadStream(input.filePath) },
    })

    const videoId = response.data.id ? String(response.data.id) : ""
    if (!videoId) {
      recordLedgerStatus(input.cwd, {
        approvalId,
        sha256: prepared.sha256,
        channelId,
        status: "ambiguous",
        recordedAt: (input.now ?? new Date()).toISOString(),
      })
      return {
        ok: false,
        code: "upload_unclear",
        reason: "YouTube did not return a video id. Reconcile in Studio before any retry.",
      }
    }

    recordLedgerStatus(input.cwd, {
      approvalId,
      sha256: prepared.sha256,
      channelId,
      status: "consumed",
      videoId,
      recordedAt: (input.now ?? new Date()).toISOString(),
    })

    return {
      ok: true,
      mode: mode.mode === "rehearse-mocked" ? "rehearse-mocked" : "live",
      liveUpload: mode.mode === "execute-live",
      jobClaimed: false,
      privacyStatus: "private",
      publishAt: null,
      videoId,
      channelId,
      channelTitle,
    }
  } catch (error) {
    recordLedgerStatus(input.cwd, {
      approvalId,
      sha256: prepared.sha256,
      channelId: input.approval.intendedChannelId ?? null,
      status: "ambiguous",
      recordedAt: (input.now ?? new Date()).toISOString(),
    })
    return {
      ok: false,
      code: "upload_unclear",
      reason:
        error instanceof Error
          ? `Provider outcome is ambiguous: ${error.message}. Reconcile in Studio before any retry.`
          : "Provider outcome is ambiguous. Reconcile in Studio before any retry.",
    }
  }
}

export function createMockYouTubeClient(input: {
  channelId: string
  channelTitle: string
  customUrl?: string | null
  videoId?: string | null
  insertImpl?: Oauth02YouTubeClient["videos"]["insert"]
}): Oauth02YouTubeClient {
  return {
    channels: {
      list: async () => ({
        data: {
          items: [
            {
              id: input.channelId,
              snippet: {
                title: input.channelTitle,
                customUrl:
                  input.customUrl === undefined
                    ? EV_OAUTH_02_INTENDED_CHANNEL_HANDLE
                    : input.customUrl,
              },
            },
          ],
        },
      }),
    },
    videos: {
      insert:
        input.insertImpl ||
        (async () => ({
          data: { id: input.videoId === undefined ? "mockPrivateVideo" : input.videoId },
        })),
    },
  }
}
