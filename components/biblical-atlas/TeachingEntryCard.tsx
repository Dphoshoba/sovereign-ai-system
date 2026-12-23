import Link from "next/link"
import { bibleGatewayHref } from "../../lib/biblical-atlas/explorer"
import type { AtlasTeachingEntry, ContentClassification } from "../../lib/biblical-atlas/types"
import ScriptureReference from "./ScriptureReference"

/**
 * Expandable teaching card (EV-ATLAS-04 §12). Native <details> disclosure —
 * keyboard accessible, no JS. Classification and origin are explicit text
 * badges (never colour alone); scripture links open BibleGateway; related
 * chapter and timeline links navigate the atlas.
 */

const CLASSIFICATION_LABELS: Record<ContentClassification, string> = {
  "explicit-scripture": "Explicit Scripture",
  "theological-interpretation": "Theological interpretation",
  "traditional-interpretation": "Traditional interpretation",
  "illustrative-typology": "Illustrative typology",
  "practical-application": "Practical application",
}

export default function TeachingEntryCard({
  entry,
  relatedChapters,
  relatedTimelineEvents,
  linkBase = "/biblical-atlas",
}: {
  entry: AtlasTeachingEntry
  relatedChapters: { id: string; slug: string; title: string; sequence: number }[]
  relatedTimelineEvents: { id: string; title: string }[]
  linkBase?: string
}) {
  return (
    <li className="atlas-entry">
      <details className="atlas-entry-card" id={entry.id}>
        <summary className="atlas-focus atlas-entry-summary">
          <span className="atlas-entry-title">{entry.heading}</span>
          <span className="atlas-badge" data-kind="classification">
            {CLASSIFICATION_LABELS[entry.classification]}
          </span>
          <span className="atlas-badge" data-kind="origin">
            {entry.origin === "manuscript" ? "Master manuscript" : "Newly developed"}
          </span>
        </summary>
        <div className="atlas-entry-body">
          <p className="atlas-body">{entry.body}</p>

          <p className="atlas-entry-scriptures">
            <strong>Scripture:</strong>{" "}
            {entry.scriptures.map((reference, i) => (
              <span key={`${reference.reference}-${i}`}>
                {i > 0 ? "; " : ""}
                <a
                  className="atlas-focus"
                  href={bibleGatewayHref(reference)}
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={`Read ${reference.reference} (${reference.translation}) on BibleGateway (opens in a new tab)`}
                >
                  <ScriptureReference
                    reference={reference.reference}
                    translation={reference.translation}
                  />
                </a>
              </span>
            ))}
          </p>

          {relatedChapters.length > 0 || relatedTimelineEvents.length > 0 ? (
            <p className="atlas-entry-related">
              {relatedChapters.length > 0 ? (
                <span>
                  <strong>Chapters:</strong>{" "}
                  {relatedChapters.map((c) => (
                    <span key={c.id}>
                      <Link className="atlas-focus" href={`${linkBase}/${c.slug}`}>
                        {String(c.sequence).padStart(2, "0")} · {c.title}
                      </Link>{" "}
                    </span>
                  ))}
                </span>
              ) : null}
              {relatedTimelineEvents.length > 0 ? (
                <span>
                  <strong>Timeline:</strong>{" "}
                  {relatedTimelineEvents.map((event) => (
                    <span key={event.id}>
                      <Link className="atlas-focus" href={`${linkBase}/timeline#${event.id}`}>
                        {event.title}
                      </Link>{" "}
                    </span>
                  ))}
                </span>
              ) : null}
            </p>
          ) : null}

          <p className="atlas-event-status">Draft · unverified · {entry.provenance}</p>
        </div>
      </details>
    </li>
  )
}
