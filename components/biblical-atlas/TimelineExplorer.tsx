"use client"

import Link from "next/link"
import { useState } from "react"
import { bibleGatewayHref } from "../../lib/biblical-atlas/explorer"
import { TIMELINE_ERAS } from "../../lib/biblical-atlas/types"
import type { AtlasTimelineEvent, TimelineEra } from "../../lib/biblical-atlas/types"
import ScriptureReference from "./ScriptureReference"

/**
 * Interactive timeline explorer (EV-ATLAS-03 §4/§5).
 * Vertical ordered list — no horizontal scrolling on any viewport.
 * Expansion uses native <details>/<summary> (keyboard accessible, no JS
 * state needed); era filtering is the only client state.
 */
export default function TimelineExplorer({
  events,
  chapters,
  linkBase = "/biblical-atlas",
}: {
  events: readonly AtlasTimelineEvent[]
  chapters: { id: string; slug: string; title: string; sequence: number }[]
  linkBase?: string
}) {
  const [era, setEra] = useState<TimelineEra | null>(null)
  const visible = era === null ? events : events.filter((event) => event.era === era)

  return (
    <div className="atlas-timeline-explorer">
      <div
        className="atlas-era-filters"
        role="group"
        aria-label="Filter timeline by era"
      >
        <button
          type="button"
          className="atlas-era-button atlas-focus"
          aria-pressed={era === null}
          onClick={() => setEra(null)}
        >
          All ({events.length})
        </button>
        {TIMELINE_ERAS.map((option) => {
          const count = events.filter((event) => event.era === option).length
          return (
            <button
              key={option}
              type="button"
              className="atlas-era-button atlas-focus"
              aria-pressed={era === option}
              onClick={() => setEra(era === option ? null : option)}
            >
              {option} ({count})
            </button>
          )
        })}
      </div>

      <p className="atlas-timeline-note" role="status">
        Showing {visible.length} of {events.length} movements · biblical
        narrative order — no disputed chronological dates are asserted.
      </p>

      <ol className="atlas-timeline">
        {visible.map((event) => {
          const relatedChapters = event.relatedChapterIds
            .map((id) => chapters.find((c) => c.id === id))
            .filter((c) => c !== undefined)
          return (
            <li key={event.id} id={event.id} className="atlas-timeline-item" data-era={event.era}>
              <details className="atlas-event-card">
                <summary className="atlas-focus atlas-event-summary">
                  <span className="atlas-event-sequence" aria-hidden="true">
                    {String(event.sequence).padStart(2, "0")}
                  </span>
                  <span className="atlas-event-title">{event.title}</span>
                  <span className="atlas-badge" data-kind="era">
                    {event.era}
                  </span>
                  <span className="atlas-badge" data-kind={event.classification}>
                    {event.classification}
                  </span>
                </summary>
                <div className="atlas-event-body">
                  <p className="atlas-body">{event.description}</p>

                  <p className="atlas-event-scriptures">
                    <strong>Scripture:</strong>{" "}
                    {event.scriptures.map((ref, i) => (
                      <span key={`${ref.reference}-${i}`}>
                        {i > 0 ? "; " : ""}
                        <a
                          className="atlas-focus"
                          href={bibleGatewayHref(ref)}
                          rel="noopener noreferrer"
                          target="_blank"
                          aria-label={`Read ${ref.reference} (${ref.translation}) on BibleGateway (opens in a new tab)`}
                        >
                          <ScriptureReference
                            reference={ref.reference}
                            translation={ref.translation}
                          />
                        </a>
                      </span>
                    ))}
                  </p>

                  <p className="atlas-event-meta">
                    {event.relatedIndividuals.length > 0 ? (
                      <span>
                        <strong>Individuals:</strong>{" "}
                        {event.relatedIndividuals.join(", ")}.{" "}
                      </span>
                    ) : null}
                    {event.relatedCovenants.length > 0 ? (
                      <span>
                        <strong>Covenants:</strong>{" "}
                        {event.relatedCovenants.join(", ")}.{" "}
                      </span>
                    ) : null}
                    <span>
                      <strong>Chronology:</strong>{" "}
                      {event.chronologicalCertainty === "explicit-sequence"
                        ? "sequence explicit in Scripture"
                        : "sequential, undated"}
                      .{" "}
                    </span>
                    <span>
                      <strong>Origin:</strong>{" "}
                      {event.contentOrigin === "manuscript"
                        ? "master manuscript"
                        : "newly developed from Scripture"}
                      .
                    </span>
                  </p>

                  {relatedChapters.length > 0 ? (
                    <p className="atlas-event-chapters">
                      <strong>Atlas chapters:</strong>{" "}
                      {relatedChapters.map((c) => (
                        <span key={c.id}>
                          <Link
                            className="atlas-focus"
                            href={`${linkBase}/${c.slug}`}
                          >
                            {String(c.sequence).padStart(2, "0")} · {c.title}
                          </Link>{" "}
                        </span>
                      ))}
                    </p>
                  ) : null}

                  <p className="atlas-event-status">
                    Draft · scripture unverified · {event.provenance}
                  </p>
                </div>
              </details>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
