import Link from "next/link"
import { bibleGatewayHref } from "../../lib/biblical-atlas/explorer"
import type { AtlasThemeExplorer } from "../../lib/biblical-atlas/types"
import AnchorVeilDiagram from "./AnchorVeilDiagram"
import ChapterPractice from "./ChapterPractice"
import ComparisonTable from "./ComparisonTable"
import IllustrationViewer from "./IllustrationViewer"
import ProgressionDiagram from "./ProgressionDiagram"
import RodOfStrengthDiagram from "./RodOfStrengthDiagram"
import ScriptureReference from "./ScriptureReference"
import TeachingEntryCard from "./TeachingEntryCard"

/**
 * Shared theme-explorer view (EV-ATLAS-04 §3: "reuse shared components
 * rather than creating seven independent applications"). Server component —
 * all interaction here is native <details> disclosure.
 */
export default function ThemeExplorerView({
  explorer,
  chapters,
  timelineEvents,
  linkBase = "/biblical-atlas",
}: {
  explorer: AtlasThemeExplorer
  chapters: readonly { id: string; slug: string; title: string; sequence: number }[]
  timelineEvents: readonly { id: string; title: string }[]
  linkBase?: string
}) {
  const resolveChapters = (ids: string[]) =>
    ids.map((id) => chapters.find((c) => c.id === id)).filter((c) => c !== undefined)
  const resolveEvents = (ids: string[]) =>
    ids.map((id) => timelineEvents.find((e) => e.id === id)).filter((e) => e !== undefined)

  const relatedChapters = resolveChapters(explorer.relatedChapterIds)
  const relatedEvents = resolveEvents(explorer.relatedTimelineEventIds)

  return (
    <>
      <p className="atlas-christ-focus" role="note">
        <strong>Christ at the centre:</strong> {explorer.christFocus}
      </p>

      {explorer.illustration ? (
        <section className="atlas-section" aria-labelledby={`${explorer.id}-illustration`}>
          <h2 id={`${explorer.id}-illustration`}>Master illustration</h2>
          <IllustrationViewer illustration={explorer.illustration} />
        </section>
      ) : null}

      <section className="atlas-section" aria-labelledby={`${explorer.id}-qualifications`}>
        <h2 id={`${explorer.id}-qualifications`}>Theological safeguards</h2>
        <ul className="atlas-qualifications-list">
          {explorer.qualifications.map((qualification) => (
            <li key={qualification}>{qualification}</li>
          ))}
        </ul>
      </section>

      {explorer.progressions.map((progression) => (
        <ProgressionDiagram key={progression.title} progression={progression} />
      ))}

      {explorer.comparisonTables.map((table) => (
        <ComparisonTable key={table.title} table={table} />
      ))}

      {explorer.id === "priesthood" ? (
        <AnchorVeilDiagram />
      ) : null}
      {explorer.id === "rod-of-his-strength" ? (
        <RodOfStrengthDiagram />
      ) : null}

      {explorer.provisionSets.map((set) => (
        <section
          key={set.id}
          className="atlas-section"
          aria-labelledby={`${set.id}-heading`}
        >
          <h2 id={`${set.id}-heading`}>{set.title}</h2>
          <ol className="atlas-provision-list">
            {set.items.map((item) => (
              <li key={item.label} className="atlas-provision">
                <details className="atlas-entry-card">
                  <summary className="atlas-focus atlas-entry-summary">
                    <span className="atlas-entry-title">{item.label}</span>
                    <span className="atlas-badge" data-kind="classification">
                      {set.classification}
                    </span>
                  </summary>
                  <div className="atlas-entry-body">
                    <p>
                      <a
                        className="atlas-focus"
                        href={bibleGatewayHref(item.reference)}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <ScriptureReference
                          reference={item.reference.reference}
                          translation={item.reference.translation}
                        />
                      </a>
                    </p>
                    {item.note ? <p className="atlas-body">{item.note}</p> : null}
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className="atlas-section" aria-labelledby={`${explorer.id}-teaching`}>
        <h2 id={`${explorer.id}-teaching`}>Teaching entries</h2>
        <ol className="atlas-entry-list">
          {explorer.entries.map((entry) => (
            <TeachingEntryCard
              key={entry.id}
              entry={entry}
              relatedChapters={resolveChapters(entry.relatedChapterIds)}
              linkBase={linkBase}
              relatedTimelineEvents={resolveEvents(entry.relatedTimelineEventIds)}
            />
          ))}
        </ol>
      </section>

      <ChapterPractice
        discussionQuestions={explorer.reflection}
        applications={explorer.application}
      />

      {(relatedChapters.length > 0 || relatedEvents.length > 0) && (
        <section className="atlas-section" aria-labelledby={`${explorer.id}-related`}>
          <h2 id={`${explorer.id}-related`}>Related in the atlas</h2>
          <p className="atlas-entry-related">
            {relatedChapters.map((c) => (
              <span key={c.id}>
                <Link className="atlas-focus" href={`${linkBase}/${c.slug}`}>
                  Chapter {String(c.sequence).padStart(2, "0")} · {c.title}
                </Link>{" "}
              </span>
            ))}
            {relatedEvents.map((event) => (
              <span key={event.id}>
                <Link className="atlas-focus" href={`${linkBase}/timeline#${event.id}`}>
                  Timeline · {event.title}
                </Link>{" "}
              </span>
            ))}
          </p>
        </section>
      )}

      <p className="atlas-provenance">
        Draft · scripture unverified · {explorer.provenance}
      </p>
    </>
  )
}
