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
