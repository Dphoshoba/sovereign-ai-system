import Link from "next/link"
import { notFound } from "next/navigation"
import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import ChapterContents from "../../../components/biblical-atlas/ChapterContents"
import ChapterPractice from "../../../components/biblical-atlas/ChapterPractice"
import ComparisonTable from "../../../components/biblical-atlas/ComparisonTable"
import IllustrationViewer from "../../../components/biblical-atlas/IllustrationViewer"
import KeyTruths from "../../../components/biblical-atlas/KeyTruths"
import ProgressionDiagram from "../../../components/biblical-atlas/ProgressionDiagram"
import ReadingProgress from "../../../components/biblical-atlas/ReadingProgress"
import ScriptureReference from "../../../components/biblical-atlas/ScriptureReference"
import TeachingSection from "../../../components/biblical-atlas/TeachingSection"
import { atlasChapterBlockReason } from "../../../lib/biblical-atlas/publication-guard"
import {
  getAdjacentChapters,
  getChapterById,
  getChapterBySlug,
} from "../../../lib/biblical-atlas/registry"

export default async function AtlasChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const chapter = getChapterBySlug(slug)
  if (!chapter) {
    notFound()
  }

  // Fail-closed: the guard alone decides whether teaching content renders as
  // publicly available. Blocked chapters render inside the editor-only layout
  // with an explicit draft banner; if the layout gate is ever relaxed, blocked
  // chapters must switch to notFound() here.
  const blockReason = atlasChapterBlockReason(chapter)
  const { previous, next } = getAdjacentChapters(chapter.slug)
  const related = chapter.relatedChapterIds
    .map((id) => getChapterById(id))
    .filter((c): c is NonNullable<typeof c> => c !== undefined)

  return (
    <>
      <ReadingProgress />
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">
          CHAPTER {String(chapter.sequence).padStart(2, "0")} OF 10
        </p>
        <h1>{chapter.title}</h1>
        {chapter.subtitle ? (
          <p className="atlas-chapter-subtitle">{chapter.subtitle}</p>
        ) : null}
        {chapter.foundationalScriptures.length > 0 ? (
          <p className="atlas-chapter-foundational">
            Foundational reading:{" "}
            {chapter.foundationalScriptures.map((ref, i) => (
              <span key={`${ref.reference}-${i}`}>
                {i > 0 ? "; " : ""}
                <ScriptureReference reference={ref.reference} translation={ref.translation} />
              </span>
            ))}
          </p>
        ) : null}
      </header>

      <main className="atlas-main">
        {blockReason ? (
          <div className="atlas-draft-banner" role="status">
            <strong>Draft — not publicly available.</strong> {blockReason}
          </div>
        ) : null}

        <ChapterContents
          headings={[
            ...chapter.teachingSections.map((section) => section.heading),
            ...(chapter.discussionQuestions.length > 0 ? ["Group discussion"] : []),
            ...(chapter.practicalApplications.length > 0 ? ["Study and application"] : []),
          ]}
        />

        {chapter.teachingSections.map((section, index) => (
          <TeachingSection key={section.heading} section={section} index={index} />
        ))}

        {chapter.progressions.map((progression) => (
          <ProgressionDiagram key={progression.title} progression={progression} />
        ))}

        {chapter.comparisonTables.map((table) => (
          <ComparisonTable key={table.title} table={table} />
        ))}

        <KeyTruths truths={chapter.keyTruths ?? []} />

        {chapter.illustrations.map((illustration) => (
          <IllustrationViewer
            key={illustration.plate ?? illustration.src}
            illustration={illustration}
          />
        ))}

        <ChapterPractice
          discussionQuestions={chapter.discussionQuestions}
          applications={chapter.practicalApplications}
        />

        {chapter.externalResources.length > 0 ? (
          <section className="atlas-section" aria-labelledby="atlas-resources-ch-heading">
            <h2 id="atlas-resources-ch-heading">Related teaching resources</h2>
            <ul className="atlas-external-resources">
              {chapter.externalResources.map((resource) => (
                <li key={resource.href}>
                  <a
                    className="atlas-focus"
                    href={resource.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {resource.title}
                  </a>{" "}
                  <span className="atlas-external-hint">(external, opens in a new tab)</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="atlas-section" aria-labelledby="atlas-related-heading">
            <h2 id="atlas-related-heading">Related chapters</h2>
            <ul className="atlas-related">
              {related.map((c) => (
                <li key={c.id}>
                  <Link className="atlas-focus" href={`/biblical-atlas/${c.slug}`}>
                    {String(c.sequence).padStart(2, "0")} · {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <nav className="atlas-chapter-nav" aria-label="Chapter navigation">
          {previous ? (
            <Link className="atlas-focus" href={`/biblical-atlas/${previous.slug}`}>
              &larr; {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="atlas-focus" href={`/biblical-atlas/${next.slug}`}>
              {next.title} &rarr;
            </Link>
          ) : (
            <span />
          )}
        </nav>

        <p className="atlas-provenance">
          Content v{chapter.contentVersion} · {chapter.provenance}
        </p>
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
