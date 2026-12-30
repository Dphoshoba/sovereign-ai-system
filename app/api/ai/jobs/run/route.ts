import { Prisma } from "@prisma/client"
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireEditorAuth, privilegedSameOriginHeaders } from "../../../../../lib/publishing/require-editor-auth"
import { trustedInternalUrl } from "../../../../../lib/publishing/trusted-internal-origin"

async function logActivity({
  type,
  title,
  message,
  status = "info",
  metadata = {},
}: {
  type: string
  title: string
  message?: string
  status?: string
  metadata?: Record<string, unknown>
}) {
  await prisma.aiActivityEvent.create({
    data: {
      type,
      title,
      message: message || null,
      status,
      metadata: metadata as Prisma.InputJsonValue,
    },
  })
}

async function runJob(job: { type: string }, request: NextRequest) {
  if (job.type === "publish-scheduled") {
    const { publishDueArticles } = await import(
      "../../../../../lib/publishing/publish-due-articles"
    )
    const result = await publishDueArticles({
      source: "ai-job",
    })

    return {
      message: "Scheduled publishing checked",
      published: result.published,
      skipped: result.skipped,
      failed: result.failed,
    }
  }

  if (job.type === "run-discovery-cycle" || job.type === "run_discovery_cycle") {
    const discoveryUrl = trustedInternalUrl("/api/discovery/scheduled-run")
    if (!discoveryUrl) {
      throw new Error("Trusted internal origin is unavailable.")
    }

    const response = await fetch(discoveryUrl, {
      method: "POST",
      headers: privilegedSameOriginHeaders(request),
    })

    const result = await response.json()

    return {
      message: "Discovery cycle completed",
      result,
    }
  }

  if (job.type === "embed-published-articles") {
    return {
      message:
        "Embedding job queued. Use /api/ai/embed-articles manually for now.",
    }
  }

  return {
    message: `No handler implemented for job type: ${job.type}`,
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireEditorAuth()
  if (!auth.ok) return auth.response

  try {
    const now = new Date()

    const job = await prisma.aiJob.findFirst({
      where: {
        status: "queued",
        // YouTube upload jobs belong to the dedicated YouTube executor.
        type: { notIn: ["youtube-upload-long", "youtube-upload-shorts"] },
        scheduledAt: {
          lte: now,
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    })

    if (!job) {
      await logActivity({
        type: "queue",
        title: "No queued jobs ready",
        message: "The worker checked the queue and found no ready jobs.",
        status: "info",
      })

      return NextResponse.json({
        ok: true,
        message: "No queued jobs ready",
      })
    }

    await logActivity({
      type: "job",
      title: `Job started: ${job.type}`,
      message: `Job ${job.id} started running.`,
      status: "running",
      metadata: { jobId: job.id, jobType: job.type },
    })

    await prisma.aiJob.update({
      where: { id: job.id },
      data: {
        status: "running",
        startedAt: new Date(),
        attempts: job.attempts + 1,
      },
    })

    try {
      const result = await runJob(job, request)

      const completed = await prisma.aiJob.update({
        where: { id: job.id },
        data: {
          status: "completed",
          result,
          completedAt: new Date(),
        },
      })

      await logActivity({
        type: "job",
        title: `Job completed: ${job.type}`,
        message: result.message,
        status: "success",
        metadata: { jobId: job.id, result },
      })

      return NextResponse.json({
        ok: true,
        job: completed,
      })
    } catch (error) {
      const failed = await prisma.aiJob.update({
        where: { id: job.id },
        data: {
          status: "failed",
          error:
            error instanceof Error ? error.message : "Unknown job failure",
        },
      })

      await logActivity({
        type: "job",
        title: `Job failed: ${job.type}`,
        message:
          error instanceof Error ? error.message : "Unknown job failure",
        status: "error",
        metadata: { jobId: job.id },
      })

      return NextResponse.json(
        {
          ok: false,
          job: failed,
        },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("Job runner failed:", error)

    await logActivity({
      type: "system",
      title: "Job runner failed",
      message: error instanceof Error ? error.message : "Unknown failure",
      status: "error",
    })

    return NextResponse.json(
      { ok: false, error: "Job runner failed" },
      { status: 500 }
    )
  }
}