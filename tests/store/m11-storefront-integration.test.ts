import { afterAll, beforeAll, describe, expect, it } from "vitest"

/**
 * M11-04 fulfilment integration — runs ONLY against the isolated local
 * prototype database (STORE_TEST_DATABASE_URL must point at localhost;
 * the guard below refuses anything else). Skipped when unset, so CI and
 * production-adjacent runs never touch a database.
 */
const url = process.env.STORE_TEST_DATABASE_URL ?? ""
const runnable = url.length > 0 && /localhost|127\.0\.0\.1/.test(url) && !url.includes("supabase")

const describeDb = runnable ? describe : describe.skip

describeDb("M11-04 idempotent fulfilment (isolated local database)", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let db: any
  let productId: string

  beforeAll(async () => {
    process.env.DATABASE_URL = url
    const { storeDb } = await import("../../lib/store/db")
    db = storeDb()
    const product = await db.storeProduct.findFirst({ where: { synthetic: true } })
    if (!product) throw new Error("seed the prototype database first (scripts/store/seed_store_products.ts)")
    productId = product.id
  })

  afterAll(async () => {
    await db?.$disconnect()
  })

  it("grants once, deduplicates replays, revokes on refund — full lifecycle", async () => {
    const { processStoreWebhookEvent } = await import("../../lib/store/fulfilment")
    const userId = `test-user-${Date.now()}`
    const order = await db.storeOrder.create({
      data: { userId, productId, priceAudCents: 2900 },
    })

    const event = {
      id: `evt_it_${order.id}`,
      object: "checkout.session.completed",
      userId,
      orderId: order.id,
      productId,
    }

    // 1. First delivery grants the entitlement and marks the order paid.
    const first = await processStoreWebhookEvent(db, event)
    expect(first.outcome).toBe("granted")
    const paidOrder = await db.storeOrder.findUnique({ where: { id: order.id } })
    expect(paidOrder.status).toBe("paid")
    const entitlements = await db.storeEntitlement.findMany({ where: { orderId: order.id } })
    expect(entitlements).toHaveLength(1)
    expect(entitlements[0].revokedAt).toBeNull()

    // 2. Replay of the same event is a no-op duplicate (insert-first gate).
    const replay = await processStoreWebhookEvent(db, event)
    expect(replay.outcome).toBe("duplicate")
    const afterReplay = await db.storeEntitlement.findMany({ where: { orderId: order.id } })
    expect(afterReplay).toHaveLength(1)

    // 3. Refund revokes (flag, never delete) and flips the order.
    const refund = await processStoreWebhookEvent(db, {
      id: `evt_it_refund_${order.id}`,
      object: "charge.refunded",
      orderId: order.id,
    })
    expect(refund.outcome).toBe("revoked")
    const refundedOrder = await db.storeOrder.findUnique({ where: { id: order.id } })
    expect(refundedOrder.status).toBe("refunded")
    const revoked = await db.storeEntitlement.findMany({ where: { orderId: order.id } })
    expect(revoked).toHaveLength(1) // row preserved for audit
    expect(revoked[0].revokedAt).not.toBeNull()

    // 4. Unknown event types are acknowledged and ignored.
    const ignored = await processStoreWebhookEvent(db, { id: `evt_it_x_${Date.now()}`, object: "customer.created" })
    expect(ignored.outcome).toBe("ignored")
  })

  it("refuses to grant against a refunded order even with a fresh event id", async () => {
    const { processStoreWebhookEvent } = await import("../../lib/store/fulfilment")
    const userId = `test-user-r-${Date.now()}`
    const order = await db.storeOrder.create({
      data: { userId, productId, priceAudCents: 2900, status: "refunded" },
    })
    const result = await processStoreWebhookEvent(db, {
      id: `evt_it_late_${order.id}`,
      object: "checkout.session.completed",
      userId,
      orderId: order.id,
      productId,
    })
    expect(result.outcome).toBe("error")
    const entitlements = await db.storeEntitlement.findMany({ where: { orderId: order.id } })
    expect(entitlements).toHaveLength(0)
  })
})
