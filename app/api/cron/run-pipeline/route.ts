import { NextRequest, NextResponse } from "next/server"
import {
  authorizeCronRequest,
  cronUnauthorizedResponse,
} from "../../../../lib/publishing/cron-auth"
import {
  trustedInternalUrl,
  trustedOriginUnavailableResponse,
} from "../../../../lib/publishing/trusted-internal-origin"
import { publishDueArticles } from "../../../../lib/publishing/publish-due-articles"

type StageResult = {
  stage: string
  ok: boolean
  message?: string
  data?: unknown
}

/**
 * Daily pipeline: discovery (unchanged cadence) + in-process publish.
 * Publish no longer HTTP self-fetches /api/cron/publish-scheduled — that path
 * failed auth on the deployment host while the outer cron still returned 200.
 * Overall ok reflects the publish stage, not discovery.
 */
export async function GET(request: NextRequest) {
  const auth = authorizeCronRequest(request)
  if (!auth.ok) {
    return cronUnauthorizedResponse()
  }

  const discoveryUrl = trustedInternalUrl("/api/discovery/scheduled-run")
  if (!discoveryUrl) return trustedOriginUnavailableResponse()

  const startedAt = new Date()
  const authorization = request.headers.get("authorization") || ""
  const results: StageResult[] = []

  try {
    const discoveryRes = await fetch(discoveryUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authorization,
      },
      body: JSON.stringify({
        saveLimit: 10,
        generateLimit: 1,
      }),
    })

    const discoveryData = await discoveryRes.json().catch(() => ({}))

    results.push({
      stage: "discovery",
      ok: Boolean(discoveryRes.ok && discoveryData?.ok),
      message: discoveryData?.ok
        ? `Generated ${
            discoveryData?.result?.generatedCount ??
            discoveryData?.generatedCount ??
            0
          } article(s)`
        : discoveryData?.error || "Discovery failed",
      data: {
        status: discoveryRes.status,
        ok: discoveryData?.ok ?? false,
        note: "Discovery remains HTTP self-fetch; failure is non-blocking for publish.",
      },
    })
  } catch (error) {
    results.push({
      stage: "discovery",
      ok: false,
      message:
        error instanceof Error ? error.message : "Discovery stage failed",
      data: {
        note: "Discovery remains HTTP self-fetch; failure is non-blocking for publish.",
      },
    })
  }

  let publishOk = false
  try {
    const publishData = await publishDueArticles({
      source: "vercel-pipeline",
    })

    publishOk = publishData.ok === true
    const zeroDue = publishData.eligible === 0 && publishData.published === 0
    results.push({
      stage: "publish",
      ok: publishOk,
      message: publishOk
        ? zeroDue
          ? "Publish executed; no due articles"
          : `Published ${publishData.published} article(s)`
        : "Publish execution reported failure",
      data: {
        invocationId: publishData.invocationId,
        eligible: publishData.eligible,
        published: publishData.published,
        skipped: publishData.skipped,
        failed: publishData.failed,
        publishedIds: publishData.publishedIds,
        skippedItems: publishData.skippedItems,
        failedItems: publishData.failedItems,
        xOutcomes: publishData.xOutcomes,
        linkedinOutcomes: publishData.linkedinOutcomes,
        newsletterOutcomes: publishData.newsletterOutcomes,
        execution: zeroDue ? "success_zero_due" : "success_with_work",
      },
    })
  } catch (error) {
    publishOk = false
    results.push({
      stage: "publish",
      ok: false,
      message:
        error instanceof Error ? error.message : "Publish stage failed",
      data: { execution: "failed" },
    })
  }

  const finishedAt = new Date()
  const discovery = results.find((r) => r.stage === "discovery")
  const publish = results.find((r) => r.stage === "publish")

  console.info(
    JSON.stringify({
      event: "run-pipeline",
      ok: publishOk,
      publishOk,
      discoveryOk: discovery?.ok ?? false,
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
    }),
  )

  return NextResponse.json(
    {
      ok: publishOk,
      publishOk,
      discoveryOk: discovery?.ok ?? false,
      startedAt,
      finishedAt,
      results,
      publish: publish?.data ?? null,
    },
    { status: publishOk ? 200 : 500 },
  )
}
