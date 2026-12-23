import Link from "next/link"
import { atlasChapterBlockReason } from "../../lib/biblical-atlas/publication-guard"
import type { AtlasChapter } from "../../lib/biblical-atlas/types"

/**
 * Chapter navigation card. The availability label is explicit text (never
 * colour alone) and is computed by the same fail-closed guard that protects
 * the chapter route.
 */
export default function ChapterCard({
  chapter,
  linkBase = "/biblical-atlas",
}: {
  chapter: AtlasChapter
  linkBase?: string
}) {
  const isDraft = atlasChapterBlockReason(chapter) !== null
  return (
    <Link
      href={`${linkBase}/${chapter.slug}`}
      className="atlas-card-link"
      aria-label={`Chapter ${chapter.sequence}: ${chapter.title} — ${
        isDraft ? "editorial preview, artwork verification open" : "author-approved, publication under hold"
      }`}
    >
      <article className="atlas-card">
        <span className="atlas-card-sequence" aria-hidden="true">
          {String(chapter.sequence).padStart(2, "0")}
        </span>
        <h2 className="atlas-card-title">{chapter.title}</h2>
        {chapter.subtitle ? (
          <p className="atlas-card-subtitle">{chapter.subtitle}</p>
        ) : null}
        <p className="atlas-card-status">
          {isDraft
            ? chapter.teachingSections.length > 0
              ? "Editorial preview — artwork verification open"
              : "Draft — awaiting manuscript"
            : "Author-approved — publication under HOLD"}
        </p>
      </article>
    </Link>
  )
}
