import type { Metadata } from "next"
import Link from "next/link"
import { storeDb } from "../../lib/store/db"
import { storeGate } from "../../lib/store/gate"

export const metadata: Metadata = { title: "Synthetic Catalogue" }

export default async function StoreCataloguePage() {
  await storeGate()
  const products = await storeDb().storeProduct
    .findMany({ where: { active: true }, orderBy: { createdAt: "asc" } })
    .catch(() => null)

  if (products === null) {
    return (
      <main>
        <h1>Synthetic catalogue</h1>
        <p>
          Prototype database unreachable — run the isolated local database and
          seed it (<code>scripts/store/seed_store_products.ts</code>, see{" "}
          <code>docs/biblical-atlas/m11/m11-04-storefront-architecture.md</code>).
          Production data is never used by this prototype.
        </p>
      </main>
    )
  }

  return (
    <main>
      <h1>Synthetic catalogue</h1>
      <div className="store-grid">
        {products.map((product) => (
          <article key={product.id} className="store-card">
            <h2>
              <Link href={`/store/product/${product.slug}`}>{product.title}</Link>
            </h2>
            <p className="store-price">
              AUD {(product.priceAudCents / 100).toFixed(2)} (synthetic)
            </p>
            <p className="store-meta">{product.description}</p>
          </article>
        ))}
      </div>
    </main>
  )
}
