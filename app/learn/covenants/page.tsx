import type { Metadata } from "next"
import CovenantsBody from "../../../components/biblical-atlas/CovenantsBody"
import LearnDraftBanner from "../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../components/biblical-atlas/LearnNav"
import { learnGate } from "../../../lib/biblical-atlas/public-launch"

export const metadata: Metadata = { title: "The Covenants of God" }

export default async function LearnCovenantsPage() {
  await learnGate("covenants")
  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">INTERACTIVE EXPLORER</p>
        <h1>The Covenants of God</h1>
        <p className="atlas-chapter-subtitle">
          Five covenants compared facet by facet — context, parties, promises,
          obligations, mediator, sign, sacrifice, and relationship to Christ.
        </p>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />
        <CovenantsBody />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
