import type { Metadata } from "next"
import GalleryExplorer from "../../../components/biblical-atlas/GalleryExplorer"
import LearnDraftBanner from "../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../components/biblical-atlas/LearnNav"
import { EPILOGUE_EXPLORER, THEME_EXPLORERS } from "../../../lib/biblical-atlas/explorer"
import { buildGalleryPlates } from "../../../lib/biblical-atlas/gallery"
import { learnGate } from "../../../lib/biblical-atlas/public-launch"
import { ATLAS_CHAPTERS } from "../../../lib/biblical-atlas/registry"

export const metadata: Metadata = { title: "Illustrated Plate Gallery" }

/**
 * Public-tree illustration gallery (draft). NOTE (M11-08 finding): plate
 * artwork and thumbnails are served through the editor-gated
 * /api/biblical-atlas/artwork route — correct while this surface is
 * editor-only; a launch-time decision on a public artwork route is recorded
 * in the M11 findings (artwork APIs stay authenticated per roadmap Phase 1).
 */
export default async function LearnGalleryPage() {
  await learnGate("gallery")
  const plates = buildGalleryPlates(ATLAS_CHAPTERS, [...THEME_EXPLORERS, EPILOGUE_EXPLORER])

  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">ILLUSTRATION GALLERY</p>
        <h1>Illustrated Plates</h1>
        <p className="atlas-chapter-subtitle">
          The full plate collection with typeset captions — including the
          governed corrected editions. Text embedded in artwork is never the
          authoritative teaching source.
        </p>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />
        <GalleryExplorer plates={plates} linkBase="/learn" />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
