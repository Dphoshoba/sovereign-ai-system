import type { Metadata } from "next"
import LearnDraftBanner from "../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../components/biblical-atlas/LearnNav"
import ScriptureSearch from "../../../components/biblical-atlas/ScriptureSearch"
import { learnGate } from "../../../lib/biblical-atlas/public-launch"
import { buildScriptureIndex } from "../../../lib/biblical-atlas/scripture-index"

export const metadata: Metadata = { title: "Scripture Search and Cross-References" }

export default async function LearnSearchPage() {
  await learnGate("search")
  const index = buildScriptureIndex()

  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">STUDY TOOL</p>
        <h1>Scripture Search and Cross-References</h1>
        <p className="atlas-chapter-subtitle">
          Every Scripture reference across the chapters, timeline, explorers and
          covenants — {index.length} indexed references, each linked to the
          surfaces that teach from it. King James Version.
        </p>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />
        <ScriptureSearch index={index} />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
