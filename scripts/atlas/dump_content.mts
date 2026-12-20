/**
 * Dump the full atlas teaching content (chapters, explorers, epilogue, gallery
 * plates) as JSON for the coordinated regeneration (EV-ATLAS-FINAL-002 §4).
 * Usage: npx tsx scripts/atlas/dump_content.mts > /tmp/atlas-content.json
 */
import { writeFileSync } from "node:fs"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const { ATLAS_CHAPTERS } = require("../../lib/biblical-atlas/registry") as typeof import("../../lib/biblical-atlas/registry")
const explorer = require("../../lib/biblical-atlas/explorer") as typeof import("../../lib/biblical-atlas/explorer")
const { buildGalleryPlates } = require("../../lib/biblical-atlas/gallery") as typeof import("../../lib/biblical-atlas/gallery")
const { THEME_EXPLORERS, EPILOGUE_EXPLORER } = explorer

const dump = {
  generatedAt: new Date().toISOString(),
  chapters: ATLAS_CHAPTERS.map((c) => ({
    sequence: c.sequence,
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle,
    foundationalScriptures: c.foundationalScriptures,
    teachingSections: c.teachingSections,
    progressions: c.progressions,
    discussionQuestions: c.discussionQuestions,
    practicalApplications: c.practicalApplications,
    illustration: c.illustrations[0] ?? null,
  })),
  explorers: [...THEME_EXPLORERS, EPILOGUE_EXPLORER].map((e) => ({
    id: e.id,
    title: e.title,
    introduction: (e as { introduction?: string }).introduction ?? null,
    entries: e.entries,
    comparisonTables: e.comparisonTables,
    illustration: e.illustration ?? null,
  })),
  plates: buildGalleryPlates(ATLAS_CHAPTERS, [...THEME_EXPLORERS, EPILOGUE_EXPLORER]).map((p) => ({
    file: p.file,
    plateId: p.plateId,
    title: p.title,
    chapterSlug: p.chapterSlug,
    src: p.src,
    thumbnailSrc: p.thumbnailSrc,
    caption: p.caption,
    artworkState: p.artworkState,
  })),
}

const out = process.argv[2] ?? "/tmp/atlas-content.json"
writeFileSync(out, JSON.stringify(dump))
console.error(`wrote ${out}: ${dump.chapters.length} chapters, ${dump.explorers.length} explorers, ${dump.plates.length} plates`)
