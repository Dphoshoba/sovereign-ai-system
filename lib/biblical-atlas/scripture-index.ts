import { ATLAS_CHAPTERS } from "./registry"
import { ATLAS_TIMELINE, THEME_EXPLORERS, EPILOGUE_EXPLORER, ATLAS_COVENANTS } from "./explorer"
import type { ScriptureReferenceData } from "./types"

/**
 * M11-02 Scripture search & cross-reference index — DERIVED from the existing
 * typed content registries (the same sources the machine audits verify); no
 * new data is invented here. Every entry links back to the /learn surfaces.
 */

export type ScriptureIndexSurface = {
  title: string
  /** Route inside the learn tree, e.g. "/learn/master-timeline#teaching". */
  href: string
}

export type ScriptureIndexEntry = {
  reference: string
  translation: string
  surfaces: ScriptureIndexSurface[]
}

function add(
  map: Map<string, { translation: string; surfaces: ScriptureIndexSurface[] }>,
  refs: readonly ScriptureReferenceData[] | undefined,
  surface: ScriptureIndexSurface,
) {
  for (const ref of refs ?? []) {
    const key = ref.reference
    const existing = map.get(key)
    if (existing) {
      if (!existing.surfaces.some((s) => s.href === surface.href)) {
        existing.surfaces.push(surface)
      }
    } else {
      map.set(key, { translation: ref.translation, surfaces: [surface] })
    }
  }
}

export function buildScriptureIndex(): ScriptureIndexEntry[] {
  const map = new Map<string, { translation: string; surfaces: ScriptureIndexSurface[] }>()

  for (const chapter of ATLAS_CHAPTERS) {
    const surface = { title: `Chapter ${String(chapter.sequence).padStart(2, "0")} · ${chapter.title}`, href: `/learn/${chapter.slug}` }
    add(map, chapter.foundationalScriptures, surface)
    for (const section of chapter.teachingSections) {
      add(map, section.furtherReading, surface)
    }
  }

  for (const event of ATLAS_TIMELINE) {
    add(map, event.scriptures, { title: `Timeline · ${event.title}`, href: `/learn/timeline#${event.id}` })
  }

  for (const explorer of [...THEME_EXPLORERS, EPILOGUE_EXPLORER]) {
    const surface = { title: `Explorer · ${explorer.title}`, href: `/learn/explore/${explorer.id}` }
    for (const entry of explorer.entries) {
      add(map, entry.scriptures, surface)
    }
  }

  for (const covenant of ATLAS_COVENANTS) {
    add(map, covenant.scriptures, { title: `Covenants · ${covenant.name ?? covenant.id}`, href: "/learn/covenants" })
  }

  return [...map.entries()]
    .map(([reference, value]) => ({ reference, translation: value.translation, surfaces: value.surfaces }))
    .sort((a, b) => a.reference.localeCompare(b.reference, "en", { numeric: true }))
}

/** Books of the Bible in canonical order — for grouping/filtering in the search UI. */
export const SCRIPTURE_BOOK_ORDER = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
  "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
  "Nehemiah", "Esther", "Job", "Psalms", "Psalm", "Proverbs", "Ecclesiastes",
  "Song of Solomon", "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea",
  "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai",
  "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans",
  "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians",
  "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon",
  "Hebrews", "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude",
  "Revelation",
] as const

export function scriptureBookOf(reference: string): string {
  const match = SCRIPTURE_BOOK_ORDER
    .slice()
    .sort((a, b) => b.length - a.length)
    .find((book) => reference.startsWith(book + " ") || reference === book)
  return match ?? reference.split(" ")[0]
}
