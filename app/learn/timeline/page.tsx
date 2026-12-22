import type { Metadata } from "next"
import LearnDraftBanner from "../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../components/biblical-atlas/LearnNav"
import TimelineExplorer from "../../../components/biblical-atlas/TimelineExplorer"
import { ATLAS_TIMELINE } from "../../../lib/biblical-atlas/explorer"
import { learnGate } from "../../../lib/biblical-atlas/public-launch"
import { ATLAS_CHAPTERS } from "../../../lib/biblical-atlas/registry"

export const metadata: Metadata = { title: "The Master Timeline" }

export default async function LearnTimelinePage() {
  await learnGate("timeline")
  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">INTERACTIVE EXPLORER</p>
        <h1>The Master Timeline</h1>
        <p className="atlas-chapter-subtitle">
          Nineteen movements from the eternal purpose to the new creation —
          biblical narrative order, no disputed chronological dates asserted.
        </p>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />
        <TimelineExplorer
          events={ATLAS_TIMELINE}
          linkBase="/learn"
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
