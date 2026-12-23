import type { Metadata } from "next"
import { notFound } from "next/navigation"
import StoreActions from "../../../../components/store/StoreActions"
import { storeDb } from "../../../../lib/store/db"
import { storeGate } from "../../../../lib/store/gate"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  return { title: slug }
}

export default async function StoreProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  await storeGate()
  const { slug } = await params
  const product = await storeDb().storeProduct.findUnique({ where: { slug } })
  if (!product || !product.synthetic) {
    notFound()
  }
  const formats = Array.isArray(product.formats) ? (product.formats as string[]) : []

  return (
    <main>
      <h1>{product.title}</h1>
      <p className="store-price">
        AUD {(product.priceAudCents / 100).toFixed(2)} (synthetic test price —
        proposal reference only)
      </p>
      <p>{product.description}</p>
      <p className="store-meta">Formats: {formats.join(", ")}</p>
      <p className="store-meta">Licence proposal: {product.licenceProposal}</p>
      <StoreActions
        action="/api/store/checkout"
        payload={{ productSlug: product.slug }}
        label="Run test checkout (signed webhook simulation)"
      />
    </main>
  )
}
