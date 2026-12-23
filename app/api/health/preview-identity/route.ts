import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { buildPreviewIdentityEvidence } from "@/lib/preview-database-identity"

export const dynamic = "force-dynamic"

export async function GET() {
  const result = await buildPreviewIdentityEvidence({
    connectivityProbe: async () => {
      await prisma.$queryRaw`SELECT 1`
    },
  })

  return NextResponse.json(result.body, { status: result.status })
}
