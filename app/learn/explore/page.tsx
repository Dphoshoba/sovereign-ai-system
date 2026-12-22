import type { Metadata } from "next"
import Link from "next/link"
import LearnDraftBanner from "../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../components/biblical-atlas/LearnNav"
import { EPILOGUE_EXPLORER, THEME_EXPLORERS } from "../../../lib/biblical-atlas/explorer"
import { learnGate } from "../../../lib/biblical-atlas/public-launch"

export const metadata: Metadata = { title: "Theological Explorers" }

/** Public-tree explorer hub — the six redemptive themes plus the epilogue. */
export default async function LearnExploreHubPage() {
  await learnGate("explorers")
  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">INTERACTIVE EXPLORERS</p>
        <h1>Theological Explorers</h1>
        <p className="atlas-chapter-subtitle">
          Six redemptive themes and the concluding epilogue — every explorer
          keeps Jesus Christ at the centre.
        </p>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />

        <section className="atlas-section" aria-labelledby="learn-explore-themes-heading">
          <h2 id="learn-explore-themes-heading">The seven threads</h2>
          <div className="atlas-card-grid">
            {THEME_EXPLORERS.map((explorer) => (
              <Link
                key={explorer.id}
                href={`/learn/explore/${explorer.id}`}
                className="atlas-card-link atlas-focus"
              >
                <article className="atlas-card">
                  <h3 className="atlas-card-title">{explorer.title}</h3>
                  <p className="atlas-card-subtitle">{explorer.subtitle}</p>
                </article>
              </Link>
            ))}
          </div>
        </section>

        <section className="atlas-section" aria-labelledby="learn-explore-epilogue-heading">
          <h2 id="learn-explore-epilogue-heading">Concluding epilogue</h2>
          <Link
            href={`/learn/explore/${EPILOGUE_EXPLORER.id}`}
            className="atlas-card-link atlas-focus atlas-epilogue-link"
          >
            <article className="atlas-card atlas-card-epilogue">
              <h3 className="atlas-card-title">{EPILOGUE_EXPLORER.title}</h3>
              <p className="atlas-card-subtitle">{EPILOGUE_EXPLORER.subtitle}</p>
            </article>
          </Link>
        </section>

        <section className="atlas-section" aria-labelledby="learn-explore-covenants-heading">
          <h2 id="learn-explore-covenants-heading">Covenants</h2>
          <Link href="/learn/covenants" className="atlas-card-link atlas-focus">
            <article className="atlas-card">
              <h3 className="atlas-card-title">The Covenants of God</h3>
              <p className="atlas-card-subtitle">
                Noahic · Abrahamic · Mosaic · Davidic · New — compared facet by
                facet, with the four New Covenant provisions.
              </p>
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
