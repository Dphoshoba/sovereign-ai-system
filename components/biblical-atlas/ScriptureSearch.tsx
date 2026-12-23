"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import type { ScriptureIndexEntry } from "../../lib/biblical-atlas/scripture-index"
import { scriptureBookOf } from "../../lib/biblical-atlas/scripture-index"

/**
 * M11-02 Scripture search & cross-references — client-side filtering over the
 * derived index (zero dependencies; the index is embedded at build time).
 * Searches by reference text ("hebrews 7", "gen 22:13") or by surface title.
 */
export default function ScriptureSearch({ index }: { index: ScriptureIndexEntry[] }) {
  const [query, setQuery] = useState("")
  const [book, setBook] = useState("all")

  const books = useMemo(() => {
    const set = new Set(index.map((entry) => scriptureBookOf(entry.reference)))
    return [...set].sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
  }, [index])

  const normalized = query.trim().toLowerCase()
  const results = useMemo(() => {
    return index.filter((entry) => {
      if (book !== "all" && scriptureBookOf(entry.reference) !== book) return false
      if (!normalized) return true
      return (
        entry.reference.toLowerCase().includes(normalized) ||
        entry.surfaces.some((s) => s.title.toLowerCase().includes(normalized))
      )
    })
  }, [index, normalized, book])

  return (
    <div className="learn-search">
      <div className="learn-search-controls">
        <label className="learn-search-field" htmlFor="learn-scripture-query">
          Search references or surfaces
          <input
            id="learn-scripture-query"
            className="atlas-focus"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. Hebrews 7:22, Genesis 22, covenant"
            aria-describedby="learn-search-count"
          />
        </label>
        <label className="learn-search-field" htmlFor="learn-scripture-book">
          Book
          <select
            id="learn-scripture-book"
            className="atlas-focus"
            value={book}
            onChange={(event) => setBook(event.target.value)}
          >
            <option value="all">All books</option>
            {books.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p id="learn-search-count" className="learn-search-count" role="status" aria-live="polite">
        {results.length} of {index.length} indexed references
      </p>
      <ul className="learn-search-results">
        {results.slice(0, 200).map((entry) => (
          <li key={entry.reference} className="learn-search-result">
            <strong className="learn-search-ref">
              {entry.reference} <span className="learn-search-translation">({entry.translation})</span>
            </strong>
            <ul className="learn-search-surfaces">
              {entry.surfaces.map((surface) => (
                <li key={surface.href}>
                  <Link className="atlas-focus" href={surface.href}>
                    {surface.title}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {results.length > 200 ? (
        <p className="learn-search-count">Refine the search — showing the first 200 matches.</p>
      ) : null}
    </div>
  )
}
