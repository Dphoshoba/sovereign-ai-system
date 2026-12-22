import { NextRequest, NextResponse } from "next/server"
import { storeDb } from "../../../../../lib/store/db"
import { requireEditorAuth } from "../../../../../lib/publishing/require-editor-auth"
import { syntheticPayloadFor } from "../../../../../lib/store/products"

/**
 * M11-04 prototype entitlement-gated delivery — SYNTHETIC payloads only.
 * Fail-closed: unknown, foreign or revoked entitlement → uniform 404 (mirrors
 * the sealed atlas delivery posture). Every served byte is audit-logged with
 * its sha256 (download-integrity pattern reuse).
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ entitlementId: string }> },
) {
  const auth = await requireEditorAuth()
  if (!auth.ok) return auth.response

  const { entitlementId } = await params
  const entitlement = await storeDb().storeEntitlement.findUnique({
    where: { id: entitlementId },
    include: { product: true },
  })
  if (!entitlement || entitlement.userId !== auth.actor || entitlement.revokedAt !== null) {
    return NextResponse.json({ ok: false, error: "not-found" }, { status: 404 })
  }
  if (!entitlement.product.synthetic) {
    // Prototype invariant: only synthetic products may ever be delivered here.
    return NextResponse.json({ ok: false, error: "not-found" }, { status: 404 })
  }

  const { bytes, sha256 } = syntheticPayloadFor(entitlement.product.slug)
  await storeDb().storeDownloadEvent.create({
    data: { entitlementId: entitlement.id, sha256, bytes: bytes.byteLength },
  })

  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": `attachment; filename="synthetic-${entitlement.product.slug}.txt"`,
      "content-length": String(bytes.byteLength),
      "cache-control": "private, no-store",
      "x-content-sha256": sha256,
    },
  })
}
