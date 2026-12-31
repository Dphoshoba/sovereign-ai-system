import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireEditorAuth } from "../../../../lib/publishing/require-editor-auth"
import {
  isYoutubeUploadRetired,
  YOUTUBE_RETIRED_ERROR,
} from "@/lib/youtube/retirement"

function getNextBestPublishTime() {
  const now = new Date()

  const publish = new Date(now)

  publish.setHours(18)
  publish.setMinutes(0)
  publish.setSeconds(0)

  if (publish <= now) {
    publish.setDate(publish.getDate() + 1)
  }

  return publish
}

export async function POST(req: NextRequest) {
  const auth = await requireEditorAuth()
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()

    const { youtubePostId } = body

    if (!youtubePostId) {
      return NextResponse.json(
        {
          ok: false,
          error: "youtubePostId required",
        },
        {
          status: 400,
        }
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

    const scheduledFor = getNextBestPublishTime()

    const updatedPost = await prisma.youTubePost.update({
      where: {
        id: youtubePostId,
      },
      data: {
        scheduledFor,
        uploadStatus: "scheduled",
      },
    })

    return NextResponse.json({
      ok: true,
      scheduledFor,
      post: updatedPost,
    })
  } catch (error) {
    console.error("Schedule upload failed:", error)

    return NextResponse.json(
      {
        ok: false,
        error: "Schedule upload failed",
      },
      {
        status: 500,
      }
    )
  }
}
