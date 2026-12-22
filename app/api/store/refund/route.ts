import { NextRequest, NextResponse } from "next/server"
import { storeDb } from "../../../../lib/store/db"
import { requireEditorAuth } from "../../../../lib/publishing/require-editor-auth"
import { signWebhookPayload, storeWebhookSecret } from "../../../../lib/store/webhook-verification"

/**
 * M11-04 prototype refund simulator — editor-only. Signs a `charge.refunded`
 * event and delivers it through the same verified webhook path; the
 * fulfilment layer revokes the order's entitlements (flag, never delete).
 */
export async function POST(request: NextRequest) {
  const auth = await requireEditorAuth()
  if (!auth.ok) return auth.response

  let secret: string
  try {
    secret = storeWebhookSecret()
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "not-configured" },
      { status: 503 },
    )
  }

  const body = (await request.json().catch(() => null)) as { orderId?: string } | null
  const orderId = body?.orderId
  if (typeof orderId !== "string" || orderId.length === 0) {
    return NextResponse.json({ ok: false, error: "orderId-required" }, { status: 400 })
  }
  const order = await storeDb().storeOrder.findUnique({ where: { id: orderId } })
  if (!order) {
    return NextResponse.json({ ok: false, error: "unknown-order" }, { status: 404 })
  }
  if (order.userId !== auth.actor) {
    return NextResponse.json({ ok: false, error: "not-your-order" }, { status: 403 })
  }

  const event = {
    id: `evt_test_refund_${order.id}_${Date.now()}`,
    object: "charge.refunded",
    orderId: order.id,
  }
  const rawBody = JSON.stringify(event)
  const webhookUrl = new URL("/api/store/webhook", request.url)
  const delivery = await fetch(webhookUrl.toString(), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-store-signature": signWebhookPayload(rawBody, secret),
    },
    body: rawBody,
    // ponytail: simulator loopback — bound the wait (see checkout route).
    signal: AbortSignal.timeout(10_000),
  })
  const deliveryResult = await delivery.json().catch(() => null)
  return NextResponse.json({ ok: delivery.ok, webhook: { status: delivery.status, result: deliveryResult } })
}
