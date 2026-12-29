/** In-process providers for the connected Preview verification tests. */

import type { R2Credential } from "../../lib/youtube/ev-r11/credentials"
import type { GitHubGet } from "../../lib/youtube/ev-r11/github-environment"
import { R11_PREVIEW_BUCKET, R11_PRODUCTION_BUCKET, R11_R2_ENDPOINT } from "../../lib/youtube/ev-r11/evidence"
import { R11_PREVIEW_VERIFY_REF } from "../../lib/youtube/ev-r11/preview-verify"
import { R11_CHANNELS_URL, R11_READONLY_SCOPE, R11_TOKEN_URL } from "../../lib/youtube/ev-r11/readonly-youtube"
import { signRequest } from "../../lib/youtube/ev-r11/sigv4"
import { FakeR2 } from "./fake-r2"

export const READ: R2Credential = { role: "executor-read", bucket: R11_PREVIEW_BUCKET, accessKeyId: "a".repeat(32), secretAccessKey: "b".repeat(64), expiresAt: "" }
export const WRITE: R2Credential = { role: "staging-write", bucket: R11_PREVIEW_BUCKET, accessKeyId: "c".repeat(32), secretAccessKey: "d".repeat(64), expiresAt: "" }
export const PREVIEW_DB = "postgresql://ev_r11_executor.emmzoeeaznhpwevqprkn:fixturepass@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres"
export const clientJson = (extra: object = {}) => JSON.stringify({ installed: { client_id: "123456789-preview.apps.googleusercontent.com", client_secret: "fixtureclientsecret", project_id: "ev-r11-youtube-preview", ...extra } })
export const TOKEN_JSON = JSON.stringify({ refresh_token: "fixturerefresh" })
export const CHANNEL = { id: "UCmbd1bGgHpnV7RNXd6qG5hg", snippet: { title: "The Automation Architect", customUrl: "@AutomationArchitectLab" } }

export const previewEnv = (extra: Record<string, string | undefined> = {}): Record<string, string | undefined> => ({
  GITHUB_ACTIONS: "true",
  GITHUB_REPOSITORY: "Dphoshoba/sovereign-ai-system",
  GITHUB_REF: R11_PREVIEW_VERIFY_REF,
  GITHUB_RUN_ATTEMPT: "1",
  GITHUB_RUN_NUMBER: "3",
  GITHUB_RUN_ID: "42",
  EV_R11_STAGING_PRESENT: "false",
  EV_R11_R2_READ_ACCESS_KEY_ID: READ.accessKeyId,
  EV_R11_R2_READ_SECRET_ACCESS_KEY: READ.secretAccessKey,
  EV_R11_R2_READ_EXPIRES_AT: "2027-01-04T00:00:00Z",
  EV_R11_DATABASE_URL: PREVIEW_DB,
  YOUTUBE_OAUTH_CLIENT_JSON: clientJson(),
  YOUTUBE_TOKEN_JSON: TOKEN_JSON,
  ...extra,
})

const xml = (status: number, code: string) => new Response(`<Error><Code>${code}</Code></Error>`, { status })

export class FakePreview {
  readonly r2 = new FakeR2([READ, WRITE])
  readonly google: string[] = []
  token: () => Response | Promise<Response> = () => Response.json({ token_type: "Bearer", access_token: "fixtureaccess", scope: R11_READONLY_SCOPE, refresh_token_expires_in: 500000 })
  channel: () => Response | Promise<Response> = () => Response.json({ items: [CHANNEL] })
  writeStatus?: Response
  listDenied = false
  publicBucket = false
  productionStatus?: number
  branch = "cursor/ev-r11-preview-verify-19ea"

  readonly github: GitHubGet = async (path) => ({
    status: 200,
    body: path.endsWith("policies")
      ? { total_count: 1, branch_policies: [{ name: this.branch, type: "branch" }] }
      : { name: "ev-r11-youtube-preview", deployment_branch_policy: { protected_branches: false, custom_branch_policies: true } },
  })

  readonly request: typeof fetch = async (input, init = {}) => {
    const href = String(input)
    const method = init.method ?? "GET"
    if (href === R11_TOKEN_URL) {
      this.google.push(href)
      return this.token()
    }
    if (href === R11_CHANNELS_URL) {
      this.google.push(href)
      return this.channel()
    }
    const url = new URL(href)
    if (url.origin !== R11_R2_ENDPOINT) throw new Error(`unexpected ${href}`)
    const headers = new Headers(init.headers)
    const auth = headers.get("authorization")
    if (!auth && this.publicBucket) return new Response("<ListBucketResult/>")
    if (auth && method === "PUT" && this.writeStatus) return this.writeStatus
    if (this.productionStatus && url.pathname.startsWith(`/${R11_PRODUCTION_BUCKET}/`)) {
      this.r2.calls.push({ method, path: url.pathname })
      return new Response(null, { status: this.productionStatus })
    }
    if (url.pathname !== `/${R11_PREVIEW_BUCKET}`) return this.r2.request(input, init)
    this.r2.calls.push({ method, path: url.pathname })
    if (!auth) return xml(400, "InvalidArgument")
    const d = headers.get("x-amz-date") ?? ""
    const now = Date.parse(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T${d.slice(9, 11)}:${d.slice(11, 13)}:${d.slice(13, 15)}Z`)
    const expected = signRequest({ method, url, payloadHash: headers.get("x-amz-content-sha256") ?? "", credentials: READ, region: "auto", now })
    if (expected.authorization !== auth || this.r2.revoked.has(READ.accessKeyId)) return xml(401, "Unauthorized")
    if (method === "HEAD") return new Response(null, { status: 200 })
    if (this.listDenied) return xml(403, "AccessDenied")
    return new Response(`<ListBucketResult><Name>${R11_PREVIEW_BUCKET}</Name>${this.r2.objects.size ? "<Contents></Contents>" : ""}</ListBucketResult>`)
  }
}
