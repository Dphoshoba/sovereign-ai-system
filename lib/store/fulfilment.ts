import type { PrismaClient } from "../../generated/store-client"

/**
 * M11-04 storefront prototype — idempotent fulfilment.
 *
 * Insert-first idempotency: the provider event id is the primary key of
 * StoreWebhookEvent, so a replayed event fails the unique insert and is
 * acknowledged without re-processing. Grants/revocations happen only after
 * the event row commits. The prisma client is a parameter so tests can run
 * this against an isolated database without module mocks.
 */

export type FulfilmentResult =
  | { outcome: "duplicate"; eventId: string }
  | { outcome: "granted"; entitlementId: string }
  | { outcome: "revoked"; entitlementId: string }
  | { outcome: "ignored"; type: string }
  | { outcome: "error"; reason: string }

export type CheckoutSessionCompleted = {
  id: string
  object: "checkout.session.completed"
  userId: string
  orderId: string
  productId: string
}

export type ChargeRefunded = {
  id: string
  object: "charge.refunded"
  orderId: string
}

export type StoreWebhookPayload = CheckoutSessionCompleted | ChargeRefunded | { id: string; object: string }

export async function processStoreWebhookEvent(
  db: PrismaClient,
  event: StoreWebhookPayload,
): Promise<FulfilmentResult> {
  // 1. Idempotency gate — unique insert of the event id.
  try {
    await db.storeWebhookEvent.create({
      data: { eventId: event.id, type: event.object, payload: event as object },
    })
  } catch {
    return { outcome: "duplicate", eventId: event.id }
  }

  if (event.object === "checkout.session.completed") {
    const completed = event as CheckoutSessionCompleted
    const order = await db.storeOrder.findUnique({ where: { id: completed.orderId } })
    if (!order) return { outcome: "error", reason: "order-not-found" }
    if (order.status === "refunded") return { outcome: "error", reason: "order-refunded" }

    const [paidOrder, entitlement] = await db.$transaction([
      db.storeOrder.update({
        where: { id: order.id },
        data: { status: "paid", providerEventId: completed.id },
      }),
      db.storeEntitlement.upsert({
        where: {
          userId_productId_orderId: {
            userId: completed.userId,
            productId: completed.productId,
            orderId: order.id,
          },
        },
        create: {
          userId: completed.userId,
          productId: completed.productId,
          orderId: order.id,
        },
        update: {},
      }),
    ])
    void paidOrder
    return { outcome: "granted", entitlementId: entitlement.id }
  }

  if (event.object === "charge.refunded") {
    const refunded = event as ChargeRefunded
    const order = await db.storeOrder.findUnique({ where: { id: refunded.orderId } })
    if (!order) return { outcome: "error", reason: "order-not-found" }

    await db.storeOrder.update({ where: { id: order.id }, data: { status: "refunded" } })
    // Revoke every entitlement of that order (flag, never delete — audit trail).
    const revoked = await db.storeEntitlement.updateMany({
      where: { orderId: order.id, revokedAt: null },
      data: { revokedAt: new Date() },
    })
    const first = await db.storeEntitlement.findFirst({ where: { orderId: order.id } })
    if (revoked.count > 0 && first) {
      return { outcome: "revoked", entitlementId: first.id }
    }
    return { outcome: "ignored", type: event.object }
  }

  return { outcome: "ignored", type: event.object }
}
