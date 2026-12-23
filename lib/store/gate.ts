import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { canPublishAsEditor } from "../publishing/editor-access"

/**
 * M11-04 storefront prototype page gate — EDITOR-ONLY, always.
 * The prototype is never public: it stays behind the same editor identity as
 * the sealed atlas tree until a separately authorised storefront milestone.
 * Returns the actor id for audit use; redirects fail-closed otherwise.
 */
export async function storeGate(): Promise<string> {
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
  return user.email || user.id
}
