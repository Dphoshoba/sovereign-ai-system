import { notFound } from "next/navigation"
import AtlasNav from "../../../../components/biblical-atlas/AtlasNav"
import ThemeExplorerView from "../../../../components/biblical-atlas/ThemeExplorerView"
import {
  ATLAS_TIMELINE,
  EPILOGUE_EXPLORER,
  getThemeExplorer,
} from "../../../../lib/biblical-atlas/explorer"
import { ATLAS_CHAPTERS } from "../../../../lib/biblical-atlas/registry"

/**
 * Shared dynamic route for all thematic explorers and the separately
 * registered EV-ATLAS-04A epilogue. Unknown slugs 404 — the whole subtree
 * stays editor-gated and noindex through the atlas layout.
 */
export default async function ThemeExplorerPage({
  params,
}: {
  params: Promise<{ theme: string }>
}) {
  const { theme } = await params
  const explorer = getThemeExplorer(theme)
  if (!explorer) {
    notFound()
  }
  const isEpilogue = explorer.id === EPILOGUE_EXPLORER.id

  return (
    <>
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">
          {isEpilogue ? "CONCLUDING EPILOGUE" : "THEOLOGICAL EXPLORER"}
        </p>
        <h1>{explorer.title}</h1>
        <p className="atlas-chapter-subtitle">{explorer.subtitle}</p>
      </header>

      <main className="atlas-main">
        <div className="atlas-draft-banner" role="status">
          <strong>Draft — not publicly available.</strong>{" "}
          {isEpilogue
            ? "This epilogue is newly developed theological synthesis, registered separately from the canonical ten chapters. "
            : ""}
          All content is unverified and awaits human editorial review.
        </div>

        <ThemeExplorerView
          explorer={explorer}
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
