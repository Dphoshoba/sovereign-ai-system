import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { canPublishAsEditor } from "../publishing/editor-access"

/**
 * M11-02 public learning surfaces — launch gate.
 *
 * Two independent switches must BOTH open before any /learn surface serves
 * publicly (defence in depth, mirrors m10b-public-launch-roadmap.md Phase 1):
 *   1. `ATLAS_PUBLIC_LAUNCH === "true"` (deployment env — the single takedown
 *      flag; removing it re-closes every public surface, roadmap Phase 4).
 *   2. per-surface `publicationEligible` below — the sole publication-
 *      authorisation flag; EVERY entry stays `false` through M11 and may only
 *      be flipped by David George's written public-launch authorisation.
 *
 * While gated, /learn pages are editor-only (same fail-closed posture as the
 * /biblical-atlas tree) and the whole subtree stays `noindex`.
 */

export type LearnSurfaceId =
  | "landing"
  | "chapters"
  | "timeline"
  | "genealogies"
  | "covenants"
  | "explorers"
  | "gallery"
  | "search"
  | "pathways"

export type LearnSurface = {
  id: LearnSurfaceId
  title: string
  /** Sole publication-authorisation flag — see module header. Never inferred. */
  publicationEligible: boolean
}

export const LEARN_SURFACES: readonly LearnSurface[] = [
  { id: "landing", title: "Biblical Atlas — From Creation to Eternity", publicationEligible: false },
  { id: "chapters", title: "The ten teaching chapters", publicationEligible: false },
  { id: "timeline", title: "The Master Timeline", publicationEligible: false },
  { id: "genealogies", title: "Genealogies of the Promised Seed", publicationEligible: false },
  { id: "covenants", title: "The Covenants of God", publicationEligible: false },
  { id: "explorers", title: "Theological explorers and epilogue", publicationEligible: false },
  { id: "gallery", title: "Illustrated plate gallery", publicationEligible: false },
  { id: "search", title: "Scripture search and cross-references", publicationEligible: false },
  { id: "pathways", title: "Study pathways and reading progress", publicationEligible: false },
]

export function getLearnSurface(id: LearnSurfaceId): LearnSurface {
  const surface = LEARN_SURFACES.find((s) => s.id === id)
  if (!surface) {
    throw new Error(`unknown learn surface: ${id}`)
  }
  return surface
}

export function isPublicLaunchActive(): boolean {
  return process.env.ATLAS_PUBLIC_LAUNCH === "true"
}

export function isLearnSurfacePublic(id: LearnSurfaceId): boolean {
  return getLearnSurface(id).publicationEligible && isPublicLaunchActive()
}

export type LearnAccess = { mode: "public" } | { mode: "editor" }

/**
 * Per-page gate for /learn surfaces. Fail-closed: anonymous visitors are sent
 * to /login and authenticated non-editors to / (same destinations as the
 * sealed /biblical-atlas layout) until both launch switches open.
 */
export async function learnGate(surfaceId: LearnSurfaceId): Promise<LearnAccess> {
  if (isLearnSurfacePublic(surfaceId)) {
    return { mode: "public" }
  }
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user && canPublishAsEditor(user)) {
    return { mode: "editor" }
  }
  redirect(user ? "/" : "/login")
}
