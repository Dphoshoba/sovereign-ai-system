/**
 * EV-ATLAS-06R §4 — build the authorial theological review pack.
 *
 * Generates docs/biblical-atlas/review-pack/TR-NN-*.md: one file per
 * mandatory review area containing the ACTUAL implemented teaching text
 * (verbatim from the content modules), foundational Scripture, manuscript
 * excerpts (run extract_manuscript_excerpts.py first), classification,
 * editorial flags, related artwork, and an EMPTY decision block. No blanket
 * approvals; nothing is recorded as approved until David George explicitly
 * supplies decisions.
 *
 * Usage: npx tsx scripts/atlas/build_review_pack.mts
 */
import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"

// tsx's ESM linker intermittently fails named-export detection on some .ts
// content modules (CJS require works — verified). require() all data modules.
const require = createRequire(import.meta.url)
const { ATLAS_GALLERY_PLATES } = require("../../content/biblical-atlas/gallery") as typeof import("../../content/biblical-atlas/gallery")
const luke = require("../../content/biblical-atlas/genealogies/luke-3").default as typeof import("../../content/biblical-atlas/genealogies/luke-3").default
const matthew = require("../../content/biblical-atlas/genealogies/matthew-1").default as typeof import("../../content/biblical-atlas/genealogies/matthew-1").default
const milestones = require("../../content/biblical-atlas/genealogies/milestones").default as typeof import("../../content/biblical-atlas/genealogies/milestones").default
const genealogyTeaching = require("../../content/biblical-atlas/genealogies/teaching").default as typeof import("../../content/biblical-atlas/genealogies/teaching").default
const { ATLAS_ARTWORK_CORRECTIONS } = require("../../content/biblical-atlas/corrections") as typeof import("../../content/biblical-atlas/corrections")
const {
  ATLAS_COVENANTS,
  EDEN_CONTEXT,
  EPILOGUE_EXPLORER,
  NEW_COVENANT_CONTEXT,
  NEW_COVENANT_PROVISIONS,
  THEME_EXPLORERS,
} = require("../../lib/biblical-atlas/explorer") as typeof import("../../lib/biblical-atlas/explorer")
const { ATLAS_CHAPTERS } = require("../../lib/biblical-atlas/registry") as typeof import("../../lib/biblical-atlas/registry")

const ROOT = process.cwd()
const OUT_DIR = join(ROOT, "docs/biblical-atlas/review-pack")
const excerpts = JSON.parse(
  readFileSync(join(OUT_DIR, "manuscript-excerpts.json"), "utf8"),
) as {
  source: { file: string; sha256: string }
  areas: Record<string, { keyword: string; excerpt: string }[]>
}

type Unit = {
  kind: string
  heading: string
  body: string
  scriptures?: { reference: string; translation: string }[]
  classification?: string
  origin?: string
}

type Area = {
  id: string
  title: string
  slugs: string[]
  explorerIds: string[]
  /** keyword filter over explorer entries / chapter sections (subset review) */
  filter?: RegExp
  filterNote?: string
  extras?: string[]
  flags: string[]
  proposedCorrection: string
  sourceFiles: string[]
}

const explorerById = (id: string) =>
  id === EPILOGUE_EXPLORER.id ? EPILOGUE_EXPLORER : THEME_EXPLORERS.find((e) => e.id === id)!

const chapterBySlug = (slug: string) => ATLAS_CHAPTERS.find((c) => c.slug === slug)!

const AREAS: Area[] = [
  {
    id: "TR-01", title: "The promised Seed", slugs: ["promised-seed"], explorerIds: [],
    extras: ["milestones"],
    flags: [
      "Plate 02 corrections open: corr-chromosome-claims, corr-luke-traditional-reading (artwork register).",
      "EV-ATLAS-01 biblical-authority notes: virgin birth by the Holy Ghost; no genetic-mechanism claims.",
    ],
    proposedCorrection: "None proposed by the agent — text matches the implemented safeguards; plate corrections are handled in the artwork pack (B3), not by editing teaching text.",
    sourceFiles: ["content/biblical-atlas/chapters/promised-seed.ts", "content/biblical-atlas/genealogies/milestones.ts"],
  },
  {
    id: "TR-02", title: "Matthew and Luke genealogies", slugs: [], explorerIds: [],
    extras: ["genealogies"],
    flags: [
      "Luke maternal-line reading labelled traditional interpretation only (dataset qualifications).",
      "Joram→Ozias selective gap noted (2 Kings 8:25; 11:2; 14:1) — names may be omitted; not consecutive generations.",
      "14 repeated-name collisions between the lists — flagged, never equated.",
      "Three sets of fourteen: David/Jechonias anchor treatment recorded; no person added or removed.",
    ],
    proposedCorrection: "None proposed — datasets verified generator-independently against KJV snapshots (V1); human decision is on the qualifications' wording.",
    sourceFiles: ["content/biblical-atlas/genealogies/matthew-1.ts", "content/biblical-atlas/genealogies/luke-3.ts", "content/biblical-atlas/genealogies/milestones.ts", "content/biblical-atlas/genealogies/teaching.ts"],
  },
  {
    id: "TR-03", title: "The incarnation and prepared body", slugs: ["jesus-christ-the-centre"], explorerIds: [],
    filter: /(incarnat|prepared body|virgin|Holy Ghost|Son of God|God manifest)/i,
    filterNote: "Keyword-filtered subset of chapter 10 plus any matching sections elsewhere; review the full chapter for context.",
    flags: ["EV-ATLAS-01 §6.2: no unsupported chromosome/genetic claims anywhere (machine-audited)."],
    proposedCorrection: "None proposed by the agent.",
    sourceFiles: ["content/biblical-atlas/chapters/jesus-christ-the-centre.ts"],
  },
  {
    id: "TR-04", title: "The five principal covenants", slugs: ["covenants-of-god"], explorerIds: [],
    extras: ["covenants"],
    flags: [
      "Manuscript title variance: resources use 'The Kingdom' for chapter 08 (B6 decision pending).",
      "Elided continuation reference 'Hebrews 8:6–13; 9:15' preserved as written (B6 normalisation pending).",
      "Moses mediator ≠ Aaron high priest — never merged (covenant data + corr-moses-aaron-offices).",
      "Signs only where Scripture explicitly establishes one; Eden covenant presented as context, not a sixth covenant.",
    ],
    proposedCorrection: "Editorial (B6, human decision): normalise or keep the elided '9:15' reference. No agent-side change proposed.",
    sourceFiles: ["content/biblical-atlas/chapters/covenants-of-god.ts", "lib/biblical-atlas/explorer.ts"],
  },
  {
    id: "TR-05", title: "Former sacrifices and Christ's perfect sacrifice", slugs: ["the-blood"], explorerIds: ["blood"],
    flags: [
      "Plate 10 correction open: corr-perfect-sacrifice-distinction (no visual equation of repeated and perfect sacrifice).",
      "kaphar's wider semantic range noted; 'could not take away sins' (Hebrews 9–10) kept explicit.",
    ],
    proposedCorrection: "None proposed by the agent.",
    sourceFiles: ["content/biblical-atlas/chapters/the-blood.ts", "content/biblical-atlas/explorers/blood.ts"],
  },
  {
    id: "TR-06", title: "Christ's everlasting priesthood", slugs: ["priesthood"], explorerIds: ["priesthood"],
    filter: /(priest|Melchizedek|intercession|Aaron|Levi)/i,
    filterNote: "Priesthood-core subset (promise/oath and anchor entries are reviewed under TR-07/TR-08).",
    flags: ["'Judahic' is never used as a formally named order; finished sacrifice vs continuing intercession kept distinct."],
    proposedCorrection: "None proposed by the agent.",
    sourceFiles: ["content/biblical-atlas/chapters/priesthood.ts", "content/biblical-atlas/explorers/priesthood.ts"],
  },
  {
    id: "TR-07", title: "The promise and oath", slugs: [], explorerIds: ["priesthood"],
    filter: /(promise|oath|Hebrews 6|anchor of the soul)/i,
    filterNote: "Priesthood-explorer entries concerning the Hebrews 6 promise/oath.",
    flags: ["Hebrews 6 promise/oath ≠ Hebrews 7 priestly-appointment oath — dedicated entry keeps them distinct."],
    proposedCorrection: "None proposed by the agent.",
    sourceFiles: ["content/biblical-atlas/explorers/priesthood.ts"],
  },
  {
    id: "TR-08", title: "The anchor within the heavenly veil", slugs: [], explorerIds: ["priesthood"],
    filter: /(anchor|veil|within)/i,
    filterNote: "Anchor/veil entries of the priesthood explorer.",
    flags: ["corr-anchor-within-veil open — plate 05 must show the anchor ENTIRELY within the veil; a caption does not correct an image (V4 rule)."],
    proposedCorrection: "Artwork correction required (B3); teaching text itself matches Hebrews 6:19-20.",
    sourceFiles: ["content/biblical-atlas/explorers/priesthood.ts"],
  },
  {
    id: "TR-09", title: "The dwelling of God", slugs: ["dwelling-of-god"], explorerIds: ["dwelling"],
    flags: [
      "corr-temple-fixed-sanctuary open — Temple never a permanent/eternal dwelling (1 Kings 8:27).",
      "Omnipresence vs manifested presence vs fixed sanctuary distinctions kept; individual temple ≠ corporate habitation.",
    ],
    proposedCorrection: "Artwork correction required (B3); no teaching-text change proposed.",
    sourceFiles: ["content/biblical-atlas/chapters/dwelling-of-god.ts", "content/biblical-atlas/explorers/dwelling.ts"],
  },
  {
    id: "TR-10", title: "The Ark of Salvation", slugs: ["salvation"], explorerIds: ["salvation"],
    filter: /(ark|salvation|Noah|baptism|anchor)/i,
    filterNote: "Salvation-explorer core; the ark typology and its limits.",
    flags: ["'Ark of Salvation' is an illustrative analogy, never an explicit biblical title; no immunity-from-suffering claim."],
    proposedCorrection: "None proposed by the agent.",
    sourceFiles: ["content/biblical-atlas/chapters/salvation.ts", "content/biblical-atlas/explorers/salvation.ts"],
  },
  {
    id: "TR-11", title: "God's unchanging sovereignty", slugs: ["kingdom-of-god"], explorerIds: ["kingdom"],
    filter: /(sovereign|satan|devil|authority|dominion|throne|Luke 4|Job 1)/i,
    filterNote: "Sovereignty-related subset of the kingdom chapter/explorer (present/future realities are TR-12).",
    flags: [
      "corr-sovereignty-never-lost open — plate must not imply sovereignty lost/transferred to Satan.",
      "No explicit legal transfer to Satan in Genesis; Luke 4:5-6 / Job 1:12 handled as permission narratives.",
    ],
    proposedCorrection: "Artwork correction required (B3); no teaching-text change proposed.",
    sourceFiles: ["content/biblical-atlas/chapters/kingdom-of-god.ts", "content/biblical-atlas/explorers/kingdom.ts"],
  },
  {
    id: "TR-12", title: "Present and future Kingdom realities", slugs: [], explorerIds: ["kingdom", "rod-of-his-strength"],
    filter: /(already|not yet|future|consummat|subjection|millennium|Revelation 20|second coming|return|kingdom living|citizenship)/i,
    filterNote: "Already/not-yet and consummation material from the kingdom explorer + epilogue.",
    flags: ["Revelation 20 positions presented as differing interpretations — none universally established (machine-pinned)."],
    proposedCorrection: "None proposed by the agent.",
    sourceFiles: ["content/biblical-atlas/explorers/kingdom.ts", "content/biblical-atlas/explorers/rod-of-his-strength.ts"],
  },
  {
    id: "TR-13", title: "Paradise restored", slugs: ["paradise-restored"], explorerIds: ["paradise"],
    flags: [
      "corr-sun-moon-no-need open — Revelation 21:23: no NEED of sun/moon, not annihilation.",
      "Eden↔New Jerusalem parallels carry an explicit/illustrative Kind column.",
    ],
    proposedCorrection: "Artwork correction required (B3); no teaching-text change proposed.",
    sourceFiles: ["content/biblical-atlas/chapters/paradise-restored.ts", "content/biblical-atlas/explorers/paradise.ts"],
  },
  {
    id: "TR-14", title: "The Rod of His Strength (epilogue)", slugs: [], explorerIds: ["rod-of-his-strength"],
    flags: [
      "All EV-ATLAS-04A safeguards machine-pinned: rod↔Spirit = theological synthesis (never an explicit Psalm 110 definition); Spirit as divine Person; present reign ≠ future consummation; no coercive conquest; no suffering-ceased claim.",
      "Epilogue deliverables missing (B11): manuscript, Rod & Dove artwork, poster, PPTX, documentary — registered honestly, never fabricated.",
      "Passage chain for review: Psalm 110 → Acts 2:33 → Hebrews 12:22-24 → 1 Corinthians 15:24-28.",
    ],
    proposedCorrection: "None proposed by the agent — decision needed on the synthesis chain itself (B1).",
    sourceFiles: ["content/biblical-atlas/explorers/rod-of-his-strength.ts"],
  },
]

const fileSha = (rel: string) => createHash("sha256").update(readFileSync(join(ROOT, rel))).digest("hex")

const refList = (refs: { reference: string; translation: string }[] | undefined) =>
  refs?.length ? refs.map((r) => `${r.reference} (${r.translation})`).join("; ") : "—"

function unitsFor(area: Area): Unit[] {
  const units: Unit[] = []
  const matches = (text: string) => !area.filter || area.filter.test(text)
  for (const slug of area.slugs) {
    const chapter = chapterBySlug(slug)
    for (const section of chapter.teachingSections) {
      if (!matches(`${section.heading} ${section.body}`)) continue
      units.push({
        kind: `chapter ${chapter.sequence} · teaching section`,
        heading: section.heading,
        body: section.body,
        scriptures: section.furtherReading ?? [],
      })
    }
    if (!area.filter) {
      for (const table of chapter.comparisonTables) {
        units.push({
          kind: `chapter ${chapter.sequence} · comparison table`,
          heading: table.title,
          body: table.rows.map((row) => row.join(" | ")).join("\n"),
          classification: table.classification,
        })
      }
    } else {
      // Filtered areas: include comparison tables whose content matches the filter
      // (TR-11/TR-12 coverage gap: the kingdom already/not-yet table was invisible).
      for (const table of chapter.comparisonTables) {
        if (!matches(`${table.title} ${table.rows.map((row) => row.join(" ")).join(" ")}`)) continue
        units.push({
          kind: `chapter ${chapter.sequence} · comparison table`,
          heading: table.title,
          body: table.rows.map((row) => row.join(" | ")).join("\n"),
          classification: table.classification,
        })
      }
    }
  }
  for (const id of area.explorerIds) {
    const explorer = explorerById(id)
    for (const entry of explorer.entries) {
      if (!matches(`${entry.heading} ${entry.body}`)) continue
      units.push({
        kind: `explorer ${explorer.id} · entry ${entry.id}`,
        heading: entry.heading,
        body: entry.body,
        scriptures: entry.scriptures,
        classification: entry.classification,
        origin: entry.origin,
      })
    }
    // Filter-aware: filtered areas still get comparison tables matching their scope.
    for (const table of explorer.comparisonTables) {
      if (!matches(`${table.title} ${table.rows.map((row) => row.join(" ")).join(" ")}`)) continue
      units.push({
        kind: `explorer ${explorer.id} · comparison table`,
        heading: table.title,
        body: table.rows.map((row) => row.join(" | ")).join("\n"),
        classification: table.classification,
      })
    }
    if (!area.filter) {
      for (const set of explorer.provisionSets) {
        units.push({
          kind: `explorer ${explorer.id} · provision set`,
          heading: (set as { title?: string }).title ?? set.id,
          body: JSON.stringify(set, null, 1),
        })
      }
    }
  }
  if (area.extras?.includes("covenants")) {
    units.push({ kind: "covenant data · Eden context", heading: EDEN_CONTEXT.heading, body: JSON.stringify(EDEN_CONTEXT, null, 1) })
    for (const covenant of ATLAS_COVENANTS) {
      units.push({
        kind: "covenant data", heading: covenant.name,
        body: [covenant.biblicalContext, `Parties: ${covenant.parties}`, `Promises: ${covenant.promises.map((p) => p.replace(/\.$/, "")).join("; ")}`,
          `Obligations: ${covenant.obligations}`, `Mediator: ${covenant.mediator}`, `Sign: ${covenant.sign}`,
          `Sacrificial provision: ${covenant.sacrificialProvision}`, `Relation to preceding: ${covenant.relationToPreceding}`,
          `Relation to Christ: ${covenant.relationToChrist}`].join("\n"),
        scriptures: covenant.scriptures,
      })
    }
    units.push({ kind: "covenant data · New Covenant context", heading: NEW_COVENANT_CONTEXT.heading, body: JSON.stringify(NEW_COVENANT_CONTEXT, null, 1) })
    units.push({ kind: "covenant data · New Covenant provisions", heading: NEW_COVENANT_PROVISIONS.id, body: JSON.stringify(NEW_COVENANT_PROVISIONS, null, 1) })
  }
  if (area.extras?.includes("genealogies")) {
    for (const list of [matthew, luke]) {
      units.push({
        kind: "genealogy dataset", heading: list.title,
        body: `Qualifications:\n- ${list.qualifications.join("\n- ")}\n\nPersons (${list.persons.length}): ${list.persons.map((p) => p.name).join(" → ")}`,
        scriptures: [{ reference: list.source.reference ?? list.id, translation: "KJV" }] as never,
      })
    }
    // Comparative teaching entries (EV-ATLAS-06R TR02-C01/C04, refined TR02-F01).
    for (const entry of genealogyTeaching) {
      units.push({
        kind: "comparative teaching (authorial review)", heading: entry.heading,
        body: entry.body, scriptures: entry.scriptures,
      })
    }
  }
  if (area.extras?.includes("milestones")) {
    units.push({
      kind: "milestone dataset", heading: milestones.title,
      body: milestones.persons
        .map((p) => `${p.position}. ${p.name} — ${p.significance ?? ""} [${refList((p as { scriptures?: { reference: string; translation: string }[] }).scriptures)}]`)
        .join("\n"),
    })
  }
  return units
}

function artworkFor(area: Area): string {
  const areaChapterIds = new Set(area.slugs.map((slug) => chapterBySlug(slug).id))
  // Explorer areas: plates registered to the chapters their entries reference
  // (TR-07/TR-08 defect: pack said "no plate" while flagging plate 05 corrections).
  for (const id of area.explorerIds) {
    for (const cid of explorerById(id).relatedChapterIds) areaChapterIds.add(cid)
  }
  const plates = ATLAS_GALLERY_PLATES.filter((p) => (p.chapterId && areaChapterIds.has(p.chapterId)))
  const lines = plates.map((plate) => {
    const corrections = plate.correctionIds
      .map((id) => ATLAS_ARTWORK_CORRECTIONS.find((c) => c.id === id))
      .filter(Boolean)
    const corr = corrections.length
      ? corrections.map((c) => `${c!.id} — ${c!.issue} (${c!.verificationStatus})`).join("; ")
      : "none registered"
    return `| ${plate.file} (${plate.plateId ?? "front matter"}) | ${plate.title} | ${plate.theologicalClassification} | ${corr} |`
  })
  if (!lines.length) return "_No plate is registered to this area's chapters._"
  return `| Asset | Title | Classification | Corrections |\n|---|---|---|---|\n${lines.join("\n")}`
}

function render(area: Area): string {
  const units = unitsFor(area)
  const contentChecksum = createHash("sha256").update(JSON.stringify(units)).digest("hex").slice(0, 16)
  const msExcerpts = excerpts.areas[area.id] ?? []
  const foundational = [...new Set(units.flatMap((u) => (u.scriptures ?? []).map((r) => `${r.reference} (${r.translation})`)))]
  const parts: string[] = [
    `# ${area.id} — ${area.title}`,
    "",
    `**Review identifier:** ${area.id} · **Decision owner:** David George (designated authorial reviewer — assignment pending explicit confirmation) · **Status:** AWAITING DECISION`,
    `**Content version:** draft/unverified (all records) · **Content checksum (sha256/16 of the serialized teaching units below):** \`${contentChecksum}\``,
    `**Source file checksums:** ${area.sourceFiles.map((f) => `\`${f}\`=\`${fileSha(f).slice(0, 16)}…\``).join(" · ")}`,
    "",
    `## Foundational Scripture (as implemented)`,
    foundational.length ? foundational.map((r) => `- ${r}`).join("\n") : "- (see unit-level references below)",
    "",
    area.filterNote ? `> ${area.filterNote}\n` : "",
    `## Actual implemented teaching text (verbatim from the content modules)`,
    "",
    units.length
      ? units
          .map(
            (u) =>
              `### ${u.heading}\n\n*${u.kind}${u.classification ? ` · classification: **${u.classification}**` : ""}${u.origin ? ` · origin: ${u.origin}` : ""}*\n\n${u.body}\n\n_Scripture:_ ${refList(u.scriptures)}`,
          )
          .join("\n\n---\n\n")
      : "_No units matched — flagged honestly; review the source module directly._",
    "",
    `## Manuscript excerpt (supporting context — master docx \`${excerpts.source.sha256.slice(0, 16)}…\`)`,
    msExcerpts.length
      ? msExcerpts.map((e) => `**"${e.keyword}"**:\n\n> ${e.excerpt.replace(/\n+/g, "\n> ")}`).join("\n\n")
      : "_No manuscript keyword hits — recorded honestly._",
    "",
    `## Existing editorial flags`,
    area.flags.map((f) => `- ${f}`).join("\n"),
    "",
    `## Related artwork`,
    artworkFor(area),
    "",
    `## Proposed correction`,
    area.proposedCorrection,
    "",
    `## Decision (completed ONLY from David George's explicit words — never inferred, never blanket)`,
    "",
    `- [ ] **Approve** as written  - [ ] **Correct** (specify below)  - [ ] **Defer**`,
    `- Reviewer identity: ____________  Date/timestamp: ____________`,
    `- Correction specification / notes: ____________________________________________`,
    "",
  ]
  return parts.filter((p) => p !== "").join("\n")
}

mkdirSync(OUT_DIR, { recursive: true })
const written: string[] = []
for (const area of AREAS) {
  const file = join(OUT_DIR, `${area.id}-${area.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+$/g, "")}.md`)
  writeFileSync(file, render(area))
  written.push(file.replace(`${ROOT}/`, ""))
}
console.log(`review pack: ${written.length} area files written`)
for (const w of written) console.log(" ", w)
