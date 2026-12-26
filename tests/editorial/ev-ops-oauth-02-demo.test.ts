import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { describe, expect, it, vi } from "vitest"
import {
  EV_OAUTH_02_DESCRIPTION,
  EV_OAUTH_02_FILE_NAME,
  EV_OAUTH_02_SHA256,
  EV_OAUTH_02_TITLE,
  assertPrivateUnscheduledBody,
  buildPrivateUnscheduledInsertBody,
  executePrivateDemoUpload,
  forbiddenDemoArgs,
  liveUploadAuthorised,
  preparePrivateDemoDryRun,
  productionEnvironmentBlockers,
  validateApprovalRecord,
  validateSampleFile,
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

const APPROVED_SAMPLE = path.join(
  "/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/internal/ev-ops-oauth-02",
  EV_OAUTH_02_FILE_NAME,
)

function unsignedApproval() {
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
    intendedChannelTitle: "Echoes & Visions",
    intendedChannelId: null,
  }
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
        id: "UCdemoChannelId0001",
        snippet: { title: "Echoes & Visions", customUrl: "@echoes" },
      })
      expect(observed).toEqual({
        id: "UCdemoChannelId0001",
        title: "Echoes & Visions",
        customUrl: "@echoes",
      })
      expect(
        identity.channelIdentityMismatches(observed!, {
          title: "Echoes & Visions",
          id: "UCdemoChannelId0001",
        }),
      ).toEqual([])
      expect(
        identity.channelIdentityMismatches(observed!, {
          title: "The Automation Architect",
        }),
      ).toEqual(["channel title"])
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
              id: "UCconfirmedDemoChannel",
              snippet: { title: "Echoes & Visions" },
            },
          ],
        },
      })
      const marker = path.join(cwd, ".ev-oauth-02-isolated")
      const markerExisted = fs.existsSync(marker)
      if (!markerExisted) {
        fs.writeFileSync(marker, '{"milestone":"EV-OPS-OAUTH-02","isolated":true}\n')
      }

      try {
        const result = await executePrivateDemoUpload({
          cwd,
          filePath: APPROVED_SAMPLE,
          argv: ["--execute-live"],
          env: { EV_OAUTH_02_ALLOW_LIVE_UPLOAD: "DIRECTOR_AUTHORISED" },
          approval: {
            ...unsignedApproval(),
            approved: true,
            approvedBy: "Director",
            approvedAt: "2026-12-27T00:00:00.000Z",
            intendedChannelId: "UCconfirmedDemoChannel",
          },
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
        }
      } finally {
        if (!markerExisted && fs.existsSync(marker)) {
          fs.unlinkSync(marker)
        }
      }
    })
  })
})
