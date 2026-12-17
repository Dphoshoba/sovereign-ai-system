import AtlasNav from "../../components/biblical-atlas/AtlasNav"
import ChapterCard from "../../components/biblical-atlas/ChapterCard"
import IllustrationViewer from "../../components/biblical-atlas/IllustrationViewer"
import {
  ATLAS_CHAPTERS,
  ATLAS_COLLECTION,
  ATLAS_CONTENT_VERSION,
  ATLAS_FRONT_MATTER,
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
        <p className="atlas-hero-note">{ATLAS_FRONT_MATTER.subtitleLine}</p>
        <p className="atlas-hero-status" role="status">
          Protected editorial preview &mdash; all ten chapters are drafts
          (content v{ATLAS_CONTENT_VERSION}, imported from the master manuscript)
        </p>
      </header>

      <main className="atlas-main">
        <section className="atlas-section" aria-labelledby="atlas-editorial-note-heading">
          <h2 id="atlas-editorial-note-heading">Editorial note</h2>
          <p className="atlas-body">{ATLAS_FRONT_MATTER.editorialNote}</p>
          {ATLAS_FRONT_MATTER.frontArtwork.map((artwork) => (
            <IllustrationViewer
              key={artwork.file}
              illustration={{
                src: `/api/biblical-atlas/artwork/${artwork.file}`,
                alt: artwork.caption,
                caption: artwork.caption,
                artworkState: artwork.artworkState,
              }}
            />
          ))}
        </section>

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
                {resource.status === "available" && resource.href ? (
                  <span className="atlas-resource-state">
                    <a className="atlas-focus" href={resource.href}>
                      Available in the resource centre
                    </a>{" "}
                    &mdash; {resource.note}
                  </span>
                ) : (
                  <span className="atlas-resource-state">
                    Unavailable &mdash; {resource.note}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="atlas-section" aria-labelledby="atlas-epilogue-heading">
          <h2 id="atlas-epilogue-heading">Epilogue &mdash; To the Glory of His Name</h2>
          {ATLAS_FRONT_MATTER.epilogue.map((line) => (
            <p key={line} className="atlas-body">
              {line}
            </p>
          ))}
        </section>
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
