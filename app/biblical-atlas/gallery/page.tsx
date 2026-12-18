import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import GalleryExplorer from "../../../components/biblical-atlas/GalleryExplorer"
import { buildGalleryPlates } from "../../../lib/biblical-atlas/gallery"
import { EPILOGUE_EXPLORER, THEME_EXPLORERS } from "../../../lib/biblical-atlas/explorer"
import { ATLAS_CHAPTERS } from "../../../lib/biblical-atlas/registry"

/** Illustration gallery (EV-ATLAS-05 §5) — editor-gated via the atlas layout. */
export default function GalleryPage() {
  const plates = buildGalleryPlates(ATLAS_CHAPTERS, [...THEME_EXPLORERS, EPILOGUE_EXPLORER])

  return (
    <>
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">ILLUSTRATION GALLERY</p>
        <h1>Illustrated Plates</h1>
        <p className="atlas-chapter-subtitle">
          All eleven imported plates — editorial proofs with typeset captions,
          states and open corrections. Text embedded in artwork is never the
          authoritative teaching source.
        </p>
      </header>

      <main className="atlas-main">
        <div className="atlas-draft-banner" role="status">
          <strong>Draft — not publicly available.</strong> Every plate is an
          unverified editorial proof; none is publication-eligible. Originals
          are never overwritten; the correction register tracks all known
          issues.
        </div>
        <GalleryExplorer plates={plates} />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
