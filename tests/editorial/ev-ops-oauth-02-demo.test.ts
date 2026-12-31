import * as directorAuthority from "../../lib/youtube/demo/oauth-02-authority"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { describe, expect, it, vi } from "vitest"
import {
  EV_OAUTH_02_DESCRIPTION,
  EV_OAUTH_02_FILE_NAME,
  EV_OAUTH_02_SHA256,
  EV_OAUTH_02_TITLE,
  assertExclusiveDemoMode,
  assertPrivateUnscheduledBody,
  buildPrivateUnscheduledInsertBody,
  computeApprovalDigest,
  executePrivateDemoUpload,
  forbiddenDemoArgs,
  isolationMarkerPath,
  liveUploadAuthorised,
  preparePrivateDemoDryRun,
  productionEnvironmentBlockers,
  validateApprovalRecord,
  validateSampleFile,
  type Oauth02ApprovalRecord,
} from "../../lib/youtube/demo/oauth-02-private-upload"

const cwd = process.cwd()
const identity = require("../../scripts/youtube-auth-identity") as {
  REQUIRED_SCOPES: string[]
  missingRequiredScopes: (scope: string) => string[]
  readChannelIdentity: (channel: unknown) => {
    id: string | null
    title: string | null
    customUrl: string | null
  } | null
  channelIdentityMismatches: (
    identity: { id: string | null; title: string | null },
    expected: { id?: string | null; title?: string | null },
  ) => string[]
}

const FIXTURE_SAMPLE = path.join(
  process.cwd(),
  "tests/fixtures/ev-oauth-02",
  EV_OAUTH_02_FILE_NAME,
)
const STORE_SAMPLE = path.join(
  "/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/internal/ev-ops-oauth-02",
  EV_OAUTH_02_FILE_NAME,
)
const APPROVED_SAMPLE = fs.existsSync(FIXTURE_SAMPLE) ? FIXTURE_SAMPLE : STORE_SAMPLE

function unsignedApproval(): Oauth02ApprovalRecord {
  return {
    milestone: "EV-OPS-OAUTH-02",
    approved: false,
    approvedBy: null,
    approvedAt: null,
    title: EV_OAUTH_02_TITLE,
    description: EV_OAUTH_02_DESCRIPTION,
    privacyStatus: "private",
    publishAt: null,
    schedule: null,
    fileName: EV_OAUTH_02_FILE_NAME,
    sha256: EV_OAUTH_02_SHA256,
    intendedChannelTitle: "The Automation Architect",
    intendedChannelId: "UCmbd1bGgHpnV7RNXd6qG5hg",
  }
}

function signedApproval(
  overrides: Partial<Oauth02ApprovalRecord> = {},
): Oauth02ApprovalRecord {
  const record: Oauth02ApprovalRecord = {
    ...unsignedApproval(),
    approvalId: "oauth-02a-test-001",
    approved: true,
    approvedBy: "Director",
    approvedAt: "2026-12-27T00:00:00.000Z",
    expiresAt: "2026-12-28T00:00:00.000Z",
    intendedChannelId: "UCmbd1bGgHpnV7RNXd6qG5hg",
    ...overrides,
  }
  record.approvalDigest = computeApprovalDigest(record)
  return record
}

function makeIsolatedCwd() {
  const isolated = fs.mkdtempSync(path.join(os.tmpdir(), "ev-oauth-02a-"))
  fs.writeFileSync(
    isolationMarkerPath(isolated),
    '{"milestone":"EV-OPS-OAUTH-02","isolated":true}\n',
  )
  return isolated
}

describe("EV-OPS-OAUTH-02 demonstration readiness", () => {
  describe("OAuth permissions and channel identification in source", () => {
    it("requests only the two YouTube scopes and identifies the authorised channel", () => {
      const auth = fs.readFileSync(path.join(cwd, "scripts/youtube-auth.js"), "utf8")
      expect(auth).toContain("https://www.googleapis.com/auth/youtube.upload")
      expect(auth).toContain("https://www.googleapis.com/auth/youtube.readonly")
      expect(auth).toContain("mine: true")
      expect(auth).toContain("channels.list")
      expect(auth).toContain("Channel id:")
      expect(auth).toContain("youtube.readonly granted")
      expect(auth).toContain("youtube.upload granted")
      expect(auth).toContain("--expected-channel-title")
      expect(auth).not.toMatch(/youtube\.force-ssl|youtubepartner|youtube\.download/)
    })

    it("treats missing upload or readonly scope as a failed grant", () => {
      expect(
        identity.missingRequiredScopes(
          "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly",
        ),
      ).toEqual([])
      expect(
        identity.missingRequiredScopes(
          "https://www.googleapis.com/auth/youtube.upload",
        ),
      ).toEqual(["https://www.googleapis.com/auth/youtube.readonly"])
      expect(identity.REQUIRED_SCOPES).toHaveLength(2)
    })

    it("reads public channel title and id and blocks a destination mismatch", () => {
      const observed = identity.readChannelIdentity({
        id: "UCmbd1bGgHpnV7RNXd6qG5hg",
        snippet: {
          title: "The  Automation Architect",
          customUrl: "@AutomationArchitectLab",
        },
      })
      expect(observed).toEqual({
        id: "UCmbd1bGgHpnV7RNXd6qG5hg",
        title: "The  Automation Architect",
        customUrl: "@AutomationArchitectLab",
      })
      expect(
        identity.channelIdentityMismatches(observed!, {
          title: "The Automation Architect",
          id: "UCmbd1bGgHpnV7RNXd6qG5hg",
          handle: "@AutomationArchitectLab",
        }),
      ).toEqual([])
      expect(
        identity.channelIdentityMismatches(observed!, {
          id: "UCwrongChannel",
        }),
      ).toEqual(["channel id"])
      expect(
        identity.channelIdentityMismatches(
          identity.readChannelIdentity({
            id: "UCmbd1bGgHpnV7RNXd6qG5hg",
            snippet: { title: "Echoes & Visions", customUrl: "@echoes" },
          })!,
          {
            title: "The Automation Architect",
            handle: "@AutomationArchitectLab",
          },
        ),
      ).toEqual(["channel title", "channel handle"])
      expect(fs.readFileSync(path.join(cwd, "scripts/youtube-auth.js"), "utf8")).toContain(
        "Echoes & Visions",
      )
    })
  })

  describe("existing production upload path remains unchanged and unsafe for the demo", () => {
    it("keeps upload.local.ts on stored posts and optional publishAt", () => {
      const src = fs.readFileSync(
        path.join(cwd, "src/lib/youtube/upload.local.ts"),
        "utf8",
      )
      expect(src).toContain("prisma.youTubePost.findUnique")
      expect(src).toContain('privacyStatus: "private"')
      expect(src).toContain("publishAt: post.scheduledFor")
    })

    it("keeps the demonstration modules free of job claiming and prisma", () => {
      const demo = fs.readFileSync(
        path.join(cwd, "lib/youtube/demo/oauth-02-private-upload.ts"),
        "utf8",
      )
      const cli = fs.readFileSync(
        path.join(cwd, "scripts/youtube-oauth-02-private-upload.ts"),
        "utf8",
      )
      expect(demo).not.toMatch(/prisma|youTubePost|aiJob|claimNextYoutubeWorkerJob/)
      expect(cli).not.toMatch(/prisma|youTubePost|aiJob|claimNextYoutubeWorkerJob/)
      expect(demo).toContain('privacyStatus: "private"')
      expect(demo).not.toMatch(/publishAt:\s*post/)
      expect(cli).toContain("assertExclusiveDemoMode")
    })
  })

  describe("execution safety", () => {
    it("rejects simultaneous --dry-run and --execute-live before provider work", () => {
      const result = assertExclusiveDemoMode(["--dry-run", "--execute-live"])
      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.code).toBe("conflicting_mode_flags")
      }
      const dry = preparePrivateDemoDryRun({
        cwd,
        filePath: APPROVED_SAMPLE,
        approval: unsignedApproval(),
        argv: ["--dry-run", "--execute-live"],
        env: {},
      })
      expect(dry.ok).toBe(false)
    })
  })

  describe("private-only unscheduled sample path", () => {
    it("accepts only the approved sample hash and file name", () => {
      expect(fs.existsSync(APPROVED_SAMPLE)).toBe(true)
      const sample = validateSampleFile(APPROVED_SAMPLE)
      expect(sample.ok).toBe(true)
      if (sample.ok) {
        expect(sample.sha256).toBe(EV_OAUTH_02_SHA256)
      }

      const wrongName = path.join(os.tmpdir(), "other-sample.mp4")
      fs.copyFileSync(APPROVED_SAMPLE, wrongName)
      expect(validateSampleFile(wrongName).ok).toBe(false)
    })

    it("rejects media whose bytes do not match the approved hash", () => {
      const wrongDir = fs.mkdtempSync(path.join(os.tmpdir(), "ev-oauth-02a-media-"))
      const wrongFile = path.join(wrongDir, EV_OAUTH_02_FILE_NAME)
      fs.writeFileSync(wrongFile, "incorrect-media")
      const result = validateSampleFile(wrongFile)
      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.code).toBe("file_hash")
      }
    })

    it("builds a private insert body with publishAt absent", () => {
      const body = buildPrivateUnscheduledInsertBody()
      expect(body.status).toEqual({ privacyStatus: "private" })
      expect(body.status).not.toHaveProperty("publishAt")
      expect(assertPrivateUnscheduledBody(body).ok).toBe(true)
      expect(
        assertPrivateUnscheduledBody({
          status: { privacyStatus: "private", publishAt: "2026-12-28T00:00:00.000Z" },
        }).ok,
      ).toBe(false)
    })

    it("refuses schedule, job, and public-visibility arguments", () => {
      expect(forbiddenDemoArgs(["--dry-run", "--schedule"])).toEqual(["--schedule"])
      expect(forbiddenDemoArgs(["--youtubePostId", "abc"])).toEqual([
        "--youtubePostId",
      ])
      expect(forbiddenDemoArgs(["--public"])).toEqual(["--public"])
    })

    it("prepares a dry-run that cannot claim a job or set a schedule", () => {
      const result = preparePrivateDemoDryRun({
        cwd,
        filePath: APPROVED_SAMPLE,
        approval: unsignedApproval(),
        argv: ["--dry-run"],
        env: {},
      })
      expect(result.ok).toBe(true)
      if (result.ok) {
        expect(result.liveUpload).toBe(false)
        expect(result.jobClaimed).toBe(false)
        expect(result.publishAt).toBeNull()
        expect(result.privacyStatus).toBe("private")
        expect(result.requestBody.status).not.toHaveProperty("publishAt")
      }
    })

    it("refuses an approval record that carries a schedule", () => {
      const result = validateApprovalRecord(
        { ...unsignedApproval(), publishAt: "2026-12-28T00:00:00.000Z" },
        { requireDirectorApproval: false },
      )
      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.code).toBe("schedule_present")
      }
    })

    it("rejects an approval whose channel id is not the confirmed destination", () => {
      const result = validateApprovalRecord(
        signedApproval({ intendedChannelId: "UCwrongChannel" }),
        {
          requireDirectorApproval: true,
          now: new Date("2026-12-27T01:00:00.000Z"),
        },
      )
      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.code).toBe("channel_id_unconfirmed")
      }
    })

    it("rejects missing, expired, tampered, and unbound approvals", () => {
      expect(
        validateApprovalRecord(unsignedApproval(), {
          requireDirectorApproval: true,
        }).ok,
      ).toBe(false)

      const expired = signedApproval({ expiresAt: "2026-12-26T00:00:00.000Z" })
      const expiredResult = validateApprovalRecord(expired, {
        requireDirectorApproval: true,
        now: new Date("2026-12-27T00:00:00.000Z"),
      })
      expect(expiredResult.ok).toBe(false)
      if (!expiredResult.ok) {
        expect(expiredResult.code).toBe("approval_expired")
      }

      const tampered = signedApproval()
      tampered.title = "tampered title"
      const tamperedResult = validateApprovalRecord(tampered, {
        requireDirectorApproval: true,
        now: new Date("2026-12-27T01:00:00.000Z"),
      })
      expect(tamperedResult.ok).toBe(false)

      const unbound = signedApproval({ sha256: "0".repeat(64) })
      expect(
        validateApprovalRecord(unbound, {
          requireDirectorApproval: true,
          fileSha256: EV_OAUTH_02_SHA256,
        }).ok,
      ).toBe(false)
    })

    it("blocks live upload without Director gates and keeps production workers disarmed", () => {
      const blocked = liveUploadAuthorised({
        argv: ["--dry-run"],
        env: {},
        approval: unsignedApproval(),
        cwd,
      })
      expect(blocked.ok).toBe(false)
      expect(
        productionEnvironmentBlockers({
          YOUTUBE_WORKER_ALLOW_PROD_JOBS: "1",
        }),
      ).toContain("YOUTUBE_WORKER_ALLOW_PROD_JOBS is armed")
    })

    it("rehearses a mocked private insert after identity checks", async () => {
      const insert = vi.fn().mockResolvedValue({ data: { id: "mockPrivateVideo" } })
      const list = vi.fn().mockResolvedValue({
        data: {
          items: [
            {
              id: "UCmbd1bGgHpnV7RNXd6qG5hg",
              snippet: { title: "The  Automation Architect" },
            },
          ],
        },
      })
      const isolated = makeIsolatedCwd()
      const result = await executePrivateDemoUpload({
        cwd: isolated,
        filePath: APPROVED_SAMPLE,
        argv: ["--rehearse-mocked"],
        env: {},
        now: new Date("2026-12-27T01:00:00.000Z"),
        approval: signedApproval(),
        youtube: {
          channels: { list },
          videos: { insert },
        },
      })

      expect(result.ok).toBe(true)
      expect(list).toHaveBeenCalledWith({ part: ["snippet"], mine: true })
      expect(insert).toHaveBeenCalledTimes(1)
      const insertArg = insert.mock.calls[0]?.[0]
      expect(insertArg.requestBody.status).toEqual({ privacyStatus: "private" })
      expect(insertArg.requestBody.status.publishAt).toBeUndefined()
      if (result.ok) {
        expect(result.videoId).toBe("mockPrivateVideo")
        expect(result.jobClaimed).toBe(false)
        expect(result.liveUpload).toBe(false)
        expect(result.channelId).toBe("UCmbd1bGgHpnV7RNXd6qG5hg")
      }
    })

    it("rejects a matching title when the authorised channel id differs", async () => {
      const isolated = makeIsolatedCwd()
      const insert = vi.fn()
      const result = await executePrivateDemoUpload({
        cwd: isolated,
        filePath: APPROVED_SAMPLE,
        argv: ["--rehearse-mocked"],
        now: new Date("2026-12-27T01:00:00.000Z"),
        approval: signedApproval({ approvalId: "oauth-02c-wrong-id" }),
        youtube: {
          channels: {
            list: async () => ({
              data: {
                items: [
                  {
                    id: "UCwrongChannel",
                    snippet: {
                      title: "The Automation Architect",
                      customUrl: "@AutomationArchitectLab",
                    },
                  },
                ],
              },
            }),
          },
          videos: { insert },
        },
      })
      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.code).toBe("channel_id_mismatch")
      }
      expect(insert).not.toHaveBeenCalled()
    })

    it("rejects a mocked channel mismatch and a reused approval", async () => {
      const isolated = makeIsolatedCwd()
      const mismatch = await executePrivateDemoUpload({
        cwd: isolated,
        filePath: APPROVED_SAMPLE,
        argv: ["--rehearse-mocked"],
        now: new Date("2026-12-27T01:00:00.000Z"),
        approval: signedApproval({ approvalId: "oauth-02a-mismatch" }),
        youtube: {
          channels: {
            list: async () => ({
              data: {
                items: [
                  {
                    id: "UCwrong",
                    snippet: { title: "The Automation Architect" },
                  },
                ],
              },
            }),
          },
          videos: {
            insert: vi.fn(),
          },
        },
      })
      expect(mismatch.ok).toBe(false)
      if (!mismatch.ok) {
        expect(mismatch.code).toBe("channel_id_mismatch")
      }

      const isolatedHappy = makeIsolatedCwd()
      const youtube = {
        channels: {
          list: async () => ({
            data: {
              items: [
                {
                  id: "UCmbd1bGgHpnV7RNXd6qG5hg",
                  snippet: { title: "The  Automation Architect" },
                },
              ],
            },
          }),
        },
        videos: {
          insert: vi.fn().mockResolvedValue({ data: { id: "mockPrivateVideo" } }),
        },
      }
      const first = await executePrivateDemoUpload({
        cwd: isolatedHappy,
        filePath: APPROVED_SAMPLE,
        argv: ["--rehearse-mocked"],
        now: new Date("2026-12-27T01:00:00.000Z"),
        approval: signedApproval({ approvalId: "oauth-02a-once" }),
        youtube,
      })
      expect(first.ok).toBe(true)
      const second = await executePrivateDemoUpload({
        cwd: isolatedHappy,
        filePath: APPROVED_SAMPLE,
        argv: ["--rehearse-mocked"],
        now: new Date("2026-12-27T01:00:00.000Z"),
        approval: signedApproval({ approvalId: "oauth-02a-once" }),
        youtube,
      })
      expect(second.ok).toBe(false)
      if (!second.ok) {
        expect(second.code).toBe("approval_already_used")
      }
    })

    it("refuses automatic retry after an ambiguous provider outcome", async () => {
      const isolated = makeIsolatedCwd()
      const youtube = {
        channels: {
          list: async () => ({
            data: {
              items: [
                {
                  id: "UCmbd1bGgHpnV7RNXd6qG5hg",
                  snippet: { title: "The  Automation Architect" },
                },
              ],
            },
          }),
        },
        videos: {
          insert: vi.fn().mockRejectedValue(new Error("socket hang up")),
        },
      }
      const first = await executePrivateDemoUpload({
        cwd: isolated,
        filePath: APPROVED_SAMPLE,
        argv: ["--rehearse-mocked"],
        now: new Date("2026-12-27T01:00:00.000Z"),
        approval: signedApproval({ approvalId: "oauth-02a-ambiguous" }),
        youtube,
      })
      expect(first.ok).toBe(false)
      if (!first.ok) {
        expect(first.code).toBe("upload_unclear")
      }
      const retry = await executePrivateDemoUpload({
        cwd: isolated,
        filePath: APPROVED_SAMPLE,
        argv: ["--rehearse-mocked"],
        now: new Date("2026-12-27T01:00:00.000Z"),
        approval: signedApproval({ approvalId: "oauth-02a-ambiguous" }),
        youtube,
      })
      expect(retry.ok).toBe(false)
      if (!retry.ok) {
        expect(retry.code).toBe("ambiguous_outcome_no_retry")
      }
      expect(youtube.videos.insert).toHaveBeenCalledTimes(1)
    })
  })
})

it("refuses a self-computed digest even when the live environment flag is present", () => {
  const result = liveUploadAuthorised({
    cwd: makeIsolatedCwd(),
    argv: ["--execute-live"],
    env: { EV_OAUTH_02_ALLOW_LIVE_UPLOAD: "DIRECTOR_AUTHORISED" },
    approval: signedApproval(),
    now: new Date("2026-12-27T01:00:00.000Z"),
  })
  expect(result).toMatchObject({ ok: false, code: "director_signature_required" })
})

it("keeps the live gate closed even when signature verification succeeds", () => {
  const verifier = vi.spyOn(directorAuthority, "verifyPinnedApproval").mockReturnValue(true)
  try {
    const result = liveUploadAuthorised({
      cwd: makeIsolatedCwd(),
      argv: ["--execute-live"],
      env: { EV_OAUTH_02_ALLOW_LIVE_UPLOAD: "DIRECTOR_AUTHORISED" },
      approval: signedApproval(),
      now: new Date("2026-12-27T01:00:00.000Z"),
    })
    expect(verifier).toHaveBeenCalledOnce()
    expect(result).toMatchObject({ ok: false, code: "live_policy_disabled" })
  } finally {
    verifier.mockRestore()
  }
})
