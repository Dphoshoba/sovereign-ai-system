import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { readThreadsEnv } from "../../../../../../lib/social/threads-oauth"
import {
  buildDataDeletionAck,
  parseMetaSignedRequest,
} from "../../../../../../lib/social/threads-meta-signed-request"
import {
  newDeletionConfirmationCode,
  publicOriginFromThreadsRedirect,
  recordThreadsDataDeletionRequest,
  revokeThreadsConnectionForUserId,
  type ThreadsLifecycleStore,
} from "../../../../../../lib/social/threads-lifecycle"
import { getAppUrl } from "@/lib/site-config"

/**
 * Meta Threads Data Deletion Request callback.
 * Verifies signed_request, clears matching Tokens, returns { url, confirmation_code }.
 * Spec: https://developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback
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
    const confirmationCode = newDeletionConfirmationCode()
    const origin = publicOriginFromThreadsRedirect(
      env.config.redirectUri,
      getAppUrl(),
    )
    const statusUrl = `${origin}/api/social/oauth/threads/data-deletion/status?code=${encodeURIComponent(confirmationCode)}`

    const store = prisma as unknown as ThreadsLifecycleStore
    const revoke = await revokeThreadsConnectionForUserId(
      store,
      parsed.userId,
      "data_deletion",
    )

    await recordThreadsDataDeletionRequest(store, {
      userId: parsed.userId,
      confirmationCode,
      statusUrl,
      revoked: revoke.revoked,
      matched: revoke.matched,
    })

    return NextResponse.json(
      buildDataDeletionAck({ statusUrl, confirmationCode }),
    )
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Data deletion handling failed",
      },
      { status: 500 },
    )
  }
}
