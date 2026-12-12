import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  lookupThreadsDataDeletionByCode,
  type ThreadsLifecycleStore,
} from "../../../../../../../lib/social/threads-lifecycle"

function htmlPage(title: string, body: string) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>${title}</title></head><body style="font-family:Georgia,serif;max-width:40rem;margin:3rem auto;padding:0 1rem;line-height:1.6;color:#111"><h1>${title}</h1>${body}<p style="color:#6b7280;font-size:0.95rem">Echoes &amp; Visions · Threads data deletion status</p></body></html>`
}

/**
 * Human-readable deletion status page required by Meta's data-deletion callback response.
 * No login required. Looks up confirmation code recorded by the POST callback.
 */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code") || ""
  if (!code.trim()) {
    return new NextResponse(
      htmlPage(
        "Deletion status",
        "<p>Missing confirmation code. Use the link provided when you requested deletion.</p>",
      ),
      { status: 400, headers: { "content-type": "text/html; charset=utf-8" } },
    )
  }

  try {
    const store = prisma as unknown as ThreadsLifecycleStore
    const result = await lookupThreadsDataDeletionByCode(store, code)
    if (!result || !result.found) {
      return new NextResponse(
        htmlPage(
          "Deletion status",
          `<p>No deletion request was found for confirmation code <code>${escapeHtml(code)}</code>.</p>`,
        ),
        { status: 404, headers: { "content-type": "text/html; charset=utf-8" } },
      )
    }

    return new NextResponse(
      htmlPage(
        "Deletion status",
        `<p><strong>Confirmation code:</strong> <code>${escapeHtml(result.confirmationCode)}</code></p>
         <p><strong>Status:</strong> ${escapeHtml(result.deletionStatus)}</p>
         <p>${escapeHtml(result.note)}</p>
         ${result.updatedAt ? `<p style="color:#6b7280">Updated: ${escapeHtml(result.updatedAt)}</p>` : ""}`,
      ),
      { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
    )
  } catch (error) {
    return new NextResponse(
      htmlPage(
        "Deletion status",
        `<p>Unable to look up this request right now. ${escapeHtml(
          error instanceof Error ? error.message : "Please try again later.",
        )}</p>`,
      ),
      { status: 500, headers: { "content-type": "text/html; charset=utf-8" } },
    )
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}
