"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  RESOURCE_SECTION_ORDER,
  RESOURCE_SECTION_TITLES,
  formatBytes,
  type ResourceView,
} from "../../lib/biblical-atlas/gallery"

/**
 * Resource centre (EV-ATLAS-05 §8). Client component — category/chapter
 * filters and search are stateful; everything else is semantic markup.
 * Honest availability: a download anchor exists only when verified bytes do
 * (downloadHref is null otherwise — broken links are never rendered);
 * missing resources show their note instead.
 */
export default function ResourceExplorer({
  resources,
  epilogueResources,
  epilogueTitle,
}: {
  resources: ResourceView[]
  epilogueResources: ResourceView[]
  epilogueTitle: string
}) {
  const [category, setCategory] = useState("all")
  const [chapter, setChapter] = useState("all")
  const [query, setQuery] = useState("")

  const allChapters = useMemo(() => {
    const seen = new Map<string, { id: string; title: string; sequence: number; slug: string }>()
    for (const resource of resources) {
      for (const c of resource.relatedChapters) seen.set(c.id, c)
    }
    return [...seen.values()].sort((a, b) => a.sequence - b.sequence)
  }, [resources])

  const matches = (resource: ResourceView) => {
    if (category !== "all" && resource.category !== category) return false
    if (
      chapter !== "all" &&
      resource.relatedChapters.length > 0 &&
      !resource.relatedChapters.some((c) => c.id === chapter)
    ) {
      return false
    }
    if (query.trim()) {
      const haystack = `${resource.title} ${resource.description}`.toLowerCase()
      if (!haystack.includes(query.trim().toLowerCase())) return false
    }
    return true
  }

  const card = (resource: ResourceView) => (
    <li key={resource.id} id={resource.id} className="atlas-resource-card-item">
      <article className="atlas-card atlas-resource-card">
        <h3 className="atlas-card-title">{resource.title}</h3>
        <p className="atlas-body">{resource.description}</p>
        <p className="atlas-badge-row">
          {resource.format ? (
            <span className="atlas-badge" data-kind="origin">
              {resource.format}
              {resource.bytes !== null ? ` · ${formatBytes(resource.bytes)}` : ""}
            </span>
          ) : null}{" "}
          <span className="atlas-badge" data-state={resource.availability}>
            Availability: {resource.availability}
          </span>
        </p>
        {resource.downloadHref ? (
          <p>
            <a
              className="atlas-resource-download atlas-focus"
              href={resource.downloadHref}
              download
              aria-label={`Download ${resource.title}${resource.format ? ` (${resource.format}${resource.bytes !== null ? `, ${formatBytes(resource.bytes)}` : ""})` : ""} — ${resource.editorialStatus === "approved" ? "author-approved" : "draft"}, editor access only`}
            >
              Download ({resource.editorialStatus === "approved" ? "author-approved" : "draft"} — editor access only)
            </a>
          </p>
        ) : null}
        {resource.appHref ? (
          <p>
            <Link className="atlas-resource-download atlas-focus" href={resource.appHref}>
              Open teaching tool
            </Link>
          </p>
        ) : null}
        {!resource.downloadHref && !resource.appHref ? (
          <p className="atlas-resource-missing">
            Unavailable — {resource.note ?? "no verified bytes; not fabricated."}
          </p>
        ) : null}
        {resource.relatedChapters.length > 0 ? (
          <p className="atlas-entry-related">
            {resource.relatedChapters.map((c) => (
              <span key={c.id}>
                <Link className="atlas-focus" href={`/biblical-atlas/${c.slug}`}>
                  Ch {String(c.sequence).padStart(2, "0")} · {c.title}
                </Link>{" "}
              </span>
            ))}
          </p>
        ) : null}
        <p className="atlas-event-status">
          v{resource.version} · {resource.editorialStatus === "approved" ? "author-approved" : "draft"} · not
          publication-eligible · {resource.provenance}
        </p>
      </article>
    </li>
  )

  const sections = RESOURCE_SECTION_ORDER.map((section) => ({
    id: section,
    title:
      section === "epilogue-resources"
        ? `${RESOURCE_SECTION_TITLES[section]} — ${epilogueTitle}`
        : RESOURCE_SECTION_TITLES[section],
    items:
      section === "epilogue-resources"
        ? epilogueResources.filter(matches)
        : resources.filter((r) => r.category === section && matches(r)),
  })).filter((section) => section.items.length > 0)

  return (
    <>
      <div className="atlas-gallery-controls" role="search" aria-label="Resource filters">
        <label className="atlas-gallery-filter" htmlFor="atlas-res-category">
          Category
          <select
            id="atlas-res-category"
            className="atlas-focus"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {RESOURCE_SECTION_ORDER.map((section) => (
              <option key={section} value={section}>
                {RESOURCE_SECTION_TITLES[section]}
              </option>
            ))}
          </select>
        </label>
        <label className="atlas-gallery-filter" htmlFor="atlas-res-chapter">
          Chapter
          <select
            id="atlas-res-chapter"
            className="atlas-focus"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
          >
            <option value="all">All chapters</option>
            {allChapters.map((c) => (
              <option key={c.id} value={c.id}>
                {String(c.sequence).padStart(2, "0")} · {c.title}
              </option>
            ))}
          </select>
        </label>
        <label className="atlas-gallery-filter" htmlFor="atlas-res-search">
          Search
          <input
            id="atlas-res-search"
            className="atlas-focus"
            type="search"
            placeholder="Title or description…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      {sections.map((section) => (
        <section
          key={section.id}
          className="atlas-section"
          aria-labelledby={`res-section-${section.id}`}
        >
          <h2 id={`res-section-${section.id}`}>{section.title}</h2>
          <ul className="atlas-resource-grid">{section.items.map(card)}</ul>
        </section>
      ))}
      {sections.length === 0 ? (
        <p className="atlas-body" role="status">
          No resources match the current filters.
        </p>
      ) : null}
    </>
  )
}
