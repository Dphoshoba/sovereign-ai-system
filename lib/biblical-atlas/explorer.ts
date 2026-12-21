/**
 * EV-ATLAS-03 — Explorer data aggregation and pure helpers.
 *
 * Comparison logic is deliberately segment-aware: matching genealogies by
 * name alone would wrongly equate same-named men in different lines
 * (Salathiel/Zorobabel/Eliakim). The only name-normalisation is the KJV
 * spelling variant Judas (Matthew) / Juda (Luke) inside the positionally
 * aligned Abraham→David segment.
 */

import lukeGenealogy from "../../content/biblical-atlas/genealogies/luke-3"
import matthewGenealogy from "../../content/biblical-atlas/genealogies/matthew-1"
import redemptiveMilestones from "../../content/biblical-atlas/genealogies/milestones"
import genealogyComparisonTeaching from "../../content/biblical-atlas/genealogies/teaching"
import genealogySources from "../../content/biblical-atlas/genealogies/sources"
import { ATLAS_TIMELINE } from "../../content/biblical-atlas/timeline"
import type {
  AtlasGenealogyList,
  AtlasGenealogyPerson,
  AtlasTimelineEvent,
  ScriptureReferenceData,
  TimelineEra,
} from "./types"
import { TIMELINE_ERAS } from "./types"

export { ATLAS_TIMELINE, TIMELINE_ERAS }
export const GENEALOGY_MATTHEW: AtlasGenealogyList = matthewGenealogy
export const GENEALOGY_LUKE: AtlasGenealogyList = lukeGenealogy
export const GENEALOGY_MILESTONES: AtlasGenealogyList = redemptiveMilestones
export const GENEALOGY_SOURCES = genealogySources
/** Comparative teaching sections — authorial review EV-ATLAS-06R (TR02-C01/C04). */
export const GENEALOGY_COMPARISON_TEACHING = genealogyComparisonTeaching

export function filterTimelineByEra(
  events: readonly AtlasTimelineEvent[],
  era: TimelineEra | null,
): AtlasTimelineEvent[] {
  return era === null ? [...events] : events.filter((event) => event.era === era)
}

export function searchPersons(
  persons: readonly AtlasGenealogyPerson[],
  query: string,
): AtlasGenealogyPerson[] {
  const q = query.trim().toLowerCase()
  if (!q) return [...persons]
  return persons.filter((person) => person.name.toLowerCase().includes(q))
}

export function getPersonById(
  list: AtlasGenealogyList,
  id: string,
): AtlasGenealogyPerson | undefined {
  return list.persons.find((person) => person.id === id)
}

/** External Scripture navigation — the manuscript's own reading resource. */
export function bibleGatewayHref(reference: ScriptureReferenceData): string {
  const version = reference.translation === "KJV" ? "&version=KJV" : ""
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(reference.reference)}${version}`
}

export type CommonAncestorMatch = {
  matthewId: string
  lukeId: string
  name: string
  /** KJV spelling differs between the lists (e.g. Judas / Juda). */
  spellingVariant: boolean
}

export type GenealogyComparison = {
  /** Positionally aligned shared segment: Abraham → David (14 pairs). */
  sharedSegment: CommonAncestorMatch[]
  /** Persons both lists intend as the same individual, with recorded parentage differences. */
  samePersons: { matthewId: string; lukeId: string; name: string; note: string }[]
  /** Same name, different recorded parentage/line position — must not be equated. */
  nameCollisions: { matthewId: string; lukeId: string; name: string; note: string }[]
  /** Names in the shared segment that failed to align — empty for the KJV text. */
  sharedSegmentMismatches: string[]
}

const SPELLING_VARIANTS: Record<string, string> = { judas: "juda" }

function sameName(a: string, b: string): boolean {
  const la = a.toLowerCase()
  const lb = b.toLowerCase()
  return la === lb || SPELLING_VARIANTS[la] === lb || SPELLING_VARIANTS[lb] === la
}

export function compareGenealogies(
  matthew: AtlasGenealogyList,
  luke: AtlasGenealogyList,
): GenealogyComparison {
  // Matthew positions 1–14 ascend Abraham → David; Luke positions 55 → 42
  // descend Abraham → David when reversed. Align positionally, not by name.
  const matthewShared = matthew.persons
    .filter((p) => p.position >= 1 && p.position <= 14)
    .sort((a, b) => a.position - b.position)
  const lukeShared = luke.persons
    .filter((p) => p.position >= 42 && p.position <= 55)
    .sort((a, b) => b.position - a.position) // Abraham (55) first

  const sharedSegment: CommonAncestorMatch[] = []
  const sharedSegmentMismatches: string[] = []
  const length = Math.min(matthewShared.length, lukeShared.length)
  for (let i = 0; i < length; i += 1) {
    const m = matthewShared[i]
    const l = lukeShared[i]
    if (sameName(m.name, l.name)) {
      sharedSegment.push({
        matthewId: m.id,
        lukeId: l.id,
        name: m.name,
        spellingVariant: m.name.toLowerCase() !== l.name.toLowerCase(),
      })
    } else {
      sharedSegmentMismatches.push(`${m.name} (Matthew ${m.verse}) vs ${l.name} (Luke ${l.verse})`)
    }
  }

  const sharedLukeIds = new Set(sharedSegment.map((pair) => pair.lukeId))
  const samePersons = [
    {
      matthewId: "matthew-40-joseph",
      lukeId: "luke-01-joseph",
      name: "Joseph",
      note:
        "Matthew 1:16: 'Joseph the husband of Mary'. Luke 3:23: '(as was supposed) the son of Joseph, which was the son of Heli'. " +
        "The fathers recorded differ (Jacob in Matthew, Heli in Luke). The view that Luke records Mary's ancestry is a traditional interpretation, not an explicit statement of the text.",
    },
    {
      matthewId: "matthew-41-jesus",
      lukeId: "luke-00-jesus",
      name: "Jesus",
      note: "The subject of both genealogies: Matthew 1:1 'Jesus Christ, the son of David, the son of Abraham'; Luke 3:23.",
    },
  ]

  // Collisions: post-David Matthew names that also appear in Luke outside the
  // shared segment — same name, different recorded parentage. Do not equate.
  const matchedMatthewIds = new Set([...sharedSegment.map((p) => p.matthewId), ...samePersons.map((p) => p.matthewId)])
  const matchedLukeIds = new Set([...sharedLukeIds, ...samePersons.map((p) => p.lukeId)])
  const nameCollisions: GenealogyComparison["nameCollisions"] = []
  for (const m of matthew.persons) {
    if (matchedMatthewIds.has(m.id)) continue
    const l = luke.persons.find((p) => !matchedLukeIds.has(p.id) && p.name.toLowerCase() === m.name.toLowerCase())
    if (l) {
      nameCollisions.push({
        matthewId: m.id,
        lukeId: l.id,
        name: m.name,
        note: `Same name in both lists but different recorded parentage (Matthew: ${m.verse}; Luke: ${l.verse}). Not equated — flagged for editorial review.`,
      })
      matchedLukeIds.add(l.id)
    }
  }

  return { sharedSegment, samePersons, nameCollisions, sharedSegmentMismatches }
}

/* ------------------------------------------------------------------ */
/* EV-ATLAS-04 / 04A — Covenant and theological explorers              */
/* ------------------------------------------------------------------ */

import bloodExplorer from "../../content/biblical-atlas/explorers/blood"
import {
  ATLAS_COVENANTS as COVENANTS_CONTENT,
  EDEN_CONTEXT as EDEN_CONTEXT_CONTENT,
  NEW_COVENANT_CONTEXT as NEW_COVENANT_CONTEXT_CONTENT,
  NEW_COVENANT_PROVISIONS as NEW_COVENANT_PROVISIONS_CONTENT,
} from "../../content/biblical-atlas/explorers/covenants"
import dwellingExplorer from "../../content/biblical-atlas/explorers/dwelling"
import kingdomExplorer from "../../content/biblical-atlas/explorers/kingdom"
import paradiseExplorer from "../../content/biblical-atlas/explorers/paradise"
import priesthoodExplorer from "../../content/biblical-atlas/explorers/priesthood"
import rodExplorer from "../../content/biblical-atlas/explorers/rod-of-his-strength"
import salvationExplorer from "../../content/biblical-atlas/explorers/salvation"
import type {
  AtlasComparisonTable,
  AtlasCovenant,
  AtlasThemeExplorer,
} from "./types"

/** The six thematic explorers of EV-ATLAS-04 §3, in display order. */
export const THEME_EXPLORERS: readonly AtlasThemeExplorer[] = [
  bloodExplorer,
  priesthoodExplorer,
  dwellingExplorer,
  salvationExplorer,
  kingdomExplorer,
  paradiseExplorer,
]

/**
 * The EV-ATLAS-04A epilogue — registered separately from the six thematic
 * explorers and from the canonical ten-chapter registry.
 */
export const EPILOGUE_EXPLORER: AtlasThemeExplorer = rodExplorer

export const ATLAS_COVENANTS: readonly AtlasCovenant[] = COVENANTS_CONTENT
export const EDEN_CONTEXT = EDEN_CONTEXT_CONTENT
export const NEW_COVENANT_PROVISIONS = NEW_COVENANT_PROVISIONS_CONTENT
export const NEW_COVENANT_CONTEXT = NEW_COVENANT_CONTEXT_CONTENT

/**
 * Resolve an /explore/<slug> route: thematic explorers first, then the
 * separately registered epilogue. Unknown slugs resolve to nothing (404).
 */
export function getThemeExplorer(slug: string): AtlasThemeExplorer | undefined {
  if (slug === EPILOGUE_EXPLORER.id) return EPILOGUE_EXPLORER
  return THEME_EXPLORERS.find((explorer) => explorer.id === slug)
}

/** Facet-by-covenant comparison table derived from the registry (EV-ATLAS-04 §5). */
export function covenantComparisonTable(): AtlasComparisonTable {
  const facets: [string, (c: AtlasCovenant) => string][] = [
    ["Biblical context", (c) => c.biblicalContext],
    ["Parties", (c) => c.parties],
    ["Promises", (c) => c.promises.join(" ")],
    ["Obligations", (c) => c.obligations],
    ["Mediator", (c) => c.mediator],
    ["Sign or memorial", (c) => c.sign],
    ["Sacrificial provision", (c) => c.sacrificialProvision],
    ["Relation to preceding covenants", (c) => c.relationToPreceding],
    ["Relation to Christ", (c) => c.relationToChrist],
    ["Key Scriptures", (c) => c.scriptures.map((s) => s.reference).join("; ")],
  ]
  return {
    title: "The five covenants compared",
    headers: ["Facet", ...ATLAS_COVENANTS.map((c) => c.name)],
    rows: facets.map(([label, get]) => [label, ...ATLAS_COVENANTS.map(get)]),
  }
}
