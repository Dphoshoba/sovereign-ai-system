import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  buildPreviewIdentityEvidence,
  consumedUrlsSharePrismaConfiguration,
} from "@/lib/preview-database-identity"
import { consumedRuntimeDatabaseUrl } from "@/lib/preview-postgres"

export const dynamic = "force-dynamic"

export async function GET() {
  const result = await buildPreviewIdentityEvidence({
    prismaConsumedUrl: () => consumedRuntimeDatabaseUrl(),
    connectivityProbe: async ({ consumedUrl }) => {
      const prismaUrl = consumedRuntimeDatabaseUrl()
      if (!consumedUrlsSharePrismaConfiguration(consumedUrl, prismaUrl)) {
        throw new Error("preview database connection binding mismatch")
      }
      await prisma.$queryRaw`SELECT 1`
    },
  })

  return NextResponse.json(result.body, { status: result.status })
}
