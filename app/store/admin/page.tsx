import type { Metadata } from "next"
import StoreActions from "../../../components/store/StoreActions"
import { storeDb } from "../../../lib/store/db"
import { storeGate } from "../../../lib/store/gate"

export const metadata: Metadata = { title: "Prototype Admin" }

export default async function StoreAdminPage() {
  const actor = await storeGate()
  const [products, orders, events] = await Promise.all([
    storeDb().storeProduct.findMany({ orderBy: { createdAt: "asc" } }).catch(() => null),
    storeDb().storeOrder
      .findMany({ where: { userId: actor }, include: { product: true }, orderBy: { createdAt: "desc" } })
      .catch(() => null),
    storeDb().storeWebhookEvent.findMany({ orderBy: { processedAt: "desc" }, take: 50 }).catch(() => null),
  ])

  if (products === null || orders === null || events === null) {
    return (
      <main>
        <h1>Prototype admin</h1>
        <p>Prototype database unreachable — see the catalogue page note.</p>
      </main>
    )
  }

  return (
    <main>
      <h1>Prototype admin</h1>

      <section aria-labelledby="store-admin-products">
        <h2 id="store-admin-products">Products (synthetic only)</h2>
        <table className="store-table">
          <thead>
            <tr>
              <th scope="col">Slug</th>
              <th scope="col">Title</th>
              <th scope="col">AUD</th>
              <th scope="col">Synthetic</th>
              <th scope="col">Active</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td className="store-meta">{product.slug}</td>
                <td>{product.title}</td>
                <td>{(product.priceAudCents / 100).toFixed(2)}</td>
                <td>{String(product.synthetic)}</td>
                <td>{String(product.active)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="store-admin-orders">
        <h2 id="store-admin-orders">Orders &amp; refund simulator</h2>
        {orders.length === 0 ? (
          <p className="store-meta">No orders yet.</p>
        ) : (
          <ul>
            {orders.map((order) => (
              <li key={order.id}>
                <p>
                  <strong>{order.product.title}</strong> — {order.status} (
                  {(order.priceAudCents / 100).toFixed(2)} AUD synthetic) ·{" "}
                  <span className="store-meta">{order.id}</span>
                </p>
                {order.status === "paid" ? (
                  <StoreActions
                    action="/api/store/refund"
                    payload={{ orderId: order.id }}
                    label="Simulate refund (signed webhook)"
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="store-admin-events">
        <h2 id="store-admin-events">Webhook event audit (latest 50)</h2>
        <table className="store-table">
          <thead>
            <tr>
              <th scope="col">Event id</th>
              <th scope="col">Type</th>
              <th scope="col">Processed</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.eventId}>
                <td className="store-meta">{event.eventId}</td>
                <td>{event.type}</td>
                <td className="store-meta">{event.processedAt.toISOString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  )
}
