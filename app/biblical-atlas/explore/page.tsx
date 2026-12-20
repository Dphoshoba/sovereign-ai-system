import Link from "next/link"
import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import {
  EPILOGUE_EXPLORER,
  THEME_EXPLORERS,
} from "../../../lib/biblical-atlas/explorer"

/** Explorer hub (EV-ATLAS-04 §3) — the seven redemptive themes plus the epilogue. */
export default function ExploreHubPage() {
  return (
    <>
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">INTERACTIVE EXPLORERS</p>
        <h1>Theological Explorers</h1>
        <p className="atlas-chapter-subtitle">
          Six redemptive themes and the concluding epilogue — every explorer
          keeps Jesus Christ at the centre.
        </p>
      </header>

      <main className="atlas-main">
        <div className="atlas-draft-banner" role="status">
          <strong>Author-approved — not publicly available.</strong> Explorer content
          is reconciled (TR-01–TR-14 dispositions implemented and pinned) and
          accepted with the C.1–C.12 confirmations. Publication authorisation
          withheld (production HOLD).
        </div>

        <section className="atlas-section" aria-labelledby="explore-themes-heading">
          <h2 id="explore-themes-heading">The seven threads</h2>
          <div className="atlas-card-grid">
            {THEME_EXPLORERS.map((explorer) => (
              <Link
                key={explorer.id}
                href={`/biblical-atlas/explore/${explorer.id}`}
                className="atlas-card-link atlas-focus"
              >
                <article className="atlas-card">
                  <h3 className="atlas-card-title">{explorer.title}</h3>
                  <p className="atlas-card-subtitle">{explorer.subtitle}</p>
                  <p className="atlas-card-status">Draft · unverified</p>
                </article>
              </Link>
            ))}
          </div>
        </section>

        <section className="atlas-section" aria-labelledby="explore-epilogue-heading">
          <h2 id="explore-epilogue-heading">Concluding epilogue</h2>
          <Link
            href={`/biblical-atlas/explore/${EPILOGUE_EXPLORER.id}`}
            className="atlas-card-link atlas-focus atlas-epilogue-link"
          >
            <article className="atlas-card atlas-card-epilogue">
              <h3 className="atlas-card-title">{EPILOGUE_EXPLORER.title}</h3>
              <p className="atlas-card-subtitle">{EPILOGUE_EXPLORER.subtitle}</p>
              <p className="atlas-card-status">Draft · unverified · registered separately from the ten chapters</p>
            </article>
          </Link>
        </section>

        <section className="atlas-section" aria-labelledby="explore-covenants-heading">
          <h2 id="explore-covenants-heading">Covenants</h2>
          <Link
            href="/biblical-atlas/covenants"
            className="atlas-card-link atlas-focus"
          >
            <article className="atlas-card">
              <h3 className="atlas-card-title">The Covenants of God</h3>
              <p className="atlas-card-subtitle">
                Noahic · Abrahamic · Mosaic · Davidic · New — compared facet by
                facet, with the four New Covenant provisions.
              </p>
              <p className="atlas-card-status">Draft · unverified</p>
            </article>
          </Link>
        </section>
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
