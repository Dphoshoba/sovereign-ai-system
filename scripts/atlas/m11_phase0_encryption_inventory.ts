import { prisma } from "../../lib/prisma"

// M11-08 Phase 0 — READ-ONLY credential-store inventory (no writes, no rotation).
async function main() {
  const total = await prisma.connectorConnection.count()
  // accessToken is non-nullable (every row carries ciphertext); refreshToken is nullable.
  const withRefresh = await prisma.connectorConnection.count({
    where: { refreshToken: { not: null } },
  })
  const byUser = await prisma.connectorConnection.groupBy({
    by: ["userId", "status"],
    _count: true,
  })
  const connectors = await prisma.connector.findMany({
    select: { key: true, name: true, _count: { select: { connections: true } } },
  }).catch(() => "relations-not-available")
  const sample = await prisma.connectorConnection.findFirst({
    select: { id: true, connectorId: true, userId: true, status: true, createdAt: true,
              accessToken: true, refreshToken: true },
  })
  const ivCipher = /^[0-9a-f]{32}:[0-9a-f]+$/
  const shape = sample
    ? {
        id: sample.id,
        userId: sample.userId,
        status: sample.status,
        createdAt: sample.createdAt,
        accessTokenFormat: ivCipher.test(String(sample.accessToken))
          ? "iv32hex:cipherhex (aes-256-cbc shape)"
          : "UNEXPECTED-SHAPE",
        refreshTokenFormat:
          sample.refreshToken === null
            ? "null"
            : ivCipher.test(sample.refreshToken)
              ? "iv32hex:cipherhex"
              : "UNEXPECTED-SHAPE",
      }
    : null
  console.log(JSON.stringify({ total, withRefresh, byUser, connectors, shape }, null, 1))
}

main().finally(() => prisma.$disconnect())
