import type { Metadata } from "next"
import { notFound } from "next/navigation"
import LearnDraftBanner from "../../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../../components/biblical-atlas/LearnNav"
import ThemeExplorerView from "../../../../components/biblical-atlas/ThemeExplorerView"
import {
  ATLAS_TIMELINE,
  EPILOGUE_EXPLORER,
  getThemeExplorer,
} from "../../../../lib/biblical-atlas/explorer"
import { learnGate } from "../../../../lib/biblical-atlas/public-launch"
import { ATLAS_CHAPTERS } from "../../../../lib/biblical-atlas/registry"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ theme: string }>
}): Promise<Metadata> {
  const { theme } = await params
  const explorer = getThemeExplorer(theme)
  return { title: explorer ? explorer.title : "Explorer" }
}

/** Public-tree explorer page — themes and the separately registered epilogue. */
export default async function LearnThemeExplorerPage({
  params,
}: {
  params: Promise<{ theme: string }>
}) {
  await learnGate("explorers")
  const { theme } = await params
  const explorer = getThemeExplorer(theme)
  if (!explorer) {
    notFound()
  }
  const isEpilogue = explorer.id === EPILOGUE_EXPLORER.id

  return (
    <>
      <LearnNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">
          {isEpilogue ? "CONCLUDING EPILOGUE" : "THEOLOGICAL EXPLORER"}
        </p>
        <h1>{explorer.title}</h1>
        <p className="atlas-chapter-subtitle">{explorer.subtitle}</p>
      </header>

      <main className="atlas-main">
        <LearnDraftBanner />
        <ThemeExplorerView
          explorer={explorer}
          linkBase="/learn"
          chapters={ATLAS_CHAPTERS.map((chapter) => ({
            id: chapter.id,
            slug: chapter.slug,
            title: chapter.title,
            sequence: chapter.sequence,
          }))}
          timelineEvents={ATLAS_TIMELINE.map((event) => ({
            id: event.id,
            title: event.title,
          }))}
        />
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
