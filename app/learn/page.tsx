import type { Metadata } from "next"
import Link from "next/link"
import ChapterCard from "../../components/biblical-atlas/ChapterCard"
import LearnDraftBanner from "../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../components/biblical-atlas/LearnNav"
import { EPILOGUE_EXPLORER, THEME_EXPLORERS } from "../../lib/biblical-atlas/explorer"
import { learnGate } from "../../lib/biblical-atlas/public-launch"
import { ATLAS_CHAPTERS, ATLAS_COLLECTION } from "../../lib/biblical-atlas/registry"

export const metadata: Metadata = { title: "Biblical Atlas — Free Biblical Education" }

/** M11-02 landing page for the public learning experience (draft, gated). */
export default async function LearnLandingPage() {
  await learnGate("landing")

  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header learn-hero">
        <p className="atlas-hero-kicker">Echoes &amp; Visions · Free Biblical Education</p>
        <h1>{ATLAS_COLLECTION}</h1>
        <p className="atlas-body learn-hero-lede">
          A complete journey through the Bible&rsquo;s redemptive arc — ten teaching
          chapters, the master timeline, genealogies, covenants, theological
          explorers and an illustrated gallery. Scripture quotations: King James
          Version. Free to read online; no account required.
        </p>
        <div className="learn-site-links">
          <Link className="atlas-focus" href="/learn/pathways">
            Start a study pathway
          </Link>
          <Link className="atlas-focus" href="/learn/search">
            Scripture search
          </Link>
          <Link className="atlas-focus" href="/">
            Echoes &amp; Visions home
          </Link>
          <Link className="atlas-focus" href="/blog">
            Read the blog
          </Link>
        </div>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />

        <section className="atlas-section" aria-labelledby="learn-chapters-heading">
          <h2 id="learn-chapters-heading">The ten teaching chapters</h2>
          <div className="atlas-card-grid">
            {ATLAS_CHAPTERS.map((chapter) => (
              <ChapterCard key={chapter.id} chapter={chapter} linkBase="/learn" />
            ))}
          </div>
        </section>

        <section className="atlas-section" aria-labelledby="learn-explorers-heading">
          <h2 id="learn-explorers-heading">Theological explorers</h2>
          <div className="atlas-card-grid">
            {[...THEME_EXPLORERS, EPILOGUE_EXPLORER].map((explorer) => (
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

        <section className="atlas-section" aria-labelledby="learn-interactive-heading">
          <h2 id="learn-interactive-heading">Interactive explorers and tools</h2>
          <ul className="atlas-related">
            <li>
              <Link className="atlas-focus" href="/learn/timeline">
                The Master Timeline — nineteen movements from the eternal purpose to the new creation
              </Link>
            </li>
            <li>
              <Link className="atlas-focus" href="/learn/genealogies">
                Genealogies — Matthew 1:1&ndash;17 and Luke 3:23&ndash;38 compared
              </Link>
            </li>
            <li>
              <Link className="atlas-focus" href="/learn/covenants">
                The Covenants of God — five covenants facet by facet
              </Link>
            </li>
            <li>
              <Link className="atlas-focus" href="/learn/gallery">
                Illustrated plate gallery
              </Link>
            </li>
          </ul>
        </section>
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
