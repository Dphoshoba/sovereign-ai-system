"use client"

import { useMemo, useState } from "react"
import { bibleGatewayHref } from "../../lib/biblical-atlas/explorer"
import type {
  AtlasGenealogyList,
  AtlasGenealogyPerson,
  AtlasTeachingEntry,
  GenealogyListId,
} from "../../lib/biblical-atlas/types"
import type { GenealogyComparison } from "../../lib/biblical-atlas/explorer"
import ScriptureReference from "./ScriptureReference"
import TeachingEntryCard from "./TeachingEntryCard"

/**
 * Genealogy explorer (EV-ATLAS-03 §6/§8).
 *
 * The rendering IS the accessible list alternative: every lineage is a
 * semantic ordered list of buttons — no canvas or image diagrams, nothing
 * that could imply consecutive generations where names are omitted.
 * Expansion uses native <details>; view switching, search and the detail
 * panel are the only client state.
 */

const SEGMENT_LABELS: Record<string, string> = {
  "set-1-abraham-to-david": "Set 1 — Abraham to David (Matthew 1:17)",
  "set-2-david-to-carrying-away": "Set 2 — David to the carrying away (Matthew 1:17)",
  "set-3-carrying-away-to-christ": "Set 3 — The carrying away to Christ (Matthew 1:17)",
  "jesus-to-david-nathan-line": "Jesus to David — through Nathan (Luke 3:23–31)",
  "david-to-abraham-shared": "David to Abraham — shared with Matthew (Luke 3:31–34)",
  "abraham-to-adam": "Abraham to Adam (Luke 3:34–38)",
  "redemptive-lineage": "Selected redemptive milestones",
}

type View = GenealogyListId | "comparison"

function groupBySegment(persons: readonly AtlasGenealogyPerson[]): [string, AtlasGenealogyPerson[]][] {
  const groups: [string, AtlasGenealogyPerson[]][] = []
  for (const person of persons) {
    const last = groups[groups.length - 1]
    if (last && last[0] === person.segment) last[1].push(person)
    else groups.push([person.segment, [person]])
  }
  return groups
}

export default function GenealogyExplorer({
  matthew,
  luke,
  milestones,
  comparison,
  teaching,
  chapters,
}: {
  matthew: AtlasGenealogyList
  luke: AtlasGenealogyList
  milestones: AtlasGenealogyList
  comparison: GenealogyComparison
  /** Comparative teaching sections (authorial review EV-ATLAS-06R TR02-C01/C04). */
  teaching: readonly AtlasTeachingEntry[]
  chapters: { id: string; slug: string; title: string; sequence: number }[]
}) {
  const [view, setView] = useState<View>("matthew-1")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<{ listId: GenealogyListId; personId: string } | null>(null)

  const lists: Record<GenealogyListId, AtlasGenealogyList> = useMemo(
    () => ({ "matthew-1": matthew, "luke-3": luke, "redemptive-milestones": milestones }),
    [matthew, luke, milestones],
  )

  const commonIdPairs = useMemo(() => {
    const matthewCommon = new Set<string>()
    const lukeCommon = new Set<string>()
    for (const pair of comparison.sharedSegment) {
      matthewCommon.add(pair.matthewId)
      lukeCommon.add(pair.lukeId)
    }
    return { matthewCommon, lukeCommon }
  }, [comparison])

  const activeList = view === "comparison" ? null : lists[view]
  const q = query.trim().toLowerCase()
  const filtered = activeList
    ? activeList.persons.filter((p) => !q || p.name.toLowerCase().includes(q))
    : []
  const selectedPerson = selected
    ? lists[selected.listId].persons.find((p) => p.id === selected.personId)
    : undefined

  const tabs: { id: View; label: string }[] = [
    { id: "matthew-1", label: "Matthew 1" },
    { id: "luke-3", label: "Luke 3" },
    { id: "comparison", label: "Comparison" },
    { id: "redemptive-milestones", label: "Milestones" },
  ]

  return (
    <div className="atlas-genealogy">
      <div className="atlas-tabs" role="tablist" aria-label="Genealogy views">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`atlas-tab-${tab.id}`}
            aria-selected={view === tab.id}
            aria-controls={`atlas-panel-${tab.id}`}
            className="atlas-tab atlas-focus"
            onClick={() => setView(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeList ? (
        <div
          className="atlas-tabpanel"
          role="tabpanel"
          id={`atlas-panel-${view}`}
          aria-labelledby={`atlas-tab-${view}`}
        >
          <div className="atlas-genealogy-controls">
            <label className="atlas-search-label" htmlFor="atlas-person-search">
              Search individuals in {activeList.title}
            </label>
            <input
              className="atlas-search atlas-focus"
              id="atlas-person-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. David, Joseph, Nathan…"
            />
            <span className="atlas-search-count" role="status">
              {filtered.length} of {activeList.persons.length} shown
              {activeList.complete ? "" : " · selected milestones, not consecutive generations"}
            </span>
          </div>

          {!activeList.complete ? (
            <p className="atlas-qualification-banner">
              {activeList.qualifications[0]}
            </p>
          ) : null}

          {groupBySegment(filtered).map(([segment, persons]) => (
            <details key={segment} className="atlas-branch" open>
              <summary className="atlas-focus atlas-branch-summary">
                {SEGMENT_LABELS[segment] ?? segment} ({persons.length})
              </summary>
              <ol className="atlas-person-list">
                {persons.map((person) => {
                  const isCommon =
                    (view === "matthew-1" && commonIdPairs.matthewCommon.has(person.id)) ||
                    (view === "luke-3" && commonIdPairs.lukeCommon.has(person.id))
                  return (
                    <li key={person.id}>
                      <button
                        type="button"
                        className="atlas-person atlas-focus"
                        aria-pressed={selected?.personId === person.id}
                        onClick={() => setSelected({ listId: person.list, personId: person.id })}
                      >
                        <span className="atlas-person-position" aria-hidden="true">
                          {person.position}
                        </span>
                        <span className="atlas-person-name">{person.name}</span>
                        {isCommon ? (
                          <span className="atlas-badge" data-kind="common">
                            Common ancestor — Matthew &amp; Luke
                          </span>
                        ) : null}
                        <span className="atlas-person-verse">{person.verse}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </details>
          ))}

          <section className="atlas-qualifications" aria-label="Editorial qualifications">
            <h3>Editorial qualifications</h3>
            <ul>
              {activeList.qualifications.map((qualification) => (
                <li key={qualification}>{qualification}</li>
              ))}
            </ul>
            <p className="atlas-event-status">
              {activeList.provenance}
            </p>
          </section>
        </div>
      ) : (
        <div
          className="atlas-tabpanel"
          role="tabpanel"
          id="atlas-panel-comparison"
          aria-labelledby="atlas-tab-comparison"
        >
          <section className="atlas-section" aria-labelledby="atlas-shared-heading">
            <h3 id="atlas-shared-heading">
              Shared lineage — Abraham to David ({comparison.sharedSegment.length} aligned pairs)
            </h3>
            <table className="atlas-table">
              <caption>Positionally aligned; Judas (Matthew) and Juda (Luke) are KJV spelling variants of the same name.</caption>
              <thead>
                <tr>
                  <th scope="col">Matthew 1</th>
                  <th scope="col">Luke 3</th>
                </tr>
              </thead>
              <tbody>
                {comparison.sharedSegment.map((pair) => (
                  <tr key={pair.matthewId}>
                    <td>
                      <button
                        type="button"
                        className="atlas-person-link atlas-focus"
                        onClick={() => setSelected({ listId: "matthew-1", personId: pair.matthewId })}
                      >
                        {pair.name}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="atlas-person-link atlas-focus"
                        onClick={() => setSelected({ listId: "luke-3", personId: pair.lukeId })}
                      >
                        {lists["luke-3"].persons.find((p) => p.id === pair.lukeId)?.name}
                        {pair.spellingVariant ? " (spelling variant)" : ""}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {comparison.sharedSegmentMismatches.length > 0 ? (
              <p className="atlas-qualification-banner">
                Alignment mismatches for editorial review:{" "}
                {comparison.sharedSegmentMismatches.join("; ")}
              </p>
            ) : null}
          </section>

          <section className="atlas-section" aria-labelledby="atlas-divergent-heading">
            <h3 id="atlas-divergent-heading">Divergent lines — David to Jesus</h3>
            <p className="atlas-body">
              Matthew traces the Davidic line through <strong>Solomon</strong>;
              Luke traces it through <strong>Nathan</strong>. The lists below are
              not generation-for-generation equivalents and must not be read across.
            </p>
            <div className="atlas-comparison-columns">
              <details className="atlas-branch" open>
                <summary className="atlas-focus atlas-branch-summary">
                  Matthew — Solomon line ({matthew.persons.filter((p) => p.position > 14).length} named)
                </summary>
                <ol className="atlas-person-list">
                  {matthew.persons
                    .filter((p) => p.position > 14)
                    .map((person) => (
                      <li key={person.id}>
                        <button
                          type="button"
                          className="atlas-person atlas-focus"
                          onClick={() => setSelected({ listId: "matthew-1", personId: person.id })}
                        >
                          <span className="atlas-person-name">{person.name}</span>
                          <span className="atlas-person-verse">{person.verse}</span>
                        </button>
                      </li>
                    ))}
                </ol>
              </details>
              <details className="atlas-branch" open>
                <summary className="atlas-focus atlas-branch-summary">
                  Luke — Nathan line ({luke.persons.filter((p) => p.position >= 1 && p.position <= 41).length} named)
                </summary>
                <ol className="atlas-person-list">
                  {luke.persons
                    .filter((p) => p.position >= 1 && p.position <= 41)
                    .map((person) => (
                      <li key={person.id}>
                        <button
                          type="button"
                          className="atlas-person atlas-focus"
                          onClick={() => setSelected({ listId: "luke-3", personId: person.id })}
                        >
                          <span className="atlas-person-name">{person.name}</span>
                          <span className="atlas-person-verse">{person.verse}</span>
                        </button>
                      </li>
                    ))}
                </ol>
              </details>
            </div>
          </section>

          <section className="atlas-section" aria-labelledby="atlas-same-persons-heading">
            <h3 id="atlas-same-persons-heading">Same persons in both accounts</h3>
            <ul>
              {comparison.samePersons.map((entry) => (
                <li key={entry.matthewId}>
                  <strong>{entry.name}</strong> — {entry.note}
                </li>
              ))}
            </ul>
          </section>

          <section className="atlas-section" aria-labelledby="atlas-collisions-heading">
            <h3 id="atlas-collisions-heading">Same names, different lines — not equated</h3>
            <ul>
              {comparison.nameCollisions.map((collision) => (
                <li key={`${collision.matthewId}-${collision.lukeId}`}>
                  <strong>{collision.name}</strong> — {collision.note}
                </li>
              ))}
            </ul>
          </section>

          {/* Authorial-review comparative teaching (EV-ATLAS-06R TR02-C01/C04) */}
          <section className="atlas-section" aria-labelledby="atlas-genealogy-teaching-heading">
            <h3 id="atlas-genealogy-teaching-heading">Comparative teaching — theological synthesis</h3>
            <ol className="atlas-entry-list">
              {teaching.map((entry) => (
                <TeachingEntryCard
                  key={entry.id}
                  entry={entry}
                  relatedChapters={entry.relatedChapterIds
                    .map((id) => chapters.find((c) => c.id === id))
                    .filter((c): c is { id: string; slug: string; title: string; sequence: number } => c !== undefined)}
                  relatedTimelineEvents={[]}
                />
              ))}
            </ol>
          </section>
        </div>
      )}

      {selectedPerson ? (
        <aside className="atlas-person-panel" aria-label={`Details for ${selectedPerson.name}`}>
          <div className="atlas-person-panel-header">
            <h3>{selectedPerson.name}</h3>
            <button
              type="button"
              className="atlas-person-close atlas-focus"
              aria-label="Close details"
              onClick={() => setSelected(null)}
            >
              ×
            </button>
          </div>
          <dl className="atlas-person-details">
            <dt>List</dt>
            <dd>{lists[selectedPerson.list].title}</dd>
            <dt>Scripture</dt>
            <dd>
              {selectedPerson.verse}{" "}
              <a
                className="atlas-focus"
                href={bibleGatewayHref({ reference: selectedPerson.verse, translation: "KJV" })}
                rel="noopener noreferrer"
                target="_blank"
                aria-label={`Read ${selectedPerson.verse} on BibleGateway (opens in a new tab)`}
              >
                open
              </a>
            </dd>
            {selectedPerson.note ? (
              <>
                <dt>Scripture&rsquo;s wording</dt>
                <dd>{selectedPerson.note}</dd>
              </>
            ) : null}
            {selectedPerson.significance ? (
              <>
                <dt>Significance</dt>
                <dd>{selectedPerson.significance}</dd>
              </>
            ) : null}
            {selectedPerson.scriptures && selectedPerson.scriptures.length > 0 ? (
              <>
                <dt>References</dt>
                <dd>
                  {selectedPerson.scriptures.map((reference, i) => (
                    <span key={`${reference.reference}-${i}`}>
                      {i > 0 ? "; " : ""}
                      <a
                        className="atlas-focus"
                        href={bibleGatewayHref(reference)}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <ScriptureReference
                          reference={reference.reference}
                          translation={reference.translation}
                        />
                      </a>
                    </span>
                  ))}
                </dd>
              </>
            ) : null}
            <dt>Editorial status</dt>
            <dd>Draft · scripture unverified · no biographical content beyond the cited text.</dd>
          </dl>
        </aside>
      ) : null}
    </div>
  )
}
