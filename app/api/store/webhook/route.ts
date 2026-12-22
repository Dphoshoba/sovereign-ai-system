import { NextRequest, NextResponse } from "next/server"
import { storeDb } from "../../../../lib/store/db"
import { processStoreWebhookEvent } from "../../../../lib/store/fulfilment"
import { storeWebhookSecret, verifyWebhookSignature } from "../../../../lib/store/webhook-verification"

/**
 * M11-04 prototype storefront webhook — signature-verified, idempotent.
 * Fail-closed: any verification failure is a 400 and nothing is processed.
 */
export async function POST(request: NextRequest) {
  let secret: string
  try {
    secret = storeWebhookSecret()
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "not-configured" },
      { status: 503 },
    )
  }

  const rawBody = await request.text()
  const verification = verifyWebhookSignature(
    rawBody,
    request.headers.get("x-store-signature"),
    secret,
  )
  if (!verification.ok) {
    return NextResponse.json(
      { ok: false, error: `signature-verification-failed:${verification.reason}` },
      { status: 400 },
    )
  }

  let event: unknown
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ ok: false, error: "invalid-json" }, { status: 400 })
  }
  if (
    typeof event !== "object" ||
    event === null ||
    typeof (event as { id?: unknown }).id !== "string" ||
    typeof (event as { object?: unknown }).object !== "string"
  ) {
    return NextResponse.json({ ok: false, error: "invalid-event-shape" }, { status: 400 })
  }

  const result = await processStoreWebhookEvent(
    storeDb(),
    event as Parameters<typeof processStoreWebhookEvent>[1],
  )
  // Always 200 once the event is authentic — duplicates and ignored types are
  // normal outcomes, not delivery failures.
  return NextResponse.json({ ok: true, result })
}
