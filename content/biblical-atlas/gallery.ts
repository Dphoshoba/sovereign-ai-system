/**
 * Canonical illustration gallery registry (EV-ATLAS-05 §4).
 *
 * Metadata for the eleven imported plates. Captions, alt text and artwork
 * lifecycle states stay owned by the chapter/front-matter illustration
 * records (single source of truth — joined by `file` in lib/biblical-atlas/
 * gallery.ts); checksums and byte sizes live in ATLAS_ARTWORK_INVENTORY;
 * dimensions and thumbnails were recorded by scripts/atlas/import_resources.py
 * on 2026-12-17. Originals are never overwritten; version relationships are
 * explicit text. Scripture references are only those cited in the plate
 * captions — never invented.
 */
import type { AtlasGalleryPlate, ScriptureReferenceData } from "../../lib/biblical-atlas/types"

const IMPORT_PROVENANCE =
  "Imported from From_Creation_to_Eternity_Revised_Master.docx (sha256 aa2a5eda30489a46…) in EV-ATLAS-02; dimensions, thumbnail and checksum facts recorded by scripts/atlas/import_resources.py, 2026-12-17."

const REVISED_RELATIONS = [
  "Revised editorial proof imported with EV-ATLAS-02; no earlier version of this plate exists in the repository.",
  "Originals are never overwritten: corrected versions will be added as new assets with an explicit supersedes relationship.",
]

function ref(reference: string): ScriptureReferenceData {
  return { reference, translation: "KJV" }
}

function plate(
  file: string,
  plateId: string | null,
  title: string,
  chapterId: string | null,
  description: string,
  format: "png" | "jpeg",
  widthPx: number,
  heightPx: number,
  versionRelations: string[],
  scriptures: ScriptureReferenceData[],
  theologicalClassification: AtlasGalleryPlate["theologicalClassification"],
  correctionIds: string[],
  explorerId: string | null = null,
  provenance: string = IMPORT_PROVENANCE,
  editorialStatus: AtlasGalleryPlate["editorialStatus"] = "draft",
  artworkVerification: AtlasGalleryPlate["artworkVerification"] = "unverified",
): AtlasGalleryPlate {
  return {
    file,
    plateId,
    title,
    chapterId,
    explorerId,
    description,
    format,
    widthPx,
    heightPx,
    thumbnailFile: `thumb_${file.replace(/\.(png|jpg)$/, "")}.jpg`,
    versionRelations,
    scriptures,
    theologicalClassification,
    correctionIds,
    editorialStatus,
    artworkVerification,
    provenance,
  }
}

export const ATLAS_GALLERY_PLATES: AtlasGalleryPlate[] = [
  plate(
    "image1.png",
    null,
    "Original timeline artwork — front-matter proof",
    null,
    "Front-matter proof of the master timeline artwork, pending final lettering and theological review. Excluded from chapter content.",
    "png",
    1536,
    1024,
    [
      "Related timeline artwork: plate 01 (image2.png) is the chapter-used version; this front-matter proof is preserved unaltered alongside it.",
    ],
    [],
    "illustrative-typology",
    ["corr-front-lettering-review"],
  ),
  plate(
    "image2.png",
    "atlas-plate-01",
    "Atlas plate 01 — The Master Timeline",
    "ev-atlas-01-master-timeline",
    "Original master-timeline artwork: selected milestones from Creation to Eternity, not an exhaustive dated chronology.",
    "png",
    1536,
    1024,
    [
      "Original artwork (not a revised proof). Related front-matter proof: image1.png, preserved unaltered.",
    ],
    [],
    "illustrative-typology",
    [],
  ),
  plate(
    "image12_v2.png",
    "atlas-plate-02",
    "Atlas plate 02 — The Promised Seed (corrected edition v2)",
    "ev-atlas-02-promised-seed",
    "Corrected edition v2: chromosome panel removed entirely; Luke maternal-line reading labelled a traditional interpretation, not explicit Scripture; eleven approved milestones presented as selected, not consecutive generations; high-contrast lettering retained.",
    "png",
    1672,
    941,
    [
      "Corrected edition v2 supersedes image12.jpg (preserved unchanged in the inventory); intake 2026-12-19 from EV_Atlas_Corrected_Artwork_Candidates.zip.",
    ],
    [ref("Luke 3:23")],
    "traditional-interpretation",
    ["corr-chromosome-claims", "corr-luke-traditional-reading"],
    null,
    "Supplied by David George 2026-12-19 (EV_Atlas_Corrected_Artwork_Candidates.zip, sha256 746c739921d29083…); agent full-resolution inspection PASS against the approved E.2 specification (minor deviation recorded: Luke note shortened); authorial acceptance 2026-12-19.",
    "approved",
    "approved",
  ),
  plate(
    "image13_v2.png",
    "atlas-plate-03",
    "Atlas plate 03 — The Covenants of God (corrected edition v2)",
    "ev-atlas-03-covenants-of-god",
    "Corrected edition v2: Eden presented as unnumbered context beside the five principal covenants (Noahic, Abrahamic, Mosaic, Davidic, New); key people and new-covenant provisions panels retained.",
    "png",
    1672,
    941,
    [
      "Corrected edition v2 supersedes image13.jpg (preserved unchanged in the inventory); intake 2026-12-19 from EV_Atlas_Corrected_Artwork_Candidates.zip.",
    ],
    [ref("Genesis 22:16-18"), ref("Hebrews 8:6-13")],
    "theological-interpretation",
    ["corr-moses-aaron-offices"],
    null,
    "Supplied by David George 2026-12-19 (EV_Atlas_Corrected_Artwork_Candidates.zip, sha256 debcc9871fd69fd9…); agent full-resolution inspection PASS; authorial acceptance 2026-12-19.",
    "approved",
    "approved",
  ),
  plate(
    "image14.jpg",
    "atlas-plate-04",
    "Atlas plate 04 — The Blood",
    "ev-atlas-04-the-blood",
    "Revised proof of the blood-and-redemption artwork, including Abraham's substitute — a ram, not a lamb.",
    "jpeg",
    1672,
    941,
    REVISED_RELATIONS,
    [ref("Genesis 22:13")],
    "illustrative-typology",
    ["corr-ram-not-lamb"],
  ),
  plate(
    "image15_v2.png",
    "atlas-plate-05",
    "Atlas plate 05 — The Priesthood (corrected edition v2)",
    "ev-atlas-05-priesthood",
    "Corrected edition v2: anchor depicted within the heavenly veil with banner 'The Anchor Within the Veil' (Hebrews 6:19-20); 'King and Everlasting High Priest' lettering added; finished-sacrifice/continuing-intercession distinction panelled.",
    "png",
    1672,
    941,
    [
      "Corrected edition v2 supersedes image15.jpg (preserved unchanged in the inventory); intake 2026-12-19 from EV_Atlas_Corrected_Artwork_Candidates.zip.",
    ],
    [ref("Hebrews 6:19-20"), ref("Psalm 110:4")],
    "illustrative-typology",
    ["corr-anchor-within-veil"],
    null,
    "Supplied by David George 2026-12-19 (EV_Atlas_Corrected_Artwork_Candidates.zip, sha256 f1f426fc66e742ba…); agent full-resolution inspection PASS (note: chain drawn reaching outward through the veil opening, captioned — recorded for authorial review); authorial acceptance 2026-12-19.",
    "approved",
    "approved",
  ),
  plate(
    "image16_v3.png",
    "atlas-plate-06",
    "Atlas plate 06 — The Dwelling of God (corrected edition v3)",
    "ev-atlas-06-dwelling-of-god",
    "Corrected edition v3: Solomon's Temple panel quotation now verbatim KJV — 'the heaven and heaven of heavens cannot contain thee' (1 Kings 8:27); 'A fixed earthly sanctuary' heading, eight-stage dwelling progression and Revelation 21:22 banner retained.",
    "png",
    1672,
    941,
    [
      "Corrected edition v3 supersedes image16_v2.png (preserved unchanged in the inventory), which superseded image16.jpg (also preserved); intake 2026-12-20, supplied by David George as 06_The_Dwelling_of_God_v3.png.",
    ],
    [],
    "theological-interpretation",
    ["corr-temple-fixed-sanctuary"],
    null,
    "Supplied by David George 2026-12-20 (06_The_Dwelling_of_God_v3.png, sha256 d71df7141bc6df68…); agent full-resolution inspection PASS against the approved E.4 specification (residual deviation recorded: 1 Kings 8:27 opening clause 'But will God indeed dwell on the earth?' remains omitted — partial quotation with attribution, negation retained; referred for authorial judgement); authorial intake authorised 2026-12-20.",
    "approved",
    "approved",
  ),
  plate(
    "image17_v2.png",
    "atlas-plate-07",
    "Atlas plate 07 — Salvation (corrected edition v2)",
    "ev-atlas-07-salvation",
    "Corrected edition v2: explicit label 'Ark of Salvation is an illustrative analogy, not a formal biblical title for Christ'; Noah's-ark vs refuge-in-Christ comparison table; anchor within the veil panel retained.",
    "png",
    1672,
    941,
    [
      "Corrected edition v2 supersedes image17.jpg (preserved unchanged in the inventory); intake 2026-12-19 from EV_Atlas_Corrected_Artwork_Candidates.zip.",
    ],
    [ref("Hebrews 6:18-20")],
    "illustrative-typology",
    [],
    null,
    "Supplied by David George 2026-12-19 (EV_Atlas_Corrected_Artwork_Candidates.zip, sha256 ec281ef7df5e9d06…); agent full-resolution inspection PASS (cosmetic note: single chain meets the anchor's lower shank, not the top ring — artistic, no doctrinal effect); authorial acceptance 2026-12-19.",
    "approved",
    "approved",
  ),
  plate(
    "image18.jpg",
    "atlas-plate-08",
    "Atlas plate 08 — The Kingdom of God",
    "ev-atlas-08-kingdom-of-god",
    "Revised kingdom artwork: God's sovereignty was never lost; Genesis does not explicitly describe a legal transfer of divine authority to Satan — yielded-authority language is interpretive.",
    "jpeg",
    1671,
    941,
    REVISED_RELATIONS,
    [],
    "theological-interpretation",
    ["corr-sovereignty-never-lost"],
  ),
  plate(
    "image19.jpg",
    "atlas-plate-09",
    "Atlas plate 09 — Paradise Lost to Paradise Restored",
    "ev-atlas-09-paradise-restored",
    "Revised paradise artwork with the ten canonical parallels: Revelation 21:23 says the city has no need of sun or moon, not that these necessarily cease to exist.",
    "jpeg",
    1672,
    941,
    REVISED_RELATIONS,
    [ref("Revelation 21:23")],
    "theological-interpretation",
    ["corr-sun-moon-no-need"],
  ),
  plate(
    "image20.jpg",
    "atlas-plate-10",
    "Atlas plate 10 — Jesus Christ, The Centre",
    "ev-atlas-10-jesus-christ-the-centre",
    "Revised centre-of-all-things artwork: seven themes centred on Christ; the perfect sacrifice takes away sins (Hebrews 9:26); David's covenant is part of the covenant progression.",
    "jpeg",
    1672,
    941,
    REVISED_RELATIONS,
    [ref("Hebrews 9:26"), ref("2 Samuel 7:12-16")],
    "illustrative-typology",
    ["corr-perfect-sacrifice-distinction"],
  ),
  plate(
    "epilogue-panorama-rod-dove_v1.png",
    "atlas-plate-11",
    "Atlas plate 11 — The Rod of His Strength and the Ark of Salvation",
    null,
    "Authorially approved master panorama for the concluding epilogue: Christ enthroned in Heavenly Zion with the rod of royal authority and the majestic dove; the promise, oath and anchor chains (Hebrews 6:17-20); the Ark of Salvation receiving liberated humanity; the consequences of sin within the sea; earthly kings submitting to Christ's sovereign authority. The three chains are an illustrative devotional framework, not a lexical definition.",
    "png",
    1670,
    941,
    [
      "Approved master (v1) supplied and accepted by David George on 2026-12-18 (R8 authorial acceptance); no earlier edition exists; original preserved unaltered.",
    ],
    [ref("Psalm 110:1-2"), ref("Hebrews 6:17-20"), ref("Genesis 6:14-22")],
    "illustrative-typology",
    [],
    "rod-of-his-strength",
    "Supplied by David George as the approved master illustration for the epilogue (R8 acceptance, 2026-12-18); sha256 1d58439bd3919e1b… registered in the artwork inventory at intake; integrated unmodified at original resolution.",
    "approved",
    "approved",
  ),
]

/** Thumbnail allowlist for the protected artwork route (generated facts). */
export { THUMBNAIL_FILES as ATLAS_GALLERY_THUMBNAILS } from "./resource-files"
