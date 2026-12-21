import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import AnchorVeilDiagram from "../../components/biblical-atlas/AnchorVeilDiagram"
import RodOfStrengthDiagram from "../../components/biblical-atlas/RodOfStrengthDiagram"
import TeachingEntryCard from "../../components/biblical-atlas/TeachingEntryCard"
import ThemeExplorerView from "../../components/biblical-atlas/ThemeExplorerView"
import {
  ATLAS_COVENANTS,
  ATLAS_TIMELINE,
  EDEN_CONTEXT,
  EPILOGUE_EXPLORER,
  NEW_COVENANT_CONTEXT,
  NEW_COVENANT_PROVISIONS,
  THEME_EXPLORERS,
  covenantComparisonTable,
  getThemeExplorer,
} from "../../lib/biblical-atlas/explorer"
import { ATLAS_CHAPTERS } from "../../lib/biblical-atlas/registry"
import type {
  AtlasCovenant,
  AtlasTeachingEntry,
  AtlasThemeExplorer,
  ScriptureReferenceData,
} from "../../lib/biblical-atlas/types"

const root = process.cwd()

const SCRIPTURE_PATTERN =
  /^(?:(?:[1-3]\s)?[A-Z][a-zA-Z]+(?:\s(?:[A-Z][a-zA-Z]+|of))*\s\d+(?::\d+(?:[–-]\d+)?)?(?:[–-]\d+)?|\d+:\d+(?:[–-]\d+)?)$/

const CLASSIFICATIONS = new Set([
  "explicit-scripture",
  "theological-interpretation",
  "traditional-interpretation",
  "illustrative-typology",
  "practical-application",
])

const chapterIds = new Set(ATLAS_CHAPTERS.map((c) => c.id))
const timelineIds = new Set(ATLAS_TIMELINE.map((e) => e.id))

function allRefs(explorer: AtlasThemeExplorer): ScriptureReferenceData[] {
  return [
    ...explorer.entries.flatMap((e) => e.scriptures),
    ...explorer.provisionSets.flatMap((s) => s.items.map((i) => i.reference)),
  ]
}

function checkEntryShape(entry: AtlasTeachingEntry, owner: string) {
  expect(entry.scriptures.length, `${owner}/${entry.id}`).toBeGreaterThanOrEqual(1)
  for (const reference of entry.scriptures) {
    expect(reference.reference, `${owner}/${entry.id}`).toMatch(SCRIPTURE_PATTERN)
    expect(reference.translation).toBe("KJV")
  }
  expect(CLASSIFICATIONS.has(entry.classification), `${owner}/${entry.id}`).toBe(true)
  expect(["manuscript", "newly-developed"], `${owner}/${entry.id}`).toContain(entry.origin)
  expect(entry.provenance.length, `${owner}/${entry.id}`).toBeGreaterThan(20)
  for (const id of entry.relatedChapterIds) expect(chapterIds.has(id), `${owner}/${entry.id}→${id}`).toBe(true)
  for (const id of entry.relatedTimelineEventIds) expect(timelineIds.has(id), `${owner}/${entry.id}→${id}`).toBe(true)
}

describe("covenant registry integrity", () => {
  it("registers exactly the five scriptural covenants with unique ids", () => {
    expect(ATLAS_COVENANTS).toHaveLength(5)
    expect(ATLAS_COVENANTS.map((c) => c.id)).toEqual(["noahic", "abrahamic", "mosaic", "davidic", "new"])
    expect(new Set(ATLAS_COVENANTS.map((c) => c.id)).size).toBe(5)
  })

  it("gives every covenant complete facets, provenance and draft status", () => {
    for (const covenant of ATLAS_COVENANTS) {
      for (const field of [
        "biblicalContext", "parties", "obligations", "mediator", "sign",
        "sacrificialProvision", "relationToPreceding", "relationToChrist", "provenance",
      ] as const) {
        expect(covenant[field].trim().length, `${covenant.id}.${field}`).toBeGreaterThan(10)
      }
      expect(covenant.promises.length, covenant.id).toBeGreaterThanOrEqual(1)
      expect(covenant.editorialStatus).toBe("draft")
      expect(covenant.scriptureVerification).toBe("unverified")
      for (const reference of covenant.scriptures) {
        expect(reference.reference, covenant.id).toMatch(SCRIPTURE_PATTERN)
        expect(reference.translation).toBe("KJV")
      }
      for (const id of covenant.relatedChapterIds) expect(chapterIds.has(id)).toBe(true)
      for (const id of covenant.relatedTimelineEventIds) expect(timelineIds.has(id)).toBe(true)
    }
  })

  it("records signs only where Scripture explicitly establishes one", () => {
    const byId = Object.fromEntries(ATLAS_COVENANTS.map((c) => [c.id, c])) as Record<string, AtlasCovenant>
    expect(byId.noahic.sign).toMatch(/rainbow/i)
    expect(byId.noahic.sign).toContain("Genesis 9:12-13")
    expect(byId.abrahamic.sign).toMatch(/circumcision/i)
    for (const id of ["mosaic", "davidic", "new"]) {
      expect(byId[id].sign, id).toMatch(/[Nn]one (identified|formally designated)/)
    }
  })

  it("keeps Moses as mediator and Aaron as high priest, and names Christ for the New Covenant", () => {
    const byId = Object.fromEntries(ATLAS_COVENANTS.map((c) => [c.id, c])) as Record<string, AtlasCovenant>
    expect(byId.mosaic.mediator).toMatch(/Moses mediated/)
    expect(byId.mosaic.mediator).toMatch(/Aaron served as high priest/)
    expect(byId.new.mediator).toMatch(/Christ/)
    for (const id of ["noahic", "abrahamic", "davidic"]) {
      expect(byId[id].mediator, id).toMatch(/None recorded|not a covenant mediator/)
    }
  })

  it("treats Eden as context without imposing a covenant classification", () => {
    expect(ATLAS_COVENANTS.some((c) => c.id.includes("eden"))).toBe(false)
    expect(EDEN_CONTEXT.classification).toBe("theological-interpretation")
    expect(EDEN_CONTEXT.body).toMatch(/does not formally designate an Edenic covenant/)
    expect(EDEN_CONTEXT.body).toMatch(/no disputed covenant classification/)
  })

  it("develops the four New Covenant provisions from Hebrews 8:10-12 in order", () => {
    expect(NEW_COVENANT_PROVISIONS.items).toHaveLength(4)
    expect(NEW_COVENANT_PROVISIONS.items.map((i) => i.label.split(" — ")[0])).toEqual([
      "Transformation", "Relationship", "Revelation", "Forgiveness",
    ])
    for (const item of NEW_COVENANT_PROVISIONS.items) {
      expect(item.reference.reference).toMatch(/^Hebrews 8:1[012]$/)
      expect(item.note?.length ?? 0).toBeGreaterThan(20)
      expect(item.note).toMatch(/Jeremiah 31:3/)
    }
  })

  it("explains Jeremiah's context without erasing Israel or misrepresenting Gentile participation", () => {
    const text = NEW_COVENANT_CONTEXT.paragraphs.join(" ")
    expect(text).toMatch(/house of Israel, and with the house of Judah|house of Israel and the house of Judah/)
    expect(text).toMatch(/God hath not cast away his people/)
    expect(text).toMatch(/grafted/)
    expect(text).toMatch(/without erasing Israel/)
    expect(NEW_COVENANT_CONTEXT.classification).toBe("theological-interpretation")
  })

  it("derives a facet-by-facet comparison table from the registry", () => {
    const table = covenantComparisonTable()
    expect(table.headers).toHaveLength(6) // Facet + 5 covenants
    expect(table.rows.length).toBeGreaterThanOrEqual(9)
    for (const row of table.rows) expect(row).toHaveLength(6)
    expect(table.rows.map((r) => r[0])).toContain("Mediator")
    expect(table.rows.map((r) => r[0])).toContain("Sign or memorial")
  })
})

describe("thematic explorer registry integrity", () => {
  it("registers the six thematic explorers and keeps the epilogue separate", () => {
    expect(THEME_EXPLORERS.map((e) => e.id)).toEqual([
      "blood", "priesthood", "dwelling", "salvation", "kingdom", "paradise",
    ])
    expect(EPILOGUE_EXPLORER.id).toBe("rod-of-his-strength")
    expect(THEME_EXPLORERS.some((e) => e.id === "rod-of-his-strength")).toBe(false)
  })

  it("resolves routes and rejects invalid slugs", () => {
    for (const slug of ["blood", "priesthood", "dwelling", "salvation", "kingdom", "paradise", "rod-of-his-strength"]) {
      expect(getThemeExplorer(slug)?.id, slug).toBe(slug)
    }
    expect(getThemeExplorer("")).toBeUndefined()
    expect(getThemeExplorer("nope")).toBeUndefined()
    expect(getThemeExplorer("../admin")).toBeUndefined()
    expect(getThemeExplorer("master-timeline")).toBeUndefined() // chapters are not explorers
  })

  it("keeps every explorer draft, unverified, Christ-centred and well-formed", () => {
    for (const explorer of [...THEME_EXPLORERS, EPILOGUE_EXPLORER]) {
      expect(explorer.editorialStatus, explorer.id).toBe("draft")
      expect(explorer.scriptureVerification, explorer.id).toBe("unverified")
      expect(explorer.christFocus.length, explorer.id).toBeGreaterThan(40)
      expect(explorer.progressions.length, explorer.id).toBeGreaterThanOrEqual(1)
      expect(explorer.entries.length, explorer.id).toBeGreaterThanOrEqual(4)
      expect(explorer.qualifications.length, explorer.id).toBeGreaterThanOrEqual(2)
      expect(explorer.provenance, explorer.id).toContain("aa2a5eda30489a46")
      for (const reference of allRefs(explorer)) {
        expect(reference.reference, explorer.id).toMatch(SCRIPTURE_PATTERN)
        expect(reference.translation).toBe("KJV")
      }
      for (const entry of explorer.entries) checkEntryShape(entry, explorer.id)
      for (const id of explorer.relatedChapterIds) expect(chapterIds.has(id)).toBe(true)
      for (const id of explorer.relatedTimelineEventIds) expect(timelineIds.has(id)).toBe(true)
      for (const table of explorer.comparisonTables) {
        for (const row of table.rows) expect(row, `${explorer.id}/${table.title}`).toHaveLength(table.headers.length)
      }
    }
  })
})

describe("blood explorer safeguards (EV-ATLAS-04 §6)", () => {
  const blood = getThemeExplorer("blood")!
  const entry = (id: string) => blood.entries.find((e) => e.id === id)!

  it("develops the eight-step progression with the ram, not a lamb", () => {
    expect(blood.progressions[0].steps).toHaveLength(8)
    expect(blood.progressions[0].steps.join(" ")).toMatch(/ram/)
    expect(entry("blood-abrahams-ram").body).toMatch(/a ram — not a lamb/)
    expect(entry("blood-abrahams-ram").scriptures.map((s) => s.reference)).toContain("Genesis 22:13")
  })

  it("never asserts an explicit Eden sacrifice", () => {
    const eden = entry("blood-eden-covering")
    expect(eden.classification).toBe("theological-interpretation")
    expect(eden.body).toMatch(/does not explicitly record an animal sacrifice/)
    expect(eden.body).toMatch(/illustrative interpretation/)
  })

  it("distinguishes Abel's offering from Abel's shed blood", () => {
    const abel = entry("blood-abel-offering-vs-blood")
    expect(abel.body).toMatch(/distinct/)
    expect(abel.scriptures.map((s) => s.reference)).toEqual(
      expect.arrayContaining(["Genesis 4:10", "Hebrews 11:4", "Hebrews 12:24"]),
    )
  })

  it("carries the central distinction and the seven provisions with exact references", () => {
    const central = entry("blood-perfect-sacrifice")
    expect(central.body).toMatch(/once for all/)
    expect(central.body).toMatch(/could not take away sins/)
    expect(central.scriptures.map((s) => s.reference)).toEqual(
      expect.arrayContaining(["Hebrews 9:11-15", "Hebrews 9:26", "Hebrews 10:1-18"]),
    )
    const provisions = blood.provisionSets.find((s) => s.id === "seven-provisions-of-christs-blood")!
    expect(provisions.items.map((i) => i.reference.reference)).toEqual([
      "Ephesians 1:7", "Romans 5:9", "1 John 1:7", "Colossians 1:20-22",
      "Hebrews 13:12", "Hebrews 10:19-22", "Hebrews 9:12",
    ])
  })

  it("does not claim every 'atonement' means merely covering", () => {
    expect(entry("blood-atonement-semantics").body).toMatch(/wider semantic range/)
    expect(entry("blood-atonement-semantics").body).toMatch(/Romans 5:11/)
    expect(blood.qualifications.join(" ")).toMatch(/not.*every biblical use of 'atonement' means merely covering|does not claim that every biblical use/)
  })
})

describe("priesthood explorer safeguards (EV-ATLAS-04 §7)", () => {
  const priesthood = getThemeExplorer("priesthood")!

  it("compares all ten required facets", () => {
    const table = priesthood.comparisonTables[0]
    expect(table.rows.map((r) => r[0])).toEqual([
      "Tribal lineage", "Priestly order", "Appointment", "Divine oath", "Duration",
      "Sacrificial ministry", "Sanctuary", "Access to God", "Intercession", "Covenant relationship",
    ])
    expect(table.rows[0][1]).toMatch(/Levi/)
    expect(table.rows[0][2]).toMatch(/Judah \(Hebrews 7:14\)/)
    expect(table.rows[1][2]).toMatch(/Melchizedek/)
  })

  it("never presents 'Judahic' as a formal priestly order", () => {
    const entry = priesthood.entries.find((e) => e.id === "priesthood-judah-order")!
    expect(entry.body).toMatch(/not the formal name of His priestly order/)
    expect(priesthood.qualifications.join(" ")).toMatch(/never presented as a formally named/)
  })

  it("distinguishes the Hebrews 6 promise/oath from the Hebrews 7 priestly oath", () => {
    const entry = priesthood.entries.find((e) => e.id === "priesthood-two-oaths")!
    expect(entry.body).toMatch(/should not be confused/)
    expect(entry.scriptures.map((s) => s.reference)).toEqual(
      expect.arrayContaining(["Hebrews 6:13-20", "Hebrews 7:20-22"]),
    )
  })

  it("keeps finished sacrifice distinct from continuing intercession", () => {
    const entry = priesthood.entries.find((e) => e.id === "priesthood-finished-continuing")!
    expect(entry.body).toMatch(/not repeated/)
    expect(entry.body).toMatch(/ever lives to intercede/)
  })

  it("renders the anchor WITHIN the veil — structural containment", () => {
    const html = renderToStaticMarkup(createElement(AnchorVeilDiagram))
    const insideStart = html.indexOf('data-zone="within-the-veil"')
    const outsideStart = html.indexOf('data-zone="outside-the-veil"')
    const anchor = html.indexOf('data-element="anchor"')
    expect(insideStart).toBeGreaterThan(-1)
    expect(outsideStart).toBeGreaterThan(-1)
    expect(anchor).toBeGreaterThan(insideStart) // anchor lives in the inside zone
    const insideZone = html.slice(insideStart)
    expect(insideZone).toContain('data-element="anchor"')
    const outsideZone = html.slice(outsideStart, insideStart)
    expect(outsideZone).not.toContain('data-element="anchor"')
    expect(html).toContain("Hebrews 6:19-20")
    expect(html).toMatch(/[Ss]ymbolic/)
  })
})

describe("dwelling, salvation, kingdom, paradise safeguards", () => {
  it("dwelling: eight-step progression, all required references, presence distinctions", () => {
    const dwelling = getThemeExplorer("dwelling")!
    expect(dwelling.progressions[0].steps).toEqual([
      "Eden", "Patriarchal encounters", "Tabernacle", "Temple",
      "Christ", "Believer", "Church", "New Jerusalem",
    ])
    const serialized = JSON.stringify(allRefs(dwelling).map((r) => r.reference))
    for (const required of [
      "Genesis 2:8-17", "Genesis 3:1-24", "Genesis 28:10-22", "Exodus 25:8",
      "Exodus 40:34-38", "1 Kings 8:27", "John 1:14", "John 2:19-22",
      "1 Corinthians 6:19-20", "Ephesians 2:19-22", "Revelation 21:3", "Revelation 21:22",
    ]) {
      expect(serialized, required).toContain(required)
    }
    expect(dwelling.qualifications.join(" ")).toMatch(/omnipresence/)
    expect(dwelling.qualifications.join(" ")).toMatch(/fixed earthly sanctuary/)
    expect(dwelling.qualifications.join(" ")).toMatch(/distinct from the collective Church/)
  })

  it("salvation: illustrative typology table, labelled framework, no immunity claim", () => {
    const salvation = getThemeExplorer("salvation")!
    const table = salvation.comparisonTables[0]
    expect(table.classification).toBe("illustrative-typology")
    expect(table.title).toMatch(/not an explicit biblical title/)
    expect(table.rows.map((r) => r[0])).toEqual([
      "Sin and its consequences", "Divine warning", "Grace", "Faith",
      "Refuge", "Preservation", "Redemption", "Eternal inheritance",
    ])
    const framework = salvation.provisionSets.find((s) => s.id === "threefold-salvation-framework")!
    expect(framework.classification).toBe("theological-interpretation")
    expect(framework.title).toMatch(/theological teaching categories/)
    expect(framework.items).toHaveLength(3)
    expect(framework.items.map((i) => i.label)).toEqual([
      expect.stringContaining("penalty"),
      expect.stringContaining("power"),
      expect.stringContaining("presence"),
    ])
    expect(JSON.stringify(allRefs(salvation).map((r) => r.reference))).toContain("Hebrews 6:13-20")
    const qualifications = salvation.qualifications.join(" ")
    expect(qualifications).toMatch(/illustrative analogy, never presented as an explicit biblical title/)
    expect(qualifications).toMatch(/does not imply immunity from all present earthly suffering/)
  })

  it("kingdom: eleven-step progression, sovereignty and transfer safeguards, disputed-interpretation handling", () => {
    const kingdom = getThemeExplorer("kingdom")!
    expect(kingdom.progressions[0].steps).toHaveLength(11)
    const qualifications = kingdom.qualifications.join(" ")
    expect(qualifications).toMatch(/sovereignty was never lost/)
    expect(qualifications).toMatch(/does not explicitly teach a legal transfer/)
    expect(qualifications).toMatch(/Revelation 20/)
    expect(qualifications).toMatch(/none is presented as universally established/)
    const consummation = kingdom.entries.find((e) => e.id === "kingdom-consummation")!
    expect(consummation.classification).toBe("theological-interpretation")
    expect(consummation.body).toMatch(/positions are identified here as interpretations in disagreement/)
  })

  it("paradise: ten comparisons with explicit/illustrative kinds and the sun-moon safeguard", () => {
    const paradise = getThemeExplorer("paradise")!
    const table = paradise.comparisonTables[0]
    expect(table.rows).toHaveLength(10)
    expect(table.headers).toEqual(["Parallel", "Genesis", "Revelation", "Kind"])
    const marriage = table.rows.find((r) => r[0].startsWith("6. Marriage"))!
    expect(marriage[3]).toMatch(/Illustrative/)
    const explicitCount = table.rows.filter((r) => r[3] === "Explicit textual parallel").length
    expect(explicitCount).toBe(9)
    const light = table.rows.find((r) => r[0].startsWith("2. Light"))!
    expect(light[2]).toMatch(/no need of the sun or moon/)
    expect(paradise.qualifications.join(" ")).toMatch(/not asserted that these celestial bodies cease to exist|not.*necessarily cease to exist/)
  })
})

describe("EV-ATLAS-04A epilogue — The Rod of His Strength", () => {
  const rod = EPILOGUE_EXPLORER
  const entry = (id: string) => rod.entries.find((e) => e.id === id)!

  it("is registered separately and leaves the ten-chapter registry untouched", () => {
    expect(ATLAS_CHAPTERS).toHaveLength(10)
    expect(ATLAS_CHAPTERS.some((c) => c.id.includes("rod"))).toBe(false)
    expect(THEME_EXPLORERS).toHaveLength(6)
    expect(getThemeExplorer("rod-of-his-strength")).toBe(rod)
  })

  it("covers all twelve required teaching relationships", () => {
    const required = [
      "rod-enthroned", "rod-heavenly-zion", "rod-the-rod", "rod-rod-spirit-synthesis",
      "rod-priesthood", "rod-spirit-promise", "rod-spirit-application", "rod-liberation",
      "rod-refuge-ark", "rod-willing-people", "rod-nations-and-kings",
      "rod-progressive-subjection", "rod-consummation",
    ]
    for (const id of required) expect(rod.entries.find((e) => e.id === id), id).toBeDefined()
    expect(rod.entries.length).toBeGreaterThanOrEqual(12)
  })

  it("cites every foundational reference of the epilogue specification", () => {
    const refs = allRefs(rod).map((r) => r.reference)
    const covers = (prefix: string) => expect(refs.some((r) => r.startsWith(prefix)), prefix).toBe(true)
    for (const prefix of [
      "Psalm 110", "Psalm 2", "Hebrews 6", "Hebrews 7:25", "Hebrews 9:24",
      "Hebrews 12:22-24", "Acts 2", "John 16:7-15", "Matthew 12:28",
      "Colossians 1:13-14", "Ephesians 1:20-23", "Revelation 1:5", "1 Corinthians 15:24-28",
    ]) {
      covers(prefix)
    }
  })

  it("carries the past/present/future framework", () => {
    const table = rod.comparisonTables[0]
    expect(table.rows.map((r) => r[0])).toEqual([
      "Past — Redemption accomplished",
      "Present — Redemption administered",
      "Future — Redemption consummated",
    ])
    const set = rod.provisionSets.find((s) => s.id === "rod-threefold-framework")!
    expect(set.items).toHaveLength(3)
  })

  it("labels the rod↔Spirit identification as synthesis, never as Psalm 110's definition", () => {
    const synthesis = entry("rod-rod-spirit-synthesis")
    expect(synthesis.classification).toBe("theological-interpretation")
    expect(synthesis.body).toMatch(/NOT an explicit definition in Psalm 110/)
    expect(rod.qualifications.join(" ")).toMatch(/theological synthesis of Acts 2:33/)
  })

  it("presents the Holy Spirit as a divine Person and guards suffering/coercion/reign claims", () => {
    const qualifications = rod.qualifications.join(" ")
    expect(qualifications).toMatch(/divine Person/)
    expect(qualifications).toMatch(/never as an impersonal force|not an impersonal force/)
    expect(entry("rod-spirit-promise").body).toMatch(/lied to and grieved|divine Person/)
    expect(qualifications).toMatch(/earthly suffering has already ceased/) // negated form asserted
    expect(qualifications).toMatch(/not.*conquer nations through coercion|never.*conquer nations through coercion/)
    expect(qualifications).toMatch(/distinguished from its future consummation/)
    expect(qualifications).toMatch(/Ark of Salvation' is an illustrative analogy/)
    expect(qualifications).toMatch(/heavenly Zion.*labelled theological synthesis|labelled theological synthesis/)
  })

  it("renders the interactive diagram with all required zones and the anchor within the veil", () => {
    const html = renderToStaticMarkup(createElement(RodOfStrengthDiagram))
    for (const zone of ["heavenly-zion", "rod-of-strength", "spirit-liberation", "ark-refuge", "nations-kings"]) {
      expect(html, zone).toContain(`data-zone="${zone}"`)
    }
    expect(html).toContain("<details")
    expect(html).toContain("<summary")
    // anchor containment survives composition
    const insideStart = html.indexOf('data-zone="within-the-veil"')
    expect(html.indexOf('data-element="anchor"')).toBeGreaterThan(insideStart)
    // nations subject to Christ's authority
    expect(html).toMatch(/subject to Christ|sovereign authority/)
    // Spirit as Person label present
    expect(html).toMatch(/divine Person/)
  })
})

describe("shared rendering and draft protection (Phase 04)", () => {
  const rod = EPILOGUE_EXPLORER
  const chapters = ATLAS_CHAPTERS.map((c) => ({ id: c.id, slug: c.slug, title: c.title, sequence: c.sequence }))
  const events = ATLAS_TIMELINE.map((e) => ({ id: e.id, title: e.title }))

  it("renders teaching cards with classification and origin badges as text", () => {
    const synthesis = rod.entries.find((e) => e.id === "rod-rod-spirit-synthesis")!
    const html = renderToStaticMarkup(
      createElement(TeachingEntryCard, { entry: synthesis, relatedChapters: chapters, relatedTimelineEvents: events }),
    )
    expect(html).toContain("<details")
    expect(html).toContain("Theological interpretation")
    expect(html).toContain("Newly developed")
    expect(html).toContain("biblegateway.com")
    expect(html).toContain(`/biblical-atlas/timeline#tl-16-pentecost-church`)
  })

  it("renders the full explorer view — focus panel, safeguards, diagram, reflection", () => {
    const html = renderToStaticMarkup(
      createElement(ThemeExplorerView, { explorer: rod, chapters, timelineEvents: events }),
    )
    expect(html).toContain("Christ at the centre")
    expect(html).toContain("Theological safeguards")
    expect(html).toContain('data-zone="heavenly-zion"')
    expect(html).toContain("Group discussion")
    expect(html).toContain("Study and application")
    expect(html).toContain("Draft · scripture unverified")
  })

  it("keeps every phase-04 surface draft, gated and non-public", () => {
    const layout = readFileSync(join(root, "app/biblical-atlas/layout.tsx"), "utf8")
    expect(layout).toContain('redirect("/login")')
    expect(layout).toContain("canPublishAsEditor")
    expect(layout).toContain("index: false")
    for (const page of ["explore/page.tsx", "explore/[theme]/page.tsx", "covenants/page.tsx"]) {
      const source = readFileSync(join(root, "app/biblical-atlas", page), "utf8")
      expect(source, page).toContain("atlas-draft-banner")
      expect(source, page).toContain("not publicly available")
    }
    const route = readFileSync(join(root, "app/biblical-atlas/explore/[theme]/page.tsx"), "utf8")
    expect(route).toContain("notFound()")
  })
})

describe("EV-ATLAS-FINAL-002 §1 authorised refinements (TR-03…TR-14)", () => {
  const explorerJson = (id: string) => JSON.stringify(getThemeExplorer(id))
  const chapterJson = (id: string) => JSON.stringify(ATLAS_CHAPTERS.find((c) => c.id === id))

  it("TR-03 restores incarnation mechanism, Word-made-flesh and prepared-body purpose; genetic prohibition retained", () => {
    const j = chapterJson("ev-atlas-10-jesus-christ-the-centre")
    expect(j).toContain("conceived by the Holy Ghost and born of the virgin Mary")
    expect(j).toContain("the eternal Word was made flesh, and dwelt among us")
    expect(j).toContain("The body was prepared for offering")
    expect(j).toContain("Scripture supplies no chromosome count or genetic mechanism")
  })

  it("TR-04 corrects quotation variants against the selected KJV edition", () => {
    const abrahamic = ATLAS_COVENANTS.find((c) => c.name.includes("Abrahamic"))
    expect(abrahamic?.sign).toContain("my covenant shall be in your flesh")
    const prov = JSON.stringify(NEW_COVENANT_PROVISIONS)
    expect(prov).toContain("…and will be their God, and they shall be my people")
    expect(prov).toContain("five collated KJV witnesses")
  })

  it("TR-05 reclassifies the shadow/substance table as theological interpretation", () => {
    const blood = getThemeExplorer("blood")
    const table = blood?.comparisonTables.find((t) => t.title.startsWith("Shadow and substance"))
    expect(table?.classification).toBe("theological-interpretation")
  })

  it("TR-06 strengthens King-and-Priest presentation; descent vs order distinguished", () => {
    const j = explorerJson("priesthood")
    expect(j).toContain("he shall sit and rule upon his throne; and he shall be a priest upon his throne")
    expect(j).toContain("Zechariah 6:13")
    expect(j).toContain("not the formal name of His priestly order")
    expect(j).toContain("they were not suffered to continue by reason of death")
  })

  it("TR-07 preserves promise/oath vs priestly-oath distinction; Surety identified", () => {
    const j = explorerJson("priesthood")
    expect(j).toContain("By myself have I sworn")
    expect(j).toContain("Genesis 22:16-18")
    expect(j).toContain("Christ is the Surety of the better covenant (Hebrews 7:22)")
  })

  it("final reconciliation: shared Hebrews 7:22 wording is the authorised sentence everywhere", () => {
    // Authorised 2026-12-20: "Christ is the Surety of the better covenant."
    const sentence = "Christ is the Surety of the better covenant"
    expect(explorerJson("priesthood")).toContain(sentence)
    for (const rel of [
      ["content", "biblical-atlas", "chapters", "covenants-of-god.ts"],
      ["content", "biblical-atlas", "explorers", "covenants.ts"],
    ]) {
      expect(readFileSync(join(root, ...rel), "utf8"), rel.join("/")).toContain(sentence)
    }
  })

  it("TR-08 completes the Hebrews 6:19-20 quotation (Forerunner; anchor within the veil)", () => {
    const j = explorerJson("priesthood")
    expect(j).toContain("even Jesus, made an high priest for ever after the order of Melchisedec")
    expect(j).toContain("not in the sea of human distress")
  })

  it("TR-09 clarifies Abraham's and Jacob's Bethel associations", () => {
    const j = explorerJson("dwelling")
    expect(j).toContain("Abraham built an altar between Bethel and Hai")
    expect(j).toContain("Genesis 12:8")
    expect(j).toContain("Jacob encountered God at Bethel")
  })

  it("TR-10 separates conflated Scripture statements in the ark typology", () => {
    const j = explorerJson("salvation")
    expect(j).toContain("Kept by the power of God through faith unto salvation (1 Peter 1:5); eternal life, never perishing (John 10:28)")
    expect(j).toContain("who have fled for refuge to lay hold upon the hope set before us")
    expect(j).toContain("An inheritance incorruptible, and undefiled, and that fadeth not away, reserved in heaven for you")
  })

  it("TR-11 preserves sovereignty-never-lost teaching with interpretive gloss labelled", () => {
    const j = explorerJson("rod-of-his-strength")
    expect(j).toContain("the kingdom is delivered up, not lost (the atlas's interpretive gloss on 1 Corinthians 15:24, 28)")
  })

  it("TR-12 corrects the millennial-enumeration provenance label", () => {
    const j = explorerJson("kingdom")
    expect(j).toContain("editorial expansion (EV-ATLAS-04 §10), not manuscript text")
  })

  it("TR-13 applies marriage and celestial-light safeguards consistently (explorer + chapter mirror)", () => {
    const ex = explorerJson("paradise")
    expect(ex).toContain("an illustrative theological connection, not a claim that Eden's marriage is a formal prophecy")
    expect(ex).toContain("for the glory of God did lighten it, and the Lamb is the light thereof")
    const ch = chapterJson("ev-atlas-09-paradise-restored")
    expect(ch).toContain("an illustrative theological connection, not a claim that Eden's marriage is a formal prophecy")
    expect(ch).toContain("warrant: Revelation 21:22")
  })

  it("TR-14 completes Psalm 110:1-7 exposition (incl. v7) and attributes Titus 2:14 correctly", () => {
    const j = explorerJson("rod-of-his-strength")
    expect(j).toContain("He shall drink of the brook in the way: therefore shall he lift up the head")
    expect(j).toContain("Psalm 110:5-7")
    expect(j).toContain("Christ gave Himself for us, that He might redeem us from all iniquity")
  })
})
