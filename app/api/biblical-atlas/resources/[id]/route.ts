import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { canPublishAsEditor } from "../../../../../lib/publishing/editor-access"
import { resolveResourceDownload } from "../../../../../lib/biblical-atlas/resource-delivery"

// Draft resource bytes must never be cached by shared/public caches.
export const dynamic = "force-dynamic"

/**
 * Protected resource delivery (EV-ATLAS-05 §9). Same fail-closed pattern as
 * the artwork route: ids resolve only through the generated allowlist
 * (resolveResourceDownload), editor auth required, and unauthenticated,
 * non-editorial, unknown or malformed ids all return the same 404 so
 * existence is never disclosed. Resources live outside public/ — there is no
 * static asset URL for any of them.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const notFound = new Response("Not found", { status: 404 })
  const { id } = await params

  const resolved = resolveResourceDownload(
    id,
    join(process.cwd(), "content", "biblical-atlas", "resources"),
    join(process.cwd(), "docs", "biblical-atlas", "regenerated-collection", "v1"),
  )
  if (!resolved) {
    return notFound
  }

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !canPublishAsEditor(user)) {
    return notFound
  }

  try {
    const data = await readFile(resolved.absolutePath)
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": resolved.contentType,
        "Content-Disposition": `attachment; filename="${resolved.downloadFilename}"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    })
  } catch {
    return notFound
  }
}
