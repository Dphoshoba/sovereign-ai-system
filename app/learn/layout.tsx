import type { Metadata } from "next"
import "../biblical-atlas/atlas.css"
import "./learn.css"

/**
 * M11-02 public Biblical-education tree (DRAFT).
 *
 * Gating is per page via learnGate() (lib/biblical-atlas/public-launch.ts):
 * while ATLAS_PUBLIC_LAUNCH is unset or any surface keeps
 * publicationEligible:false, every page below is editor-only and the whole
 * subtree stays noindex — protected and non-indexable until launch
 * authorisation (EV-ATLAS-M11 §M11-02). The sealed /biblical-atlas editor
 * tree is untouched; this tree reuses the same content registries and shared
 * views through the linkBase="/learn" prop.
 */
export const metadata: Metadata = {
  title: {
    default: "From Creation to Eternity — Biblical Teaching Atlas",
    template: "%s — From Creation to Eternity",
  },
  description:
    "A free biblical education experience: ten teaching chapters, the master timeline, genealogies, covenants, theological explorers and an illustrated gallery — King James Version.",
  robots: { index: false, follow: false },
}

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <div className="atlas-shell learn-shell">{children}</div>
}
