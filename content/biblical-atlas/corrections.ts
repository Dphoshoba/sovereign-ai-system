/**
 * Consolidated artwork correction register (EV-ATLAS-05 §6).
 *
 * Every known artwork issue from EV-ATLAS-01 §6, the EV-ATLAS-02 import
 * flags and the plate captions, with affected assets, required correction,
 * responsible reviewer and verification status. EV-ATLAS-06 §7 requires each
 * correction assigned to an identified reviewer: David George is the
 * designated authorial reviewer (EV-ATLAS-06 §5); assignment is not approval
 * — nothing here is auto-approved, and closing an entry still requires his
 * explicit recorded decision with timestamp. Mirrored (human-readable) in
 * docs/biblical-atlas/artwork-correction-register.md.
 */
import type { AtlasArtworkCorrection } from "../../lib/biblical-atlas/types"

const DESIGNATED_REVIEWER =
  "David George (authorial reviewer — assignment confirmed by EV-ATLAS-06R-AUTH-001, 2026-12-17; confirmation of assignment is not approval of any item)"

function entry(
  id: string,
  issue: string,
  plateFile: string,
  requiredCorrection: string,
  source: string,
  verificationStatus: AtlasArtworkCorrection["verificationStatus"] = "open",
): AtlasArtworkCorrection {
  // Thumbnails derive from the plate, so they share its correction state.
  const thumb = `thumb_${plateFile.replace(/\.(png|jpg)$/, "")}.jpg`
  return {
    id,
    issue,
    assetFiles: [plateFile, thumb],
    requiredCorrection,
    responsibleReviewer: DESIGNATED_REVIEWER,
    verificationStatus,
    source,
  }
}

/** Corrections closed by the 2026-12-19 corrected-edition intake (FINAL-002 §3):
 * corrected editions v2 intaken, agent-inspected at full resolution against the
 * approved specifications, accepted by David George; originals preserved. */
const INTAKE_VERIFIED = "verified" as const

export const ATLAS_ARTWORK_CORRECTIONS: AtlasArtworkCorrection[] = [
  entry(
    "corr-chromosome-claims",
    "Unsupported chromosome/genetic claims in the plate lettering.",
    "image12.jpg",
    "Remove the genetic statements from the corrected edition — they are unverified and must not be taught as biblical or scientific facts. AUTHORIAL DECISION (David George, EV-ATLAS-06R Batch 1, 2026-12-17): CORRECTED EDITION REQUIRED. Corrected-edition requirements: remove unsupported genetic claims; label the maternal-line interpretation appropriately; include Mary in the selected milestone presentation; verify all embedded Scripture references; maintain high-contrast lettering. Original asset preserved unchanged; corrected edition is a NEW asset with an explicit supersedes relationship.",
    "EV-ATLAS-01 §6.2; EV-ATLAS-02 import flag 2; plate 02 caption; EV-ATLAS-06R §3 decision.",
    INTAKE_VERIFIED,
  ),
  entry(
    "corr-luke-traditional-reading",
    "Luke's genealogy presented via the maternal-line reading without labelling.",
    "image12.jpg",
    "Label the maternal-line (Mary) reading of Luke 3 as traditional interpretation, not explicit Scripture. AUTHORIAL DECISION (David George, EV-ATLAS-06R Batch 1, 2026-12-17): CORRECTED EDITION REQUIRED — see corr-chromosome-claims for the consolidated corrected-edition requirements.",
    "EV-ATLAS-01 §6.3; plate 02 caption; EV-ATLAS-06R §3 decision.",
    INTAKE_VERIFIED,
  ),
  entry(
    "corr-moses-aaron-offices",
    "Moses and Aaron offices must never be merged.",
    "image13.jpg",
    "Lettering/visuals must show Moses as covenant mediator and Aaron as high priest — distinct offices.",
    "EV-ATLAS-01 §6.4; plate 03 caption.",
    INTAKE_VERIFIED,
  ),
  entry(
    "corr-ram-not-lamb",
    "Abraham's sacrificial substitute depicted or lettered as a lamb.",
    "image14.jpg",
    "The substitute was a ram (Genesis 22:13) — correct any lamb depiction or lettering.",
    "EV-ATLAS-01 §6.5; plate 04 caption.",
    INTAKE_VERIFIED, // FINAL-011 §1: accepted on documented full-resolution inspection (ram + Gen 22:13 lettering), David George 2026-12-21
  ),
  entry(
    "corr-anchor-within-veil",
    "Anchor must be entirely within the heavenly veil.",
    "image15.jpg",
    "Hebrews 6:19-20 places the anchor within the veil; the visual must show full containment (symbolic).",
    "EV-ATLAS-01 §6.6; EV-ATLAS-04 §7; plate 05 caption.",
    INTAKE_VERIFIED,
  ),
  entry(
    "corr-temple-fixed-sanctuary",
    "Solomon's Temple must read as a fixed earthly sanctuary.",
    "image16.jpg",
    "Never depict the Temple as a permanent or eternal dwelling of God (1 Kings 8:27).",
    "Plate 06 caption; EV-ATLAS-04 §8.",
    INTAKE_VERIFIED,
  ),
  entry(
    "corr-sovereignty-never-lost",
    "Kingdom plate must not imply God's sovereignty was lost or legally transferred to Satan.",
    "image18.jpg",
    "Replace the panel-2 sentence with the author-mandated wording (FINAL-011 §1): \"Through disobedience, humanity's delegated dominion became affected by sin, death and bondage. God's sovereignty was never lost.\" Composition and all other panels preserved; corrected edition supplied + intaken under governance.",
    "Plate 08 caption; EV-ATLAS-04 §10; FINAL-011 §1.",
    INTAKE_VERIFIED, // FINAL-012 §2–4: corrected edition image18_v2.png intaken (sha256 c6419055ccba913a…, 3,335,440 bytes, 1671×941) with the author-mandated panel-2 wording verified at full resolution; original image18.jpg preserved, David George 2026-12-21
  ),
  entry(
    "corr-sun-moon-no-need",
    "New Jerusalem plate must not teach that sun and moon cease to exist.",
    "image19.jpg",
    "Revelation 21:23 says the city has no NEED of sun or moon — not that they are annihilated.",
    "Plate 09 caption; EV-ATLAS-04 §11.",
    INTAKE_VERIFIED, // FINAL-011 §1: verified at full resolution (Rev 21:23;22:5 "no need" verbatim; SHARED REIGN letters 2 Tim. 2:12), David George 2026-12-21
  ),
  entry(
    "corr-perfect-sacrifice-distinction",
    "Repeated former sacrifices vs Christ's perfect sacrifice must be visually distinguished.",
    "image20.jpg",
    "Former sacrifices could not take away sins; Christ's perfect sacrifice does (Hebrews 9:26) — no visual equation of the two.",
    "Plate 10 caption; EV-ATLAS-04 §6; Hebrews 9-10.",
    INTAKE_VERIFIED, // FINAL-011 §1: verified at full resolution (1 John 1:7 lettered correctly; Heb 10:10–14/11–14 distinction carried), David George 2026-12-21
  ),
  entry(
    "corr-front-lettering-review",
    "Front-matter timeline artwork pending final lettering and theological review.",
    "image1.png",
    "Complete final lettering pass and theological review before any publication use. CLOSED — E.5 front-matter acceptance recorded by David George on the documented full-resolution inspection (FINAL-005 §2, 2026-12-21); proof preserved unaltered.",
    "EV-ATLAS-02 import flag 3; front-matter caption; E.5 acceptance (review-decisions.md FINAL-005).",
    INTAKE_VERIFIED,
  ),
]
