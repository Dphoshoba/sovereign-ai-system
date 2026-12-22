/**
 * M11-04 prototype seed — upserts the SYNTHETIC product catalogue.
 * Run ONLY against the isolated local prototype database:
 *   DATABASE_URL=postgres://…local… npx tsx scripts/store/seed_store_products.ts
 * Never against production (the architecture doc's hard rule).
 */
import { storeDb } from "../../lib/store/db"
import { SYNTHETIC_PRODUCTS } from "../../lib/store/products"

async function main() {
  const url = process.env.DATABASE_URL ?? ""
  if (!/localhost|127\.0\.0\.1/.test(url)) {
    throw new Error(
      "refusing to seed: DATABASE_URL does not point at a local prototype database",
    )
  }
  for (const seed of SYNTHETIC_PRODUCTS) {
    await storeDb().storeProduct.upsert({
      where: { slug: seed.slug },
      create: {
        slug: seed.slug,
        title: seed.title,
        description: seed.description,
        priceAudCents: seed.priceAudCents,
        formats: seed.formats,
        licenceProposal: seed.licenceProposal,
        synthetic: true,
      },
      update: {
        title: seed.title,
        description: seed.description,
        priceAudCents: seed.priceAudCents,
        formats: seed.formats,
        licenceProposal: seed.licenceProposal,
        synthetic: true,
      },
    })
  }
  const count = await storeDb().storeProduct.count()
  console.log(`seeded synthetic products: ${count}`)
}

main().finally(() => storeDb().$disconnect())
