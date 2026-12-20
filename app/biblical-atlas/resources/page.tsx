import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import ResourceExplorer from "../../../components/biblical-atlas/ResourceExplorer"
import {
  EPILOGUE_COLLECTION_TITLE,
  buildEpilogueResourceViews,
  buildResourceViews,
} from "../../../lib/biblical-atlas/gallery"
import { ATLAS_CHAPTERS } from "../../../lib/biblical-atlas/registry"

/** Resource centre (EV-ATLAS-05 §8) — editor-gated via the atlas layout. */
export default function ResourcesPage() {
  const chapters = ATLAS_CHAPTERS.map((c) => ({
    id: c.id,
    title: c.title,
    sequence: c.sequence,
    slug: c.slug,
  }))

  return (
    <>
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">TEACHING RESOURCE CENTRE</p>
        <h1>Resources</h1>
        <p className="atlas-chapter-subtitle">
          Manuscripts, workbooks, posters, presentations and interactive tools
          — every download checksum-verified, editor-only, and honestly
          labelled when missing.
        </p>
      </header>

      <main className="atlas-main">
        <div className="atlas-draft-banner" role="status">
          <strong>Author-approved — not publicly available; publication under HOLD.</strong>{" "}
          Resources are checksum-verified; downloads require editor authentication
          and no resource is publication-eligible until M10 authorisation.
          Reconciled regenerated editions are recorded honestly per entry —
          missing deliverables are marked unavailable; nothing is fabricated or
          advertised that protected delivery does not serve.
        </div>
        <ResourceExplorer
          resources={buildResourceViews(chapters)}
          epilogueResources={buildEpilogueResourceViews(chapters)}
          epilogueTitle={EPILOGUE_COLLECTION_TITLE}
        />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
