import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireEditorAuth } from "../../../../lib/publishing/require-editor-auth"
import {
  isYoutubeUploadRetired,
  YOUTUBE_RETIRED_ERROR,
} from "@/lib/youtube/retirement"

export async function POST(req: Request) {
  const auth = await requireEditorAuth()
  if (!auth.ok) return auth.response

  try {
    const { youtubePostId, scheduledFor } = await req.json()

    if (!youtubePostId || !scheduledFor) {
      return NextResponse.json(
        { ok: false, error: "Missing youtubePostId or scheduledFor" },
        { status: 400 }
      )
    }

    const existing = await prisma.youTubePost.findUnique({
      where: { id: youtubePostId },
      select: { id: true, uploadStatus: true },
    })

    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "YouTube post not found" },
        { status: 404 }
      )
    }

    if (isYoutubeUploadRetired(existing.uploadStatus)) {
      return NextResponse.json(
        { ok: false, error: YOUTUBE_RETIRED_ERROR, retired: true },
        { status: 409 }
      )
    }

    const updated = await prisma.youTubePost.update({
      where: { id: youtubePostId },
      data: {
        scheduledFor: new Date(scheduledFor),
      },
    })

    return NextResponse.json({
      ok: true,
      post: updated,
    })
  } catch (error) {
    console.error("YouTube schedule failed:", error)

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to schedule upload",
      },
      { status: 500 }
    )
  }
}
