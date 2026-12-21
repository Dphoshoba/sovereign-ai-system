import { prisma } from "../../lib/prisma"

const deploy = new Date("2026-12-21T21:54:00Z") // dpl_Cv9h READY (production promotion)
const now = new Date()

async function main() {
  const publishedSinceDeploy = await prisma.article.count({ where: { status: "published", publishedAt: { gte: deploy } } })
  const updatedSinceDeploy = await prisma.article.count({ where: { updatedAt: { gte: deploy } } })
  const byStatus = await prisma.article.groupBy({ by: ["status"], _count: true })
  const dueNow = await prisma.article.count({ where: { status: "scheduled", scheduledFor: { lte: now } } })
  console.log(JSON.stringify({
    windowUTC: [deploy.toISOString(), now.toISOString()],
    publishedSinceDeploy,
    updatedSinceDeploy,
    scheduledOverdueNotPublished: dueNow,
    byStatus: Object.fromEntries(byStatus.map(b => [b.status, b._count])),
  }, null, 1))
}

main().finally(() => prisma.$disconnect())
