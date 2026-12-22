import type { Metadata } from "next"
import { storeDb } from "../../../lib/store/db"
import { storeGate } from "../../../lib/store/gate"
import { syntheticPayloadFor } from "../../../lib/store/products"

export const metadata: Metadata = { title: "Purchased Library" }

export default async function StoreLibraryPage() {
  const actor = await storeGate()
  const entitlements = await storeDb().storeEntitlement
    .findMany({
      where: { userId: actor },
      include: { product: true, order: true, downloadLogs: true },
      orderBy: { grantedAt: "desc" },
    })
    .catch(() => null)

  if (entitlements === null) {
    return (
      <main>
        <h1>Your library</h1>
        <p>Prototype database unreachable — see the catalogue page note.</p>
      </main>
    )
  }

  return (
    <main>
      <h1>Your library</h1>
      {entitlements.length === 0 ? (
        <p>No entitlements yet — run a test checkout from a product page.</p>
      ) : (
        <table className="store-table">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Order</th>
              <th scope="col">Status</th>
              <th scope="col">Download</th>
              <th scope="col">Integrity (sha256)</th>
              <th scope="col">Downloads logged</th>
            </tr>
          </thead>
          <tbody>
            {entitlements.map((entitlement) => {
              const { sha256 } = syntheticPayloadFor(entitlement.product.slug)
              const revoked = entitlement.revokedAt !== null
              return (
                <tr key={entitlement.id}>
                  <td>{entitlement.product.title}</td>
                  <td className="store-meta">{entitlement.order.status}</td>
                  <td>{revoked ? "REVOKED (refunded)" : "Active"}</td>
                  <td>
                    {revoked ? (
                      <span className="store-meta">revoked — 404</span>
                    ) : (
                      <a href={`/api/store/download/${entitlement.id}`}>
                        synthetic file
                      </a>
                    )}
                  </td>
                  <td className="store-sha">{sha256}</td>
                  <td>{entitlement.downloadLogs.length}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </main>
  )
}
