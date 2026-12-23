import type { Metadata } from "next"
import LearnDraftBanner from "../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../components/biblical-atlas/LearnNav"
import PathwayTracker from "../../../components/biblical-atlas/PathwayTracker"
import { STUDY_PATHWAYS } from "../../../content/biblical-atlas/pathways"
import { learnGate } from "../../../lib/biblical-atlas/public-launch"

export const metadata: Metadata = { title: "Study Pathways" }

export default async function LearnPathwaysPage() {
  await learnGate("pathways")
  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">STUDY PATHWAYS</p>
        <h1>Study Pathways and Reading Progress</h1>
        <p className="atlas-chapter-subtitle">
          Curated reading orders through the atlas — track progress locally in
          your browser; the free learning tier needs no account.
        </p>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />
        <PathwayTracker pathways={STUDY_PATHWAYS} />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
