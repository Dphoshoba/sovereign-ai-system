import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { readThreadsEnv } from "../../../../../../lib/social/threads-oauth"
import { parseMetaSignedRequest } from "../../../../../../lib/social/threads-meta-signed-request"
import {
  revokeThreadsConnectionForUserId,
  type ThreadsLifecycleStore,
} from "../../../../../../lib/social/threads-lifecycle"

/**
 * Meta Threads Deauthorize / Uninstall callback.
 * POST body: application/x-www-form-urlencoded with signed_request.
 * Verifies HMAC with THREADS_APP_SECRET; clears matching stored tokens.
 */
export async function POST(req: NextRequest) {
  const env = readThreadsEnv()
  if (!env.ok) {
    return NextResponse.json(
      { ok: false, error: "Threads is not configured." },
      { status: 503 },
    )
  }

  let signedRequest: string | null = null
  try {
    const contentType = req.headers.get("content-type") || ""
    if (contentType.includes("application/json")) {
      const body = (await req.json()) as { signed_request?: string }
      signedRequest = body.signed_request ?? null
    } else {
      const form = await req.formData()
      const value = form.get("signed_request")
      signedRequest = typeof value === "string" ? value : null
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 },
    )
  }

  const parsed = parseMetaSignedRequest(signedRequest, env.config.appSecret)
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 401 })
  }

  try {
    const store = prisma as unknown as ThreadsLifecycleStore
    const result = await revokeThreadsConnectionForUserId(
      store,
      parsed.userId,
      "deauthorize",
    )
    return NextResponse.json({
      ok: true,
      matched: result.matched,
      revoked: result.revoked,
    })
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Deauthorize handling failed",
      },
      { status: 500 },
    )
  }
}
