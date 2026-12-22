import crypto from "node:crypto"
import { describe, expect, it } from "vitest"
import { SYNTHETIC_PRODUCTS, syntheticPayloadFor } from "../../lib/store/products"
import {
  DEFAULT_TOLERANCE_SECONDS,
  signWebhookPayload,
  verifyWebhookSignature,
} from "../../lib/store/webhook-verification"

const SECRET = "whsec_test_" + crypto.randomBytes(16).toString("hex")
const BODY = JSON.stringify({ id: "evt_1", object: "checkout.session.completed", orderId: "o1" })

describe("M11-04 webhook signature verification (Stripe v1 scheme, offline)", () => {
  const now = 1_800_000_000

  it("accepts a correctly signed payload", () => {
    const header = signWebhookPayload(BODY, SECRET, now)
    expect(verifyWebhookSignature(BODY, header, SECRET, now)).toEqual({ ok: true })
  })

  it("rejects a missing header", () => {
    expect(verifyWebhookSignature(BODY, null, SECRET, now)).toEqual({
      ok: false,
      reason: "missing-header",
    })
  })

  it("rejects a malformed header", () => {
    expect(verifyWebhookSignature(BODY, "garbage", SECRET, now)).toEqual({
      ok: false,
      reason: "malformed-header",
    })
    expect(verifyWebhookSignature(BODY, "t=abc,v1=def", SECRET, now)).toEqual({
      ok: false,
      reason: "malformed-header",
    })
  })

  it("rejects a tampered body", () => {
    const header = signWebhookPayload(BODY, SECRET, now)
    const tampered = BODY.replace("o1", "o2")
    expect(verifyWebhookSignature(tampered, header, SECRET, now)).toEqual({
      ok: false,
      reason: "bad-signature",
    })
  })

  it("rejects the wrong secret", () => {
    const header = signWebhookPayload(BODY, SECRET, now)
    expect(verifyWebhookSignature(BODY, header, "whsec_other", now)).toEqual({
      ok: false,
      reason: "bad-signature",
    })
  })

  it("rejects timestamps outside the replay tolerance", () => {
    const old = now - DEFAULT_TOLERANCE_SECONDS - 60
    const header = signWebhookPayload(BODY, SECRET, old)
    expect(verifyWebhookSignature(BODY, header, SECRET, now)).toEqual({
      ok: false,
      reason: "stale-timestamp",
    })
    const future = now + DEFAULT_TOLERANCE_SECONDS + 60
    const headerFuture = signWebhookPayload(BODY, SECRET, future)
    expect(verifyWebhookSignature(BODY, headerFuture, SECRET, now)).toEqual({
      ok: false,
      reason: "stale-timestamp",
    })
  })

  it("supports multiple v1 signatures (key-rotation shape)", () => {
    const header = `t=${now},v1=deadbeef,${signWebhookPayload(BODY, SECRET, now).split(",")[1]}`
    expect(verifyWebhookSignature(BODY, header, SECRET, now)).toEqual({ ok: true })
  })
})

describe("M11-04 synthetic-only catalogue invariants", () => {
  it("ships exactly the three synthetic placeholder products", () => {
    expect(SYNTHETIC_PRODUCTS).toHaveLength(3)
    for (const product of SYNTHETIC_PRODUCTS) {
      expect(product.title).toContain("SYNTHETIC TEST PRODUCT")
      expect(product.slug.startsWith("synthetic-")).toBe(true)
      expect(product.priceAudCents).toBeGreaterThan(0)
    }
  })

  it("never references real collection files, atlas resources or artwork (protected content can never leak through the prototype)", () => {
    const serialized = JSON.stringify(SYNTHETIC_PRODUCTS).toLowerCase()
    for (const banned of [
      "regen-",
      "master-manuscript",
      "master-collection",
      "master-presentation",
      "epilogue-",
      "teaching-workbook",
      "scripture-index-v1",
      "posters/",
      "presentations/",
      "image1",
      "image18",
      ".docx",
      ".pptx",
      ".zip",
      "/api/biblical-atlas",
    ]) {
      expect(serialized, `catalogue must not reference ${banned}`).not.toContain(banned)
    }
  })

  it("generates deterministic payloads with matching sha256 and no Scripture content", () => {
    const a = syntheticPayloadFor("synthetic-teaching-ebook")
    const b = syntheticPayloadFor("synthetic-teaching-ebook")
    expect(a.sha256).toBe(b.sha256)
    expect(a.sha256).toMatch(/^[0-9a-f]{64}$/)
    expect(crypto.createHash("sha256").update(a.bytes).digest("hex")).toBe(a.sha256)
    expect(a.bytes.toString("utf8")).toContain("SYNTHETIC TEST FILE")
    expect(a.bytes.toString("utf8")).toContain("publicationEligible:false")
    expect(syntheticPayloadFor("other").sha256).not.toBe(a.sha256)
  })
})

describe("M11-04 prototype configuration guard", () => {
  it("storeWebhookSecret fails closed when unset", async () => {
    const saved = process.env.STORE_WEBHOOK_SECRET
    delete process.env.STORE_WEBHOOK_SECRET
    try {
      const { storeWebhookSecret } = await import("../../lib/store/webhook-verification")
      expect(() => storeWebhookSecret()).toThrow(/STORE_WEBHOOK_SECRET/)
    } finally {
      if (saved !== undefined) process.env.STORE_WEBHOOK_SECRET = saved
    }
  })
})
