import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../../generated/store-client"

/**
 * Dedicated client for the M11-04 storefront prototype (standalone
 * prisma/store.prisma — the production schema/client never contains Store
 * models). Lazy singleton: nothing is constructed at module load, so importing
 * store code in tests/edge contexts has no env or connection side effects.
 */
let client: PrismaClient | undefined

export function storeDb(): PrismaClient {
  if (!client) {
    const url = process.env.DATABASE_URL
    if (!url) {
      throw new Error("store-db: DATABASE_URL is not set")
    }
    client = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })
  }
  return client
}
