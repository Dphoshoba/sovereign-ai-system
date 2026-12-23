"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { PATHWAY_PROGRESS_KEY } from "../../content/biblical-atlas/pathways"
import type { StudyPathway } from "../../content/biblical-atlas/pathways"

type ProgressMap = Record<string, boolean>

const EMPTY: ProgressMap = {}

/**
 * Tiny localStorage-backed store (M11-02). useSyncExternalStore gives correct
 * SSR/hydration behaviour with no setState-in-effect: the server snapshot is
 * EMPTY and the client snapshot reads the device once, cached until changed.
 * Progress never leaves the browser — the free tier needs no account.
 */
let cache: ProgressMap | null = null
const listeners = new Set<() => void>()

function readSnapshot(): ProgressMap {
  if (typeof window === "undefined") return EMPTY
  if (cache === null) {
    try {
      const raw = window.localStorage.getItem(PATHWAY_PROGRESS_KEY)
      cache = raw ? (JSON.parse(raw) as ProgressMap) : {}
    } catch {
      cache = {}
    }
  }
  return cache
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback)
  return () => {
    listeners.delete(callback)
  }
}

function toggleItem(key: string) {
  const next: ProgressMap = { ...readSnapshot() }
  if (next[key]) {
    delete next[key]
  } else {
    next[key] = true
  }
  cache = next
  try {
    window.localStorage.setItem(PATHWAY_PROGRESS_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable (private mode) — progress stays in-memory only
  }
  for (const listener of listeners) listener()
}

export default function PathwayTracker({ pathways }: { pathways: readonly StudyPathway[] }) {
  const progress = useSyncExternalStore(subscribe, readSnapshot, () => EMPTY)

  return (
    <div className="learn-pathways">
      {pathways.map((pathway) => {
        const done = pathway.items.filter((item) => progress[`${pathway.id}:${item.id}`]).length
        const pct = Math.round((done / pathway.items.length) * 100)
        return (
          <section
            key={pathway.id}
            className="atlas-section learn-pathway"
            aria-labelledby={`pathway-${pathway.id}`}
          >
            <h2 id={`pathway-${pathway.id}`}>{pathway.title}</h2>
            <p className="atlas-body">{pathway.description}</p>
            <p className="learn-pathway-meta">
              For: {pathway.audience} ·{" "}
              <span className="learn-pathway-progress" role="status" aria-live="polite">
                {`${done}/${pathway.items.length} completed (${pct}%)`}
              </span>
            </p>
            <ol className="learn-pathway-items">
              {pathway.items.map((item) => {
                const key = `${pathway.id}:${item.id}`
                return (
                  <li key={item.id} className="learn-pathway-item">
                    <label className="learn-pathway-label">
                      <input
                        type="checkbox"
                        className="atlas-focus"
                        checked={Boolean(progress[key])}
                        onChange={() => toggleItem(key)}
                        aria-label={`Mark completed: ${item.title}`}
                      />
                      <Link className="atlas-focus" href={item.href}>
                        {item.title}
                      </Link>
                    </label>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
      <p className="atlas-provenance">
        Progress is stored locally in your browser only — the free learning tier needs no account.
      </p>
    </div>
  )
}
