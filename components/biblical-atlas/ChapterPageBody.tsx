import Link from "next/link"
import { notFound } from "next/navigation"
import ChapterContents from "./ChapterContents"
import ChapterPractice from "./ChapterPractice"
import ComparisonTable from "./ComparisonTable"
import IllustrationViewer from "./IllustrationViewer"
import KeyTruths from "./KeyTruths"
import ProgressionDiagram from "./ProgressionDiagram"
import ReadingProgress from "./ReadingProgress"
import ScriptureReference from "./ScriptureReference"
import TeachingSection from "./TeachingSection"
import { atlasChapterBlockReason } from "../../lib/biblical-atlas/publication-guard"
import { getAdjacentChapters, getChapterById } from "../../lib/biblical-atlas/registry"
import type { AtlasChapter } from "../../lib/biblical-atlas/types"

/**
 * Shared chapter body for BOTH the editor preview tree (/biblical-atlas/[slug])
 * and the M11-02 public learning tree (/learn/chapter/[slug]) — one source of
 * truth for the teaching content; the trees differ only in chrome and gating.
 *
 * `failClosedOnBlock`: the public tree must never render a blocked chapter —
 * it 404s instead (the guard comment in the original page mandated exactly
 * this if the gate is relaxed). The editor tree keeps the in-page draft banner.
 */
export default function ChapterPageBody({
  chapter,
  linkBase = "/biblical-atlas",
  failClosedOnBlock = false,
}: {
  chapter: AtlasChapter
  linkBase?: string
  failClosedOnBlock?: boolean
}) {
  const blockReason = atlasChapterBlockReason(chapter)
  if (blockReason && failClosedOnBlock) {
    notFound()
  }
  const { previous, next } = getAdjacentChapters(chapter.slug)
  const related = chapter.relatedChapterIds
    .map((id) => getChapterById(id))
    .filter((c): c is NonNullable<typeof c> => c !== undefined)

  return (
    <>
      <ReadingProgress />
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
                  <Link className="atlas-focus" href={`${linkBase}/${c.slug}`}>
                    {String(c.sequence).padStart(2, "0")} · {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <nav className="atlas-chapter-nav" aria-label="Chapter navigation">
          {previous ? (
            <Link className="atlas-focus" href={`${linkBase}/${previous.slug}`}>
              &larr; {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="atlas-focus" href={`${linkBase}/${next.slug}`}>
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
    </>
  )
}
