import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import TimelineExplorer from "../../../components/biblical-atlas/TimelineExplorer"
import { ATLAS_TIMELINE } from "../../../lib/biblical-atlas/explorer"
import { ATLAS_CHAPTERS } from "../../../lib/biblical-atlas/registry"

export default function AtlasTimelinePage() {
  return (
    <>
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">INTERACTIVE EXPLORER</p>
        <h1>The Master Timeline</h1>
        <p className="atlas-chapter-subtitle">
          Eighteen movements from the eternal purpose to the new creation —
          biblical narrative order, no disputed chronological dates asserted.
        </p>
      </header>

      <main className="atlas-main">
        <div className="atlas-draft-banner" role="status">
          <strong>Author-approved — not publicly available.</strong> Timeline content
          is reconciled against the master manuscript and accepted with the C.1–C.12
          theological confirmations; Scripture references machine-verified (0 invalid).
          Publication authorisation withheld (production HOLD).
        </div>

        <TimelineExplorer
          events={ATLAS_TIMELINE}
          chapters={ATLAS_CHAPTERS.map((chapter) => ({
            id: chapter.id,
            slug: chapter.slug,
            title: chapter.title,
            sequence: chapter.sequence,
          }))}
        />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
