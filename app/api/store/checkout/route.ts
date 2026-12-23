import { NextRequest, NextResponse } from "next/server"
import { storeDb } from "../../../../lib/store/db"
import { requireEditorAuth } from "../../../../lib/publishing/require-editor-auth"
import { signWebhookPayload, storeWebhookSecret } from "../../../../lib/store/webhook-verification"

/**
 * M11-04 prototype checkout — editor-only, synthetic products only.
 * Simulates the hosted-checkout round trip locally: creates a pending order,
 * then POSTs a correctly SIGNED `checkout.session.completed` event to our own
 * webhook so the whole verification + idempotent-fulfilment path executes for
 * real. No provider keys, no network payments, no live money.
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

  const body = (await request.json().catch(() => null)) as { productSlug?: string } | null
  const productSlug = body?.productSlug
  if (typeof productSlug !== "string" || productSlug.length === 0) {
    return NextResponse.json({ ok: false, error: "productSlug-required" }, { status: 400 })
  }

  const product = await storeDb().storeProduct.findUnique({ where: { slug: productSlug } })
  if (!product || !product.active || !product.synthetic) {
    return NextResponse.json({ ok: false, error: "unknown-product" }, { status: 404 })
  }

  const order = await storeDb().storeOrder.create({
    data: { userId: auth.actor, productId: product.id, priceAudCents: product.priceAudCents },
  })

  const event = {
    id: `evt_test_${order.id}`,
    object: "checkout.session.completed",
    userId: auth.actor,
    orderId: order.id,
    productId: product.id,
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
    // ponytail: simulator loopback — bound the wait so a listener-less
    // environment (tests, static hosts) can never hang the caller.
    signal: AbortSignal.timeout(10_000),
  })
  const deliveryResult = await delivery.json().catch(() => null)

  return NextResponse.json({
    ok: delivery.ok,
    order: { id: order.id, status: "pending→webhook-processed" },
    webhook: { status: delivery.status, result: deliveryResult },
  })
}
