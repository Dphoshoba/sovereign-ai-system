import AtlasNav from "../../components/biblical-atlas/AtlasNav"
import ChapterCard from "../../components/biblical-atlas/ChapterCard"
import {
  ATLAS_CHAPTERS,
  ATLAS_COLLECTION,
  ATLAS_CONTENT_VERSION,
  ATLAS_PROGRAMME,
  ATLAS_RESOURCE_MANIFEST,
} from "../../lib/biblical-atlas/registry"

export default function BiblicalAtlasPage() {
  return (
    <>
      <AtlasNav />
      <header className="atlas-hero">
        <p className="atlas-hero-kicker">{ATLAS_PROGRAMME}</p>
        <h1>{ATLAS_COLLECTION}</h1>
        <p className="atlas-hero-note">
          Revealing Jesus Christ as the centre of God&rsquo;s redemptive plan,
          from Creation to Eternity.
        </p>
        <p className="atlas-hero-status" role="status">
          Protected editorial preview &mdash; all ten chapters are drafts
          (content v{ATLAS_CONTENT_VERSION})
        </p>
      </header>

      <main className="atlas-main">
        <section aria-labelledby="atlas-chapters-heading">
          <h2 id="atlas-chapters-heading">The Ten Chapters</h2>
          <div className="atlas-card-grid">
            {ATLAS_CHAPTERS.map((chapter) => (
              <ChapterCard key={chapter.id} chapter={chapter} />
            ))}
          </div>
        </section>

        <section className="atlas-section" aria-labelledby="atlas-resources-heading">
          <h2 id="atlas-resources-heading">Resources</h2>
          <ul className="atlas-resource-list">
            {ATLAS_RESOURCE_MANIFEST.map((resource) => (
              <li key={resource.id} className="atlas-resource">
                <span className="atlas-resource-title">{resource.title}</span>
                <span className="atlas-resource-state">
                  Unavailable &mdash; {resource.note}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
