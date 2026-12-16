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
  // ponytail: whole-atlas editor gate while every chapter is draft (Phase 01);
  // in EV-ATLAS-02+, keep this for previews but let approved chapters render
  // publicly via isAtlasChapterPubliclyAvailable() in the route.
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
