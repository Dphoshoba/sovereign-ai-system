import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { canPublishAsEditor } from "../../../../../lib/publishing/editor-access"
import { ATLAS_ARTWORK_INVENTORY } from "../../../../../lib/biblical-atlas/registry"
import { ATLAS_GALLERY_THUMBNAILS } from "../../../../../content/biblical-atlas/gallery"

// Editorial proofs must never be cached by shared/public caches.
export const dynamic = "force-dynamic"

const CONTENT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
}

/**
 * Authenticated artwork route (EV-ATLAS-02 §6/§12.9). Unverified plates are
 * not in public/ and have no public asset URL; they are served only here,
 * only to editorial users, and only for filenames on the import inventory
 * allowlist (exact match — path traversal is impossible).
 *
 * Fail-closed: unauthenticated, non-editorial, unknown or malformed filenames
 * all return the same 404, so existence is not disclosed.
 *
 * ponytail: reads from the repo's content/ directory — fine for dev and a node
 * server; if this ever deploys to Vercel serverless, add outputFileTracing
 * for content/biblical-atlas/artwork or move plates to Vercel Blob behind the
 * same auth check.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
): Promise<Response> {
  const notFound = new Response("Not found", { status: 404 })
  const { file } = await params

  // Exact-match allowlist: original plates + generated gallery thumbnails
  // (EV-ATLAS-05 §5/§13). Path traversal is impossible; auth is unchanged.
  if (
    !ATLAS_ARTWORK_INVENTORY.some((asset) => asset.file === file) &&
    !ATLAS_GALLERY_THUMBNAILS.some((thumb) => thumb.file === file)
  ) {
    return notFound
  }

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !canPublishAsEditor(user)) {
    return notFound
  }

  const extension = file.slice(file.lastIndexOf(".")).toLowerCase()
  const contentType = CONTENT_TYPES[extension]
  if (!contentType) {
    return notFound
  }

  try {
    const data = await readFile(
      join(process.cwd(), "content", "biblical-atlas", "artwork", file),
    )
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    })
  } catch {
    return notFound
  }
}
