#!/usr/bin/env python3
"""Generate the timestamped narration/score spotting sheet from the build's shot JSON."""
import json
from pathlib import Path

OUT = Path("/mnt/c/Users/David/echoes-visions-nextjs-cta-ev-atlas-01/docs/biblical-atlas/m12r")
shots = json.load(open(OUT / "animatic-v2-shots.json"))
LEIT_KEYS = {
    "image2.png": "purpose cell / timeline ostinato",
    "image1_v2.png": "T7 Kingdom (framework variant)",
    "image12_v2.png": "T1 The Promised Seed",
    "image13_v2.png": "T2 The Covenants of God",
    "image14.jpg": "T3 The Blood",
    "image15_v2.png": "T4 The Priesthood",
    "image16_v3.png": "T5 The Dwelling of God",
    "image17_v2.png": "T6 Salvation",
    "image18_v2.png": "T7 The Kingdom",
    "image19.jpg": "T6/T7 blend (Paradise)",
    "image20.jpg": "T1-T7 convergence",
    "epilogue-panorama-rod-dove_v1.png": "Doxology build — motifs combine (m12r-r7 §3)",
    "BLACK": "silence / purpose cell a cappella",
}
rows = []
for s in shots:
    label = s["caption"][0].split(" - ")[0] if " - " in s["caption"][0] else "TITLE"
    rows.append(
        f"| {s['shot']} | {s['in']} | {s['dur']}s | {'establish full plate' if s['kind'] in ('est',) else 'title/end card' if s['kind'] == 'card' else 'controlled detail move'} | "
        f"`{s['plate']}`{'' if not s['region'] else ' → ' + s['region']} | {label} | {LEIT_KEYS.get(s['plate'], '')} |")
md = f"""# M12R — Revised private animatic: timestamped narration & score spotting sheet

**Film:** `pilot-animatic-v2-private-1080p.mp4` — 1920×1080, silent, {shots[-1]['shot']} shots, ≈{sum(s['dur'] for s in shots)} s.
**Status:** conceptual visualisation only (C11 accepted for storyboard/concept, NOT a finished film). No soundtrack exists — this sheet is a SPOTTING PLAN for the composer/creative director (David George), aligned to the seven leitmotifs and 23-cue sheet of `m12r-r7-score-cue-sheet.md`. Nothing commissioned, licensed or generated.
**Caption discipline:** KJV = verbatim King James quotation with reference · TEACHING = approved teaching/paraphrase/analogy or labelled synthesis · NARRATION (ACCEPTED) = owner-accepted line (C5/C6 register) · every frame carries the HOLD status line. Draft-retained connectives (C1-N7, C7-N5, EPI-N16, DC-P3) are NOT used in this cut.

| # | In | Dur | Camera | Plate / region | Caption class | Leitmotif / cue alignment |
|---|----|-----|--------|----------------|---------------|---------------------------|
{chr(10).join(rows)}

## Caption text (verbatim, per shot)

{chr(10).join(f"**{s['shot']} ({s['in']}, {s['dur']}s)** " + " / ".join(s['caption']) for s in shots)}

## Safeguard checks embedded in captions

- Rapture framework labelled as this teaching's prophetic framework; disputed questions acknowledged (shot 4).
- Covering-versus-taking-away distinction (shot 13); ram-not-lamb (shot 12); anchor WITHIN the veil (shots 15, 30); three chain identities THE PROMISE / THE OATH / THE ANCHOR preserved (shot 29); Ark as illustrative analogy (shots 18, 28).
- Dove caption corrected: illustrative dove vs the Holy Spirit, a divine Person, never an impersonal force (shot 26).
- Non-carnal warfare reference added: 2 Corinthians 10:4 (shot 27).
- No dates anywhere; R8 master unmodified; no new theological detail; no commissioned assets.

Soli Deo Gloria.
"""
(OUT / "m12r-animatic-v2-spotting-sheet.md").write_text(md)
print("spotting sheet:", OUT / "m12r-animatic-v2-spotting-sheet.md", len(md), "chars")
