import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import CovenantsBody from "../../../components/biblical-atlas/CovenantsBody"

/** Covenant explorer (EV-ATLAS-04 §5) — content sections shared with /learn via CovenantsBody. */
export default function CovenantsPage() {
  return (
    <>
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">INTERACTIVE EXPLORER</p>
        <h1>The Covenants of God</h1>
        <p className="atlas-chapter-subtitle">
          Five covenants compared facet by facet — context, parties, promises,
          obligations, mediator, sign, sacrifice, and relationship to Christ.
        </p>
      </header>

      <main className="atlas-main">
        <div className="atlas-draft-banner" role="status">
          <strong>Author-approved — not publicly available.</strong> Covenant content
          is reconciled against the cited Scriptures and the master manuscript and
          accepted with the C.1–C.12 confirmations (incl. the corrected shared
          Hebrews 7:22 wording). Publication authorisation withheld (production HOLD).
        </div>

        <CovenantsBody />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
