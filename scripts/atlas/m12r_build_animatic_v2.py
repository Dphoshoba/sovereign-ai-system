#!/usr/bin/env python3
"""
M12R C11 — revised PRIVATE conceptual animatic, 1920x1080, silent.
Rules honoured: every plate ESTABLISHED IN FULL first (contain, nothing cropped),
then controlled detail movements into mapped regions; captions in a dedicated
unobstructed bottom safe-band; KJV / PARAPHRASE / TEACHING / NARRATION(ACCEPTED)
labels; only approved assets; R8 master untouched; no audio, no commissions.
The four retained-draft connectives are NOT used in this cut.
"""
import json, os, subprocess, sys
from pathlib import Path

ROOT = Path("/mnt/c/Users/David/echoes-visions-nextjs-cta-ev-atlas-01")
ART = ROOT / "content/biblical-atlas/artwork"
OUT = ROOT / "docs/biblical-atlas/m12r"
WORK = Path("/tmp/m12r_anim2")
WORK.mkdir(exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
NAVY, GOLD, CREAM = "0x0b1930", "0xd4af37", "0xfff8e7"
STATUS = "PRIVATE CONCEPTUAL ANIMATIC - PRODUCTION HOLD - NOT FOR PUBLICATION - Scripture KJV"

# region fractions (x1,y1,x2,y2) verified by vision against the approved plates
PAN = "epilogue-panorama-rod-dove_v1.png"
REGIONS = {
    "pan-zion-christ": (0.20, 0.00, 0.85, 0.35),
    "pan-rod-dove": (0.45, 0.02, 0.85, 0.50),
    "pan-humanity": (0.00, 0.35, 0.40, 0.95),
    "pan-ark": (0.20, 0.35, 0.70, 0.80),
    "pan-chains": (0.03, 0.05, 0.60, 0.60),
    "pan-anchor-veil": (0.00, 0.00, 0.30, 0.40),
    "tl-band": (0.02, 0.12, 0.98, 0.85),
    "seed-left": (0.00, 0.05, 0.25, 0.98),
    "seed-right": (0.75, 0.05, 1.00, 0.98),
    "blood-ram": (0.28, 0.25, 0.72, 0.80),
    "priest-veil": (0.28, 0.02, 0.72, 0.62),
    "centre-head": (0.12, 0.00, 0.88, 0.22),
    "centre-panels": (0.02, 0.18, 0.98, 0.78),
    "rapture-stages": (0.30, 0.10, 0.98, 0.60),
}

SHOTS = [
    # (kind, image-or-BLACK, region-or-None, seconds, [caption lines])
    ("card", "BLACK", None, 6, ["FROM CREATION TO ETERNITY",
        "The Unfolding of God's Redemptive Purpose - revised private conceptual animatic",
        "Storyboard and conceptual visualisation only - NOT a finished or publication-ready film"]),
    ("est", "image2.png", None, 5, ["TEACHING - The Master Timeline: selected milestones,",
        "not an exhaustive dated chronology (Ephesians 1:4-10; John 1:1-3)"]),
    ("det", "image2.png", "tl-band", 5, ["TEACHING - Seven threads woven through one history;",
        "the no-dates rule applies to every undated event"]),
    ("est", "image1_v2.png", None, 5, ["TEACHING - The catching away of the Church (stage 15) precedes",
        "the Second Coming (stage 16): this teaching's prophetic framework; disputed questions acknowledged"]),
    ("det", "image1_v2.png", "rapture-stages", 5, ["KJV - '...and so shall we ever be with the Lord.'",
        "(1 Thessalonians 4:17)"]),
    ("est", "image12_v2.png", None, 5, ["TEACHING - The Promised Seed: both genealogy panels preserved in full",
        "(Matthew 1:1-17 royal and covenant line; Luke 3:23-38 Christ and humanity)"]),
    ("det", "image12_v2.png", "seed-left", 5, ["KJV - 'The book of the generation of Jesus Christ,",
        "the son of David, the son of Abraham.' (Matthew 1:1)"]),
    ("det", "image12_v2.png", "seed-right", 5, ["TEACHING - '...as was supposed' (Luke 3:23): the qualification",
        "is retained with the lineage, exactly as the approved plate presents it"]),
    ("est", "image13_v2.png", None, 5, ["TEACHING - The Covenants of God: each sign marked exactly",
        "as Scripture marks it - no more, no less"]),
    ("det", "image13_v2.png", None, 5, ["KJV - 'I do set my bow in the cloud, and it shall be",
        "for a token of a covenant between me and the earth.' (Genesis 9:13)"]),
    ("est", "image14.jpg", None, 5, ["TEACHING - The Blood: from Abel's altar to Golgotha, the unfolding",
        "revelation points beyond the temporary covering to the perfect sacrifice"]),
    ("det", "image14.jpg", "blood-ram", 5, ["KJV - '...behold behind him A RAM caught in a thicket",
        "by his horns.' (Genesis 22:13) - a ram, not a lamb"]),
    ("det", "image14.jpg", None, 4, ["KJV - '...Christ was once offered to bear the sins of many...'",
        "covering versus taking away: Hebrews 9:26, 28"]),
    ("est", "image15_v2.png", None, 5, ["TEACHING - The Priesthood: the priests stood; Christ sat down",
        "and ever lives to make intercession"]),
    ("det", "image15_v2.png", "priest-veil", 5, ["KJV - '...an anchor of the soul, both sure and stedfast,",
        "and which entereth into that within the veil.' (Hebrews 6:19) - the anchor is WITHIN the veil"]),
    ("est", "image16_v3.png", None, 5, ["TEACHING - The Dwelling of God: from Eden to the tabernacle,",
        "the temple, Christ, the Church, the New Jerusalem"]),
    ("det", "image16_v3.png", None, 4, ["KJV - '...the heaven and heaven of heavens cannot contain thee.'",
        "(1 Kings 8:27) - believers are not divine by nature"]),
    ("est", "image17_v2.png", None, 5, ["TEACHING - Salvation: from the Ark of Noah to the Ark of Salvation -",
        "an illustrative analogy, not a formal biblical title for Christ (1 Peter 3:20-21)"]),
    ("est", "image18_v2.png", None, 5, ["TEACHING - The Kingdom of God: God's sovereignty was never lost;",
        "millennium interpretations remain in disagreement - none presented as established"]),
    ("est", "image19.jpg", None, 5, ["KJV - '...the glory of God did lighten it, and the Lamb",
        "is the light thereof.' (Revelation 21:23)"]),
    ("est", "image20.jpg", None, 5, ["TEACHING - Jesus Christ, The Centre: the complete heading",
        "and all seven thread panels established in full"]),
    ("det", "image20.jpg", "centre-head", 4, ["KJV - '...Christ... shall appear the second time",
        "without sin unto salvation.' (Hebrews 9:28)"]),
    ("det", "image20.jpg", "centre-panels", 5, ["TEACHING - From creation to eternity, every thread",
        "finds its centre in Jesus Christ"]),
    ("est", PAN, None, 6, ["TEACHING - The Rod of His Strength and the Ark of Salvation:",
        "the concluding synthesis - labelled teaching, scripture unverified; the R8 master is unmodified"]),
    ("det", PAN, "pan-zion-christ", 5, ["KJV - 'The LORD said unto my Lord, Sit thou at my right hand,...'",
        "(Psalm 110:1) - Heavenly Zion and Christ enthroned"]),
    ("det", PAN, "pan-rod-dove", 6, ["TEACHING - The dove is ILLUSTRATIVE of the Holy Spirit - a divine Person,",
        "never an impersonal force (Acts 2:33; John 16:7-15); a labelled synthesis, not an explicit Psalm 110 definition"]),
    ("det", PAN, "pan-humanity", 5, ["KJV - 'Thy people shall be willing in the day of thy power.' (Psalm 110:3)",
        "KJV - '...the weapons of our warfare are not carnal.' (2 Corinthians 10:4)"]),
    ("det", PAN, "pan-ark", 5, ["TEACHING - The Ark of Salvation: the illustration of refuge in Christ",
        "for people from every nation (analogy label retained)"]),
    ("det", PAN, "pan-chains", 5, ["KJV - 'That by two immutable things... we might have a strong",
        "consolation.' (Hebrews 6:18) - THE PROMISE and THE OATH, identities preserved"]),
    ("det", PAN, "pan-anchor-veil", 5, ["KJV - '...which entereth into that within the veil.' (Hebrews 6:19)",
        "THE ANCHOR - entirely within the veil"]),
    ("est", PAN, None, 6, ["NARRATION (ACCEPTED) - 'Ten chapters. Seven great themes. One glorious Redeemer.",
        "And now the culmination - the rod of His strength proceeding from Heavenly Zion",
        "and the illustration of refuge in Christ for people from every nation.'"]),
    ("card", "BLACK", None, 6, ["SOLI DEO GLORIA",
        "Worthy is the Lamb that was slain (Revelation 5:12, KJV)",
        "Draft connectives C1-N7, C7-N5, EPI-N16 and DC-P3 remain UNAPPROVED and are not used in this cut"]),
]

LEIT = {0: "purpose cell (prologue)", 1: "T-threads (timeline)", 3: "T7 Kingdom / T1 Seed",
        5: "T1 The Promised Seed", 8: "T2 The Covenants", 10: "T3 The Blood", 13: "T4 The Priesthood",
        15: "T5 The Dwelling", 17: "T6 Salvation", 18: "T7 Kingdom", 20: "T3/T7 reprise",
        23: "doxology build (all seven)", 31: "doxology cadence"}

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr[-1500:])
        sys.exit(1)

parts, sheet, t = [], [], 0.0
for i, (kind, img, region, secs, lines) in enumerate(SHOTS):
    cap = WORK / f"cap{i}.txt"
    cap.write_text("\n".join(lines))
    vf = []
    if img == "BLACK":
        vf.append(f"color=c={NAVY}:s=1920x1080:d={secs}:r=25")
        src = None
    else:
        src = str(ART / img)
        if kind == "det" and region:
            x1, y1, x2, y2 = REGIONS[region]
            vf.append(f"crop=iw*{x2-x1}:ih*{y2-y1}:iw*{x1}:ih*{y1}")
            vf.append("scale=3840:-2")
            n = secs * 25
            vf.append(f"zoompan=z='1+0.10*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s=1920x920:fps=25")
        else:
            vf.append("scale=1920:920:force_original_aspect_ratio=decrease")
            vf.append(f"pad=1920:920:(ow-iw)/2:(oh-ih)/2:color={NAVY}")
        vf.append("pad=1920:1080:0:0:color=0x081222")  # input at top; caption band = 920-1080
    vf.append(f"drawbox=x=0:y=916:w=1920:h=4:color={GOLD}:t=fill")
    nl = len(lines)
    y0 = 940 if nl <= 2 else 930
    vf.append(f"drawtext=fontfile={FONT}:textfile={cap}:fontsize={26 if nl <= 2 else 23}:fontcolor={CREAM}:"
              f"line_spacing=10:x=(w-tw)/2:y={y0}")
    vf.append(f"drawtext=fontfile={FONT}:text='{STATUS}':fontsize=15:fontcolor=0x9aa5b5:x=(w-tw)/2:y=1052")
    out = WORK / f"p{i:02d}.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    if src:
        cmd += ["-loop", "1", "-i", src]
    else:
        cmd += ["-f", "lavfi", "-i", vf.pop(0)]
    cmd += ["-vf", ",".join(vf), "-t", str(secs), "-c:v", "libx264", "-pix_fmt", "yuv420p", str(out)]
    run(cmd)
    parts.append(out)
    mm, ss = divmod(int(t), 60)
    sheet.append({"shot": i + 1, "in": f"{mm:02d}:{ss:02d}", "dur": secs, "kind": kind,
                  "plate": img, "region": region, "caption": lines, "leitmotif": LEIT.get(i, "")})
    t += secs

lst = WORK / "list.txt"
lst.write_text("".join(f"file '{p}'\n" for p in parts))
final = OUT / "pilot-animatic-v2-private-1080p.mp4"
run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(final)])
json.dump(sheet, open(OUT / "animatic-v2-shots.json", "w"), indent=1)
print("wrote", final, "duration", t, "s;", len(parts), "phases")
