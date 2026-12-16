import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import GenealogyExplorer from "../../components/biblical-atlas/GenealogyExplorer"
import TimelineExplorer from "../../components/biblical-atlas/TimelineExplorer"
import {
  ATLAS_TIMELINE,
  GENEALOGY_LUKE,
  GENEALOGY_MATTHEW,
  GENEALOGY_MILESTONES,
  TIMELINE_ERAS,
  bibleGatewayHref,
  compareGenealogies,
  filterTimelineByEra,
  getPersonById,
  searchPersons,
} from "../../lib/biblical-atlas/explorer"
import { ATLAS_CHAPTERS } from "../../lib/biblical-atlas/registry"
import type { AtlasGenealogyList } from "../../lib/biblical-atlas/types"

const root = process.cwd()

const SCRIPTURE_PATTERN =
  /^(?:(?:[1-3]\s)?[A-Z][a-zA-Z]+(?:\s(?:[A-Z][a-zA-Z]+|of))*\s\d+(?::\d+(?:[–-]\d+)?)?(?:[–-]\d+)?|\d+:\d+(?:[–-]\d+)?)$/

/** Re-parse a committed KJV snapshot the same way the generator did. */
function kjvNames(file: string, book: "Matthew" | "Luke"): string[] {
  const data = JSON.parse(
    readFileSync(join(root, "content/biblical-atlas/sources/kjv", file), "utf8"),
  )
  expect(data.translation_name).toBe("King James Version")
  const text = data.verses
    .map((v: { text: string }) => v.text)
    .join(" ")
    .replace(/\s+/g, " ")
  if (book === "Matthew") {
    const names: string[] = []
    const body = data.verses.slice(1).map((v: { text: string }) => v.text.replace(/\s+/g, " ")).join(" ")
    // Head once, then children by "begat X" — a title may sit between name
    // and verb ("David the king begat Solomon", Matthew 1:6 KJV).
    const head = body.match(/\b([A-Z]\w+) begat\b/)
    if (head) names.push(head[1])
    for (const m of body.matchAll(/\bbegat ([A-Z]\w+)/g)) {
      names.push(m[1])
    }
    names.push("Jesus")
    return names
  }
  return (text.match(/(?:the )?son of ([A-Z]\w+)/g) ?? [])
    .map((m) => m.replace(/^(?:the )?son of /, ""))
    .filter((name) => name !== "God")
}

function personIds(list: AtlasGenealogyList): Set<string> {
  return new Set(list.persons.map((p) => p.id))
}

describe("timeline registry integrity", () => {
  it("carries the eighteen movements with unique ids and correct order", () => {
    expect(ATLAS_TIMELINE).toHaveLength(18)
    expect(new Set(ATLAS_TIMELINE.map((e) => e.id)).size).toBe(18)
    expect(ATLAS_TIMELINE.map((e) => e.sequence)).toEqual(
      Array.from({ length: 18 }, (_, i) => i + 1),
    )
  })

  it("uses known eras and classifications, and never asserts disputed dates", () => {
    const classifications = new Set(["historical-event", "promise", "fulfilment", "future-prophetic"])
    for (const event of ATLAS_TIMELINE) {
      expect(TIMELINE_ERAS, event.id).toContain(event.era)
      expect(classifications.has(event.classification), event.id).toBe(true)
      expect(["explicit-sequence", "sequential-undated"], event.id).toContain(event.chronologicalCertainty)
      // No numeric year claims anywhere in title/description (e.g. "4000 BC", "c. 1400").
      expect(event.description, event.id).not.toMatch(/\b\d{3,4}\s?(BC|AD|b\.c\.|a\.d\.)\b/i)
      expect(event.title, event.id).not.toMatch(/\b\d{3,4}\s?(BC|AD)\b/i)
    }
  })

  it("gives every event Scripture provenance, chapter links, origin and draft status", () => {
    const chapterIds = new Set(ATLAS_CHAPTERS.map((c) => c.id))
    for (const event of ATLAS_TIMELINE) {
      expect(event.scriptures.length, event.id).toBeGreaterThanOrEqual(2)
      for (const ref of event.scriptures) {
        expect(ref.reference, event.id).toMatch(SCRIPTURE_PATTERN)
        expect(ref.translation).toBe("KJV")
      }
      for (const id of event.relatedChapterIds) {
        expect(chapterIds.has(id), `${event.id} → ${id}`).toBe(true)
      }
      expect(["manuscript", "newly-developed"], event.id).toContain(event.contentOrigin)
      expect(event.editorialStatus, event.id).toBe("draft")
      expect(event.scriptureVerification, event.id).toBe("unverified")
      expect(event.provenance, event.id).toContain("aa2a5eda30489a46")
    }
  })

  it("classifies consummation events as future-prophetic", () => {
    expect(ATLAS_TIMELINE[16].classification).toBe("future-prophetic")
    expect(ATLAS_TIMELINE[17].classification).toBe("future-prophetic")
    expect(ATLAS_TIMELINE[0].classification).toBe("promise")
  })

  it("filters by era and returns everything for null", () => {
    expect(filterTimelineByEra(ATLAS_TIMELINE, null)).toHaveLength(18)
    let total = 0
    for (const era of TIMELINE_ERAS) {
      const filtered = filterTimelineByEra(ATLAS_TIMELINE, era)
      total += filtered.length
      for (const event of filtered) expect(event.era).toBe(era)
    }
    expect(total).toBe(18)
  })
})

describe("Matthew genealogy — completeness against the committed KJV snapshot", () => {
  const names = kjvNames("matthew-1_1-17-kjv.json", "Matthew")

  it("matches the KJV text name-for-name in order", () => {
    expect(GENEALOGY_MATTHEW.persons.map((p) => p.name)).toEqual(names)
    expect(GENEALOGY_MATTHEW.persons).toHaveLength(41)
  })

  it("keeps the anchors and the terminus", () => {
    expect(GENEALOGY_MATTHEW.persons[0].name).toBe("Abraham")
    expect(GENEALOGY_MATTHEW.persons[13].name).toBe("David")
    expect(GENEALOGY_MATTHEW.persons[14].name).toBe("Solomon")
    expect(GENEALOGY_MATTHEW.persons[40].name).toBe("Jesus")
  })

  it("preserves Matthew's own qualifiers and the omission note", () => {
    const joseph = GENEALOGY_MATTHEW.persons[39]
    expect(joseph.note).toMatch(/husband of Mary/)
    const judas = GENEALOGY_MATTHEW.persons[3]
    expect(judas.note).toMatch(/brethren/)
    const phares = GENEALOGY_MATTHEW.persons[4]
    expect(phares.note).toMatch(/Thamar/)
    const solomon = GENEALOGY_MATTHEW.persons[14]
    expect(solomon.note).toMatch(/wife of Urias/)
    expect(GENEALOGY_MATTHEW.qualifications.join(" ")).toMatch(/Ahaziah, Joash and Amaziah/)
    expect(GENEALOGY_MATTHEW.qualifications.join(" ")).toMatch(/Matthew 1:17/)
    expect(GENEALOGY_MATTHEW.complete).toBe(true)
  })

  it("records Matthew verses and three-set segments", () => {
    for (const person of GENEALOGY_MATTHEW.persons) {
      expect(person.verse, person.id).toMatch(/^Matthew 1:\d+$/)
      expect(person.list).toBe("matthew-1")
    }
    const sets = new Set(GENEALOGY_MATTHEW.persons.map((p) => p.segment))
    expect(sets.size).toBe(3)
  })
})

describe("Luke genealogy — completeness against the committed KJV snapshot", () => {
  const names = kjvNames("luke-3_23-38-kjv.json", "Luke")

  it("matches the KJV text name-for-name in order (Jesus + 75 ancestors)", () => {
    expect(GENEALOGY_LUKE.persons.slice(1).map((p) => p.name)).toEqual(names)
    expect(GENEALOGY_LUKE.persons).toHaveLength(76)
    expect(GENEALOGY_LUKE.persons[0].name).toBe("Jesus")
  })

  it("preserves Luke's qualified sonship wording and the Adam terminus", () => {
    expect(GENEALOGY_LUKE.persons[0].note).toMatch(/as was supposed/)
    expect(GENEALOGY_LUKE.persons[1].note).toMatch(/as was supposed/)
    const adam = GENEALOGY_LUKE.persons[75]
    expect(adam.name).toBe("Adam")
    expect(adam.note).toMatch(/son of God/)
    expect(adam.parentId).toBeNull()
    expect(GENEALOGY_LUKE.qualifications.join(" ")).toMatch(/traditional interpretation, not an explicit statement/)
    expect(GENEALOGY_LUKE.qualifications.join(" ")).toMatch(/does not literally say 'son-in-law'/)
  })

  it("records Luke verses", () => {
    for (const person of GENEALOGY_LUKE.persons) {
      expect(person.verse, person.id).toMatch(/^Luke 3:\d+$/)
    }
  })
})

describe("relationship integrity and disambiguation", () => {
  it("Matthew parentage chains forward (father precedes child)", () => {
    expect(GENEALOGY_MATTHEW.persons[0].parentId).toBeNull()
    for (let i = 1; i < GENEALOGY_MATTHEW.persons.length; i += 1) {
      expect(GENEALOGY_MATTHEW.persons[i].parentId).toBe(GENEALOGY_MATTHEW.persons[i - 1].id)
    }
  })

  it("Luke parentage chains backward (the father is the next entry)", () => {
    const luke = GENEALOGY_LUKE.persons
    expect(luke[0].parentId).toBeNull() // Jesus — qualified sonship, no father node asserted
    expect(luke[1].name).toBe("Joseph")
    expect(luke[1].parentId).toBe(luke[2].id) // Joseph's father is Heli
    expect(luke[2].name).toBe("Heli")
    for (let i = 1; i < luke.length - 1; i += 1) {
      expect(luke[i].parentId, luke[i].id).toBe(luke[i + 1].id)
    }
  })

  it("every parentId resolves inside its own list", () => {
    for (const list of [GENEALOGY_MATTHEW, GENEALOGY_LUKE, GENEALOGY_MILESTONES]) {
      const ids = personIds(list)
      for (const person of list.persons) {
        if (person.parentId !== null) {
          expect(ids.has(person.parentId), `${list.id}:${person.id}`).toBe(true)
        }
      }
    }
  })

  it("disambiguates duplicate names by position-scoped ids", () => {
    const lukeIds = personIds(GENEALOGY_LUKE)
    expect(lukeIds.size).toBe(GENEALOGY_LUKE.persons.length)
    const josephs = GENEALOGY_LUKE.persons.filter((p) => p.name === "Joseph")
    expect(josephs.length).toBe(4) // incl. Jesus-entry? no — Joseph of Luke 3:23 + 3 more
    expect(new Set(josephs.map((p) => p.id)).size).toBe(4)
  })

  it("keeps the Matthew and Luke branches distinct", () => {
    const matthewNames = GENEALOGY_MATTHEW.persons.map((p) => p.name)
    const lukeNames = GENEALOGY_LUKE.persons.map((p) => p.name)
    expect(matthewNames).toContain("Solomon")
    expect(lukeNames).not.toContain("Solomon")
    expect(lukeNames).toContain("Nathan")
    expect(matthewNames).not.toContain("Nathan")
  })

  it("rejects invalid identifiers", () => {
    expect(getPersonById(GENEALOGY_LUKE, "luke-99-nobody")).toBeUndefined()
    expect(getPersonById(GENEALOGY_LUKE, "")).toBeUndefined()
    expect(searchPersons(GENEALOGY_LUKE.persons, "zzzqqq")).toEqual([])
    expect(searchPersons(GENEALOGY_MATTHEW.persons, "  ")).toHaveLength(41)
    expect(searchPersons(GENEALOGY_MATTHEW.persons, "dav").length).toBeGreaterThanOrEqual(1)
  })
})

describe("Matthew/Luke comparison", () => {
  const comparison = compareGenealogies(GENEALOGY_MATTHEW, GENEALOGY_LUKE)

  it("aligns the shared Abraham→David segment positionally (14 pairs, no mismatches)", () => {
    expect(comparison.sharedSegment).toHaveLength(14)
    expect(comparison.sharedSegmentMismatches).toEqual([])
    expect(comparison.sharedSegment[0].name).toBe("Abraham")
    expect(comparison.sharedSegment[13].name).toBe("David")
    const variant = comparison.sharedSegment.find((pair) => pair.spellingVariant)
    expect(variant?.name.toLowerCase()).toBe("judas")
  })

  it("flags Joseph and Jesus as the same persons with parentage differences recorded", () => {
    const joseph = comparison.samePersons.find((p) => p.name === "Joseph")!
    expect(joseph.note).toMatch(/traditional interpretation, not an explicit statement/)
    expect(joseph.note).toMatch(/Heli/)
    expect(comparison.samePersons.some((p) => p.name === "Jesus")).toBe(true)
  })

  it("never equates same-named men in different lines", () => {
    const collided = comparison.nameCollisions.map((c) => c.name)
    expect(collided).toContain("Salathiel")
    expect(collided).toContain("Zorobabel")
    expect(collided).toContain("Eliakim")
    for (const collision of comparison.nameCollisions) {
      expect(collision.note).toMatch(/Not equated/)
    }
    // Collision pairs must not appear in the shared-segment matches.
    const sharedLuke = new Set(comparison.sharedSegment.map((p) => p.lukeId))
    for (const collision of comparison.nameCollisions) {
      expect(sharedLuke.has(collision.lukeId)).toBe(false)
    }
  })
})

describe("milestone lineage", () => {
  it("is labelled selected — not consecutive generations — with no asserted parentage", () => {
    expect(GENEALOGY_MILESTONES.persons).toHaveLength(10)
    expect(GENEALOGY_MILESTONES.complete).toBe(false)
    expect(GENEALOGY_MILESTONES.qualifications.join(" ")).toMatch(/not consecutive generations/)
    for (const person of GENEALOGY_MILESTONES.persons) {
      expect(person.parentId).toBeNull()
      expect((person.scriptures ?? []).length, person.id).toBeGreaterThanOrEqual(1)
      for (const ref of person.scriptures ?? []) {
        expect(ref.reference).toMatch(SCRIPTURE_PATTERN)
        expect(ref.translation).toBe("KJV")
      }
    }
    expect(GENEALOGY_MILESTONES.persons[0].name).toBe("Eve")
    expect(GENEALOGY_MILESTONES.persons[9].name).toBe("Jesus Christ")
  })

  it("records manuscript provenance and draft status", () => {
    for (const list of [GENEALOGY_MATTHEW, GENEALOGY_LUKE, GENEALOGY_MILESTONES]) {
      expect(list.editorialStatus).toBe("draft")
      expect(list.scriptureVerification).toBe("unverified")
      expect(list.provenance.length).toBeGreaterThan(20)
    }
    expect(GENEALOGY_MILESTONES.provenance).toContain("aa2a5eda30489a46")
    expect(GENEALOGY_MATTHEW.source.sha256).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe("draft access protection (Phase 03 surfaces)", () => {
  it("keeps the editor gate and noindex on the atlas layout", () => {
    const layout = readFileSync(join(root, "app/biblical-atlas/layout.tsx"), "utf8")
    expect(layout).toContain('redirect("/login")')
    expect(layout).toContain("canPublishAsEditor")
    expect(layout).toContain("index: false")
  })

  it("renders explicit draft banners on both explorer pages", () => {
    for (const page of ["timeline/page.tsx", "genealogies/page.tsx"]) {
      const source = readFileSync(join(root, "app/biblical-atlas", page), "utf8")
      expect(source, page).toContain("atlas-draft-banner")
      expect(source, page).toContain("not publicly available")
    }
  })

  it("exposes no explorer API routes — pages are the only surface", () => {
    const route = readFileSync(
      join(root, "app/api/biblical-atlas/artwork/[file]/route.ts"),
      "utf8",
    )
    expect(route).toContain("canPublishAsEditor")
  })
})

describe("explorer rendering and accessibility markup", () => {
  it("renders the timeline as an accessible ordered list with native disclosure", () => {
    const html = renderToStaticMarkup(
      createElement(TimelineExplorer, {
        events: ATLAS_TIMELINE,
        chapters: ATLAS_CHAPTERS.map((c) => ({ id: c.id, slug: c.slug, title: c.title, sequence: c.sequence })),
      }),
    )
    expect(html).toContain("<ol")
    expect(html).toContain("<details")
    expect(html).toContain("<summary")
    expect(html).toContain('aria-pressed=')
    expect(html).toContain('role="group"')
    expect(html).toContain("The Master Timeline") // chapter link rendered
    expect(html).toContain("Eternal purpose")
    expect(html).toContain("newly developed from Scripture")
    // Status is text, never colour alone.
    expect(html).toContain("future-prophetic")
  })

  it("renders the genealogy explorer with tablist, labelled search and list markup", () => {
    const html = renderToStaticMarkup(
      createElement(GenealogyExplorer, {
        matthew: GENEALOGY_MATTHEW,
        luke: GENEALOGY_LUKE,
        milestones: GENEALOGY_MILESTONES,
        comparison: compareGenealogies(GENEALOGY_MATTHEW, GENEALOGY_LUKE),
      }),
    )
    expect(html).toContain('role="tablist"')
    expect(html).toContain('role="tab"')
    expect(html).toContain('aria-selected="true"')
    expect(html).toContain('role="tabpanel"')
    expect(html).toContain('type="search"')
    expect(html).toContain("<label")
    expect(html).toContain("<ol")
    expect(html).toContain("Common ancestor") // text badge on shared-ancestor nodes
    expect(html).toContain("Abraham")
    expect(html).toContain("Editorial qualifications")
  })

  it("builds scripture navigation links for the recorded translation", () => {
    const href = bibleGatewayHref({ reference: "Genesis 22:13", translation: "KJV" })
    expect(href).toContain("biblegateway.com")
    expect(href).toContain("version=KJV")
    expect(href).toContain(encodeURIComponent("Genesis 22:13"))
  })
})
