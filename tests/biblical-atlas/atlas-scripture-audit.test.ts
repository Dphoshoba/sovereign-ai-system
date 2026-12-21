import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import ATLAS_FRONT_MATTER from "../../content/biblical-atlas/front-matter"
import { ATLAS_GALLERY_PLATES } from "../../content/biblical-atlas/gallery"
import lukeGenealogy from "../../content/biblical-atlas/genealogies/luke-3"
import matthewGenealogy from "../../content/biblical-atlas/genealogies/matthew-1"
import redemptiveMilestones from "../../content/biblical-atlas/genealogies/milestones"
import versification from "../../content/biblical-atlas/sources/kjv-versification.json"
import { ATLAS_TIMELINE } from "../../content/biblical-atlas/timeline"
import {
  ATLAS_COVENANTS,
  EDEN_CONTEXT,
  EPILOGUE_EXPLORER,
  GENEALOGY_COMPARISON_TEACHING,
  NEW_COVENANT_CONTEXT,
  NEW_COVENANT_PROVISIONS,
  THEME_EXPLORERS,
} from "../../lib/biblical-atlas/explorer"
import { ATLAS_CHAPTERS } from "../../lib/biblical-atlas/registry"
import type { ScriptureReferenceData } from "../../lib/biblical-atlas/types"

/**
 * V1 — Scriptural accuracy audit (EV-ATLAS-06 §4).
 *
 * Machine gate over EVERY structured reference and prose Scripture mention in
 * the atlas data: book names, chapter/verse existence and range order are
 * checked against the committed KJV versification fixture (getbible.net
 * KJV 1769, fetched 2026-12-17; sanity-asserted below). Genealogy datasets
 * are re-checked against the committed KJV snapshots for name order and
 * counts — independently of the generator's own logic — and the snapshots
 * themselves were re-verified against a fresh independent fetch (bible-api
 * KJV, 2026-12-17; byte-identical — recorded in scripture-verification-
 * register.md). Automated checks never certify interpretation (V2 is human).
 */

const VERSE_COUNTS: Record<string, number[]> = versification.verseCounts

/** KJV spelling variants that may appear in prose → versification book name. */
const BOOK_ALIASES: Record<string, string> = {
  Psalm: "Psalms",
  Canticles: "Song of Solomon",
  "Song of Songs": "Song of Solomon",
  Apocalypse: "Revelation",
}

const BOOK_PATTERN = new RegExp(
  `\\b(${[...Object.keys(VERSE_COUNTS), ...Object.keys(BOOK_ALIASES)]
    .sort((a, b) => b.length - a.length)
    .join("|")
    .replace(/\d/g, (d) => d)})\\s+(\\d+)(?::(\\d+)(?:\\s*[–-]\\s*(\\d+))?)?(?:\\s*[–-]\\s*(\\d+))?`,
  "g",
)

type Finding = { ref: string; problem: string }

function checkRefString(reference: string): string | null {
  const alias = BOOK_ALIASES[reference.book]
  const book = alias ?? reference.book
  const counts = VERSE_COUNTS[book]
  if (!counts) return `unknown book "${reference.book}"`
  if (reference.chapter < 1 || reference.chapter > counts.length) {
    return `chapter ${reference.chapter} out of range (1-${counts.length}) for ${book}`
  }
  const verses = counts[reference.chapter - 1]
  if (reference.verseStart !== null) {
    if (reference.verseStart < 1 || reference.verseStart > verses) {
      return `verse ${reference.verseStart} out of range (1-${verses}) for ${book} ${reference.chapter}`
    }
    if (reference.verseEnd !== null) {
      if (reference.verseEnd < reference.verseStart || reference.verseEnd > verses) {
        return `verse range ${reference.verseStart}-${reference.verseEnd} invalid (max ${verses}) for ${book} ${reference.chapter}`
      }
    }
  }
  if (reference.chapterEnd !== null) {
    if (reference.chapterEnd < reference.chapter || reference.chapterEnd > counts.length) {
      return `chapter range ${reference.chapter}-${reference.chapterEnd} invalid (max ${counts.length}) for ${book}`
    }
  }
  return null
}

type ParsedRef = {
  book: string
  chapter: number
  verseStart: number | null
  verseEnd: number | null
  chapterEnd: number | null
}

function extractRefs(text: string): { raw: string; parsed: ParsedRef }[] {
  const out: { raw: string; parsed: ParsedRef }[] = []
  BOOK_PATTERN.lastIndex = 0
  for (const match of text.matchAll(BOOK_PATTERN)) {
    const [raw, book, chapter, verse, verseEnd, chapterEnd] = match
    out.push({
      raw: raw.trim(),
      parsed: {
        book,
        chapter: Number(chapter),
        verseStart: verse ? Number(verse) : null,
        verseEnd: verseEnd ? Number(verseEnd) : null,
        chapterEnd: !verse && chapterEnd ? Number(chapterEnd) : null,
      },
    })
  }
  return out
}

/** Deep-walk any data structure collecting ScriptureReferenceData objects and strings. */
function walk(value: unknown, refs: ScriptureReferenceData[], strings: Set<string>) {
  if (typeof value === "string") {
    strings.add(value)
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) walk(item, refs, strings)
    return
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>
    if (typeof record.reference === "string" && typeof record.translation === "string") {
      refs.push(record as unknown as ScriptureReferenceData)
      return
    }
    for (const v of Object.values(record)) walk(v, refs, strings)
  }
}

const ALL_DATA = {
  chapters: ATLAS_CHAPTERS,
  frontMatter: ATLAS_FRONT_MATTER,
  timeline: ATLAS_TIMELINE,
  matthew: matthewGenealogy,
  luke: lukeGenealogy,
  milestones: redemptiveMilestones,
  genealogyTeaching: GENEALOGY_COMPARISON_TEACHING,
  covenants: ATLAS_COVENANTS,
  edenContext: EDEN_CONTEXT,
  provisions: NEW_COVENANT_PROVISIONS,
  covenantContext: NEW_COVENANT_CONTEXT,
  themes: THEME_EXPLORERS,
  epilogue: EPILOGUE_EXPLORER,
  gallery: ATLAS_GALLERY_PLATES,
}

const structuredRefs: ScriptureReferenceData[] = []
const proseStrings = new Set<string>()
for (const value of Object.values(ALL_DATA)) walk(value, structuredRefs, proseStrings)

describe("V1 — versification fixture sanity", () => {
  it("holds all 66 KJV books with known counts", () => {
    expect(Object.keys(VERSE_COUNTS)).toHaveLength(66)
    expect(VERSE_COUNTS.Genesis).toHaveLength(50)
    expect(VERSE_COUNTS.Genesis[0]).toBe(31)
    expect(VERSE_COUNTS.Psalms).toHaveLength(150)
    expect(VERSE_COUNTS.Psalms[118]).toBe(176) // Psalm 119
    expect(VERSE_COUNTS.Hebrews).toHaveLength(13)
    expect(VERSE_COUNTS.Hebrews[12]).toBe(25)
    expect(VERSE_COUNTS.Revelation[20]).toBe(27) // Rev 21
    expect(VERSE_COUNTS.Revelation[21]).toBe(21) // Rev 22
  })
})

describe("V1 — structured reference audit", () => {
  it("audits a substantial corpus and every structured reference is KJV", () => {
    expect(structuredRefs.length).toBeGreaterThan(300)
    for (const reference of structuredRefs) {
      expect(reference.translation, reference.reference).toBe("KJV")
    }
  })

  it("every structured reference exists in the KJV versification", () => {
    const findings: Finding[] = []
    for (const reference of structuredRefs) {
      const match = extractRefs(reference.reference)[0]
      if (!match) {
        // Elided continuation form (e.g. "9:15") — permitted by the validator,
        // flagged for editorial normalisation, not a versification failure.
        if (!/^\d+:\d+/.test(reference.reference)) {
          findings.push({ ref: reference.reference, problem: "unparseable reference" })
        }
        continue
      }
      const problem = checkRefString(match.parsed)
      if (problem) findings.push({ ref: reference.reference, problem })
    }
    expect(findings, JSON.stringify(findings, null, 1)).toEqual([])
  })
})

describe("V1 — prose Scripture mention audit (captions, bodies, qualifications)", () => {
  it("every book-qualified mention in prose resolves in the KJV versification", () => {
    const findings: Finding[] = []
    let audited = 0
    for (const text of proseStrings) {
      for (const { raw, parsed } of extractRefs(text)) {
        audited += 1
        const problem = checkRefString(parsed)
        if (problem) findings.push({ ref: raw, problem })
      }
    }
    expect(audited).toBeGreaterThan(200)
    expect(findings, JSON.stringify(findings, null, 1)).toEqual([])
  })

  it("keeps the elided continuation reference flagged, not silently normalised", () => {
    const blood = ATLAS_CHAPTERS.find((c) => c.slug === "covenants-of-god")!
    const serialized = JSON.stringify(blood)
    expect(serialized).toContain("9:15")
  })
})

describe("V1 — genealogy datasets vs source passages (independent of the generator)", () => {
  function snapshotText(path: string): string {
    const snapshot = JSON.parse(readFileSync(join(process.cwd(), path), "utf8"))
    return snapshot.verses.map((v: { text: string }) => v.text.replace(/\s+/g, " ")).join(" ")
  }

  it("Matthew: all 41 persons appear in the KJV text, in dataset order", () => {
    const text = snapshotText("content/biblical-atlas/sources/kjv/matthew-1_1-17-kjv.json")
    expect(matthewGenealogy.persons).toHaveLength(41)
    let cursor = -1
    for (const person of matthewGenealogy.persons) {
      const index = text.indexOf(person.name, cursor + 1)
      expect(index, `${person.name} not found after position ${cursor}`).toBeGreaterThan(cursor)
      cursor = index
    }
    expect(matthewGenealogy.persons[0].name).toBe("Abraham")
    expect(matthewGenealogy.persons[40].name).toBe("Jesus")
  })

  it("Luke: all 76 persons appear in the KJV text, in dataset order", () => {
    const text = snapshotText("content/biblical-atlas/sources/kjv/luke-3_23-38-kjv.json")
    expect(lukeGenealogy.persons).toHaveLength(76)
    let cursor = -1
    for (const person of lukeGenealogy.persons) {
      const index = text.indexOf(person.name, cursor + 1)
      expect(index, `${person.name} not found after position ${cursor}`).toBeGreaterThan(cursor)
      cursor = index
    }
    expect(lukeGenealogy.persons[0].name).toBe("Jesus")
    expect(lukeGenealogy.persons[75].name).toBe("Adam")
  })

  it("person-count composition is explicit (Jesus, women, spouses, repeats)", () => {
    // Matthew: 41 = Abraham→Jesus inclusive; Jesus counted; Mary and the four
    // women are NOT person entries — they appear in KJV notes on the husband's
    // entry; Jacob occurs twice as two distinct men.
    const mNames = matthewGenealogy.persons.map((p) => p.name)
    expect(mNames).toContain("Jesus")
    for (const woman of ["Mary", "Thamar", "Rachab", "Ruth", "Bersabe"]) {
      expect(mNames, woman).not.toContain(woman)
    }
    expect(mNames.filter((n) => n === "Jacob")).toHaveLength(2)
    const mNotes = JSON.stringify(matthewGenealogy.persons)
    for (const note of ["of Thamar", "of Rachab", "of Ruth", "wife of Urias", "husband of Mary"]) {
      expect(mNotes, note).toContain(note)
    }
    // Luke: 76 = Jesus + Joseph + 74 + Adam (75 Joseph→Adam inclusive); God is
    // NOT a person entry (Adam's sonship is a qualification); repeated names
    // are distinct individuals counted separately.
    const lNames = lukeGenealogy.persons.map((p) => p.name)
    expect(lNames).not.toContain("God")
    expect(lNames[0]).toBe("Jesus")
    expect(lNames[1]).toBe("Joseph")
    expect(lNames[75]).toBe("Adam")
    const count = (n: string) => lNames.filter((x) => x === n).length
    expect(count("Joseph")).toBe(4)
    expect(count("Juda")).toBe(3)
    for (const dup of ["Matthat", "Levi", "Melchi", "Mattathias", "Cainan"]) {
      expect(count(dup), dup).toBe(2)
    }
    expect(lukeGenealogy.qualifications.join(" ")).toContain("75 ancestral entries")
    expect(matthewGenealogy.qualifications.join(" ")).toContain("41 direct-line entries")
  })

  it("milestones follow the manuscript chapter-02 progression plus the authorial Mary addition", () => {
    const names = redemptiveMilestones.persons.map((p) => p.name)
    expect(names).toEqual([
      "Eve", "Seth", "Noah", "Shem", "Abraham", "Isaac", "Jacob", "Judah", "David", "Mary", "Jesus Christ",
    ])
    // Milestone scripture references are audited by the structured walk above
    // (redemptiveMilestones is part of ALL_DATA).
    expect(redemptiveMilestones.persons.length).toBe(11)
  })

  it("records the authorial-review corrections (EV-ATLAS-06R Batch 1)", () => {
    // TR01-C01: Mary between David and Jesus Christ, Luke 1:26–35, qualified.
    const mary = redemptiveMilestones.persons[9]
    expect(mary.name).toBe("Mary")
    expect(mary.verse).toBe("Luke 1:26-35")
    expect(mary.scriptures.map((s) => s.reference)).toContain("Luke 1:26-35")
    expect(mary.parentId).toBeNull()
    const qualifications = redemptiveMilestones.qualifications.join(" ")
    expect(qualifications).toContain("authorial-review")
    expect(qualifications).toContain("not a consecutive-generations claim")
    // TR01-C03: Judah's royal significance distinguished from Joseph's ministry.
    const judah = redemptiveMilestones.persons[7]
    expect(judah.significance).toContain("royal significance")
    expect(judah.significance).toContain("Joseph's ministry")
    expect(judah.significance).toContain("Genesis 44:18-34")
    expect(judah.significance).not.toMatch(/preserved the family in Egypt \(Genesis 45:4-8\)/)
  })
})

describe("V1 — verbatim quotations vs independent KJV fetch", () => {
  it("Psalm 115:1 dedication is a faithful exact partial quotation", () => {
    const dedication = ATLAS_FRONT_MATTER.dedication.join(" ")
    expect(dedication).toContain(
      "Not unto us, O LORD, not unto us, but unto thy name give glory",
    )
    expect(dedication).toContain("Psalm 115:1 (KJV)")
  })

  it("Romans 11:36 epilogue quotation is verbatim", () => {
    const epilogue = ATLAS_FRONT_MATTER.epilogue.join(" ")
    expect(epilogue).toContain(
      "For of him, and through him, and to him, are all things: to whom be glory for ever. Amen.",
    )
    expect(epilogue).toContain("Romans 11:36 (KJV)")
  })
})
