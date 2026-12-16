import Link from "next/link"
import { notFound } from "next/navigation"
import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import ScriptureReference from "../../../components/biblical-atlas/ScriptureReference"
import { atlasChapterBlockReason } from "../../../lib/biblical-atlas/publication-guard"
import {
  getAdjacentChapters,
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
  // available. Blocked chapters show metadata + the blocking reason only.
  // (Phase 01: the layout additionally restricts everything to editorial preview.)
  const blockReason = atlasChapterBlockReason(chapter)
  const { previous, next } = getAdjacentChapters(chapter.slug)

  return (
    <>
      <AtlasNav />
      <header className="atlas-chapter-header">
        <p className="atlas-chapter-sequence">
          CHAPTER {String(chapter.sequence).padStart(2, "0")} OF 10
        </p>
        <h1>{chapter.title}</h1>
        {chapter.subtitle ? (
          <p className="atlas-chapter-subtitle">{chapter.subtitle}</p>
        ) : null}
      </header>

      <main className="atlas-main">
        {blockReason ? (
          <div className="atlas-draft-banner" role="status">
            <strong>Draft — not publicly available.</strong> {blockReason}
          </div>
        ) : null}

        <section className="atlas-section" aria-labelledby="atlas-scriptures-heading">
          <h2 id="atlas-scriptures-heading">Foundational Scriptures</h2>
          {chapter.foundationalScriptures.length > 0 ? (
            <ul>
              {chapter.foundationalScriptures.map((scripture) => (
                <li key={`${scripture.reference}-${scripture.translation}`}>
                  <ScriptureReference
                    reference={scripture.reference}
                    translation={scripture.translation}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="atlas-pending">
              Awaiting master manuscript import (EV-ATLAS-02). Scripture is
              never invented.
            </p>
          )}
        </section>

        <section className="atlas-section" aria-labelledby="atlas-teaching-heading">
          <h2 id="atlas-teaching-heading">Teaching</h2>
          {chapter.teachingSections.length > 0 ? (
            chapter.teachingSections.map((section) => (
              <article key={section.heading}>
                <h3>{section.heading}</h3>
                <p>{section.body}</p>
              </article>
            ))
          ) : (
            <p className="atlas-pending">
              Teaching content is imported from the authoritative master
              manuscript in EV-ATLAS-02.
            </p>
          )}
        </section>

        {chapter.discussionQuestions.length > 0 ? (
          <section className="atlas-section" aria-labelledby="atlas-questions-heading">
            <h2 id="atlas-questions-heading">Discussion Questions</h2>
            <ol>
              {chapter.discussionQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </section>
        ) : null}

        {chapter.practicalApplications.length > 0 ? (
          <section className="atlas-section" aria-labelledby="atlas-application-heading">
            <h2 id="atlas-application-heading">Practical Applications</h2>
            <ul>
              {chapter.practicalApplications.map((application) => (
                <li key={application}>{application}</li>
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
      </main>

      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
