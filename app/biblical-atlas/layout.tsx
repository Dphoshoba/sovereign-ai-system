import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { canPublishAsEditor } from "../../lib/publishing/editor-access"
import "./atlas.css"

// EV-ATLAS-01 §7: no draft content may leak through metadata or search indexes.
export const metadata: Metadata = {
  title: "Biblical Atlas — From Creation to Eternity",
  robots: { index: false, follow: false },
}

export default async function BiblicalAtlasLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // ponytail: whole-atlas editor gate — kept until M10 publication authorisation
  // (production HOLD). Chapters now carry authorial approval (C.1–C.12) and
  // atlasChapterBlockReason() reflects per-chapter artwork verification; public
  // exposure remains a separate M10 decision, never implied by these states.
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }
  if (!canPublishAsEditor(user)) {
    redirect("/")
  }

  return <div className="atlas-shell">{children}</div>
}
