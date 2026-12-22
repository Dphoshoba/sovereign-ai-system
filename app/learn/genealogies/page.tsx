import type { Metadata } from "next"
import GenealogyExplorer from "../../../components/biblical-atlas/GenealogyExplorer"
import LearnDraftBanner from "../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../components/biblical-atlas/LearnNav"
import {
  GENEALOGY_COMPARISON_TEACHING,
  GENEALOGY_LUKE,
  GENEALOGY_MATTHEW,
  GENEALOGY_MILESTONES,
  GENEALOGY_SOURCES,
  compareGenealogies,
} from "../../../lib/biblical-atlas/explorer"
import { learnGate } from "../../../lib/biblical-atlas/public-launch"
import { ATLAS_CHAPTERS } from "../../../lib/biblical-atlas/registry"

export const metadata: Metadata = { title: "Genealogies" }

export default async function LearnGenealogiesPage() {
  await learnGate("genealogies")
  const comparison = compareGenealogies(GENEALOGY_MATTHEW, GENEALOGY_LUKE)
  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">INTERACTIVE EXPLORER</p>
        <h1>Genealogies</h1>
        <p className="atlas-chapter-subtitle">
          Matthew 1:1&ndash;17 · Luke 3:23&ndash;38 · selected redemptive
          milestones — King James Version.
        </p>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />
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
