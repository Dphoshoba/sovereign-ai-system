import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import GenealogyExplorer from "../../../components/biblical-atlas/GenealogyExplorer"
import {
  GENEALOGY_COMPARISON_TEACHING,
  GENEALOGY_LUKE,
  GENEALOGY_MATTHEW,
  GENEALOGY_MILESTONES,
  GENEALOGY_SOURCES,
  compareGenealogies,
} from "../../../lib/biblical-atlas/explorer"
import { ATLAS_CHAPTERS } from "../../../lib/biblical-atlas/registry"

export default function AtlasGenealogiesPage() {
  const comparison = compareGenealogies(GENEALOGY_MATTHEW, GENEALOGY_LUKE)
  return (
    <>
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">INTERACTIVE EXPLORER</p>
        <h1>Genealogies</h1>
        <p className="atlas-chapter-subtitle">
          Matthew 1:1&ndash;17 · Luke 3:23&ndash;38 · selected redemptive
          milestones — King James Version.
        </p>
      </header>

      <main className="atlas-main">
        <div className="atlas-draft-banner" role="status">
          <strong>Author-approved — not publicly available.</strong> Genealogy
          datasets reconciled and accepted with the C.1–C.12 confirmations. Matthew
          traces the Davidic line through Solomon; Luke through Nathan — the
          maternal-line reading of Luke is labelled as a traditional
          interpretation, not an explicit statement of the text. Publication
          authorisation withheld (production HOLD).
        </div>

        <GenealogyExplorer
          matthew={GENEALOGY_MATTHEW}
          luke={GENEALOGY_LUKE}
          milestones={GENEALOGY_MILESTONES}
          comparison={comparison}
          teaching={GENEALOGY_COMPARISON_TEACHING}
          chapters={ATLAS_CHAPTERS.map((c) => ({ id: c.id, slug: c.slug, title: c.title, sequence: c.sequence }))}
        />

        <p className="atlas-provenance">
          Source snapshots: {GENEALOGY_SOURCES.translation} via{" "}
          {GENEALOGY_SOURCES.fetchedFrom}, retrieved {GENEALOGY_SOURCES.retrievedAt}
          ; checksums recorded in content/biblical-atlas/genealogies/sources.ts.
        </p>
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
