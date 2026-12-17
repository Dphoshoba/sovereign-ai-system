/**
 * EV-ATLAS-06R §5 — build the consolidated artwork inspection pack.
 *
 * Generates docs/biblical-atlas/review-pack/artwork-inspection.md: every
 * plate with the ACTUAL image embedded (relative repo path), identified
 * defect, required correction, associated Scripture, correction-register
 * state (reviewer proposed, pending confirmation) and an empty decision
 * block. Captions never close corrections (V4 rule).
 *
 * Usage: npx tsx scripts/atlas/build_artwork_pack.mts
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"

const require = createRequire(import.meta.url)
const { ATLAS_GALLERY_PLATES } = require("../../content/biblical-atlas/gallery") as typeof import("../../content/biblical-atlas/gallery")
const { ATLAS_ARTWORK_CORRECTIONS } = require("../../content/biblical-atlas/corrections") as typeof import("../../content/biblical-atlas/corrections")
const { ATLAS_ARTWORK_INVENTORY } = require("../../lib/biblical-atlas/registry") as typeof import("../../lib/biblical-atlas/registry")

const ROOT = process.cwd()
const OUT = join(ROOT, "docs/biblical-atlas/review-pack/artwork-inspection.md")
const img = (file: string) => `../../../content/biblical-atlas/artwork/${file}`

const facts = (file: string) => ATLAS_ARTWORK_INVENTORY.find((a) => a.file === file)

const sections = ATLAS_GALLERY_PLATES.map((plate) => {
  const asset = facts(plate.file)
  const corrections = plate.correctionIds
    .map((id: string) => ATLAS_ARTWORK_CORRECTIONS.find((c) => c.id === id))
    .filter((c): c is (typeof ATLAS_ARTWORK_CORRECTIONS)[number] => c !== undefined)
  const corrBlock = corrections.length
    ? corrections
        .map(
          (c) =>
            `| ${c.id} | ${c.issue} | ${c.requiredCorrection} | ${c.verificationStatus} | ${c.responsibleReviewer} |`,
        )
        .join("\n")
    : null
  return [
    `## ${plate.plateId ?? "front matter"} — ${plate.title} (\`${plate.file}\`)`,
    "",
    `![${plate.title}](${img(plate.file)})`,
    "",
    `**Description:** ${plate.description}`,
    `**Format/dimensions:** ${plate.format}, ${plate.widthPx}×${plate.heightPx}px${asset ? ` · ${asset.bytes.toLocaleString("en-US")} bytes · sha256 \`${asset.sha256.slice(0, 16)}…\`` : ""}`,
    `**Theological classification:** ${plate.theologicalClassification} · **Editorial status:** ${plate.editorialStatus} · **Artwork verification:** ${plate.artworkVerification}`,
    `**Associated Scripture:** ${plate.scriptures.map((r) => `${r.reference} (${r.translation})`).join("; ") || "—"}`,
    plate.versionRelations.length ? `**Version relations:** ${plate.versionRelations.join(" · ")}` : "",
    `**Provenance:** ${plate.provenance}`,
    "",
    corrBlock
      ? `### Correction-register entries (open — caption text does NOT close these)\n\n| id | Identified defect | Required correction | Status | Reviewer (PROPOSED, pending confirmation) |\n|---|---|---|---|---|\n${corrBlock}`
      : "### Correction-register entries\n\nNone registered for this plate.",
    "",
    `### Reviewer decision (David George — only from explicit words)`,
    "",
    `- [ ] Accept plate as-is (with qualifications)  - [ ] Require corrected edition (new asset; original preserved)  - [ ] Reject plate`,
    `- Per-correction dispositions: ${corrections.length ? corrections.map((c) => `${c.id}: ☐ accept-caption-qualified ☐ corrected-edition-required ☐ reject`).join(" · ") : "n/a"}`,
    `- Reviewer identity: ____________  Date/timestamp: ____________`,
    "",
  ]
    .filter((line) => line !== "")
    .join("\n")
})

const doc = [
  `# Artwork Inspection Pack — EV-ATLAS-06R §5`,
  "",
  `All eleven imported plates (additional supplied illustrations append below when real files arrive). Reviewer assignment is **PROPOSED** (David George, designated per EV-ATLAS-06 §5) until explicitly confirmed. No correction closes because an explanatory caption exists; corrected editions are NEW assets with explicit version relationships — originals are never overwritten.`,
  "",
  `**Epilogue artwork (Rod & Dove cinematic illustration): NOT SUPPLIED as of 2026-12-17 — registered \`missing\` (B11), never fabricated. Intake procedure: verify bytes → sha256 → provenance → version → associate with epilogue collection → protected delivery → \`pending-review\` (see \`resource-inventory.md\` / import path in \`import_resources.py\`).**`,
  "",
  ...sections,
  "**Soli Deo Gloria — To God Alone Be the Glory.**",
  "",
].join("\n")

mkdirSync(join(ROOT, "docs/biblical-atlas/review-pack"), { recursive: true })
writeFileSync(OUT, doc)
console.log(`artwork pack: ${ATLAS_GALLERY_PLATES.length} plates → ${OUT.replace(`${ROOT}/`, "")}`)
