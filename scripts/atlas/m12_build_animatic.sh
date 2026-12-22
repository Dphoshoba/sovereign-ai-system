#!/usr/bin/env bash
# M12-06 silent animatic cut-down — evidence visualisation of the pilot
# storyboard using ONLY existing approved artwork. ~6 s per shot, 960x540,
# Ken Burns push-in, caption cards via drawtext textfiles. NO audio (music
# direction is a commissioning brief only — nothing cleared or embedded).
set -e
ROOT=/mnt/c/Users/David/echoes-visions-nextjs-cta-ev-atlas-01
ART=$ROOT/content/biblical-atlas/artwork
OUT=$ROOT/docs/biblical-atlas/m12
WORK=/tmp/m12_animatic
mkdir -p "$WORK"
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf

shot() { # shot() <num> <image-or-BLACK> <caption-file-text>
  local n=$1 img=$2 cap=$3
  printf '%s' "$cap" > "$WORK/cap$n.txt"
  if [ "$img" = "BLACK" ]; then
    ffmpeg -y -loglevel error -f lavfi -i "color=c=black:s=960x540:d=6:r=25" \
      -vf "drawtext=fontfile=$FONT:textfile=$WORK/cap$n.txt:fontsize=26:fontcolor=0xd4af37:box=0:x=(w-tw)/2:y=(h-th)/2:line_spacing=14" \
      -c:v libx264 -pix_fmt yuv420p "$WORK/s$n.mp4"
  else
    ffmpeg -y -loglevel error -loop 1 -i "$img" \
      -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+0.0010,1.30)':d=150:s=960x540:fps=25,drawtext=fontfile=$FONT:textfile=$WORK/cap$n.txt:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=10:x=(w-tw)/2:y=h-th-28:line_spacing=8" \
      -t 6 -c:v libx264 -pix_fmt yuv420p "$WORK/s$n.mp4"
  fi
  echo "file '$WORK/s$n.mp4'" >> "$WORK/list.txt"
}

: > "$WORK/list.txt"
shot 01 BLACK "FROM CREATION TO ETERNITY
The Unfolding of God's Redemptive Purpose
SHORT CINEMATIC PILOT - SILENT ANIMATIC CUT-DOWN
PROPOSAL - NOT FOR PUBLICATION (HOLD) - Scripture KJV"
shot 02 "$ART/image2.png" "ATLAS PLATE 01 - THE MASTER TIMELINE
Selected milestones, not an exhaustive dated chronology
Ephesians 1:4-10; John 1:1-3 (KJV)"
shot 03 "$ART/image1_v2.png" "REVISED FRONT-MATTER MASTER TIMELINE (v2)
THE RAPTURE (stage 15) BEFORE THE SECOND COMING (stage 16)
NO DATES - Genesis 1:26-28; Romans 5:12; Genesis 3:15 (KJV)"
shot 04 "$ART/image2.png" "THE SEVEN THREADS
Each finds its centre in Jesus Christ - John 1:1-3 (KJV)"
shot 05 "$ART/image12_v2.png" "THE PROMISED SEED
conceived by the Holy Ghost and born of the virgin Mary
Luke 1:34-35; John 1:14 (KJV)"
shot 06 "$ART/image13_v2.png" "THE COVENANTS OF GOD
I do set my bow in the cloud - Genesis 9:12-13 (KJV)
no sign is invented here - Hebrews 6:13-20 (KJV)"
shot 07 "$ART/image14.jpg" "THE BLOOD
behold behind him a ram caught in a thicket by his horns
Genesis 22:13 (KJV) - a RAM, not a lamb"
shot 08 "$ART/image14.jpg" "Christ appeared to put away sin by the sacrifice of Himself
COVERING vs TAKING AWAY - Hebrews 9:26 (KJV)"
shot 09 "$ART/image15_v2.png" "THE PRIESTHOOD
an anchor of the soul... which entereth into that within the veil
Hebrews 6:19 (KJV) - the anchor is WITHIN the veil"
shot 10 "$ART/image16_v3.png" "THE DWELLING OF GOD
the heaven and heaven of heavens cannot contain thee
1 Kings 8:27 (KJV) - believers are not divine by nature"
shot 11 "$ART/image17_v2.png" "SALVATION - from the Ark of Noah to the Ark of Salvation
an illustrative analogy, not a formal biblical title for Christ
1 Peter 3:18-22 (KJV)"
shot 12 "$ART/image1_v2.png" "THE RAPTURE - the catching away of the Church
stage 15, BEFORE THE SECOND COMING (stage 16)
1 Thessalonians 4:16-17 (KJV) - author's prophetic framework"
shot 13 "$ART/image18_v2.png" "THE KINGDOM OF GOD
God's sovereignty was never lost
millennium interpretations in disagreement - none presented as established"
shot 14 "$ART/image19.jpg" "PARADISE RESTORED
the glory of God did lighten it, and the Lamb is the light thereof
Revelation 21:23 (KJV)"
shot 15 "$ART/image20.jpg" "JESUS CHRIST - THE CENTRE
From creation to eternity, Jesus Christ is the centre
Hebrews 9:26,28; 7:25 (KJV)"
shot 16 "$ART/epilogue-panorama-rod-dove_v1.png" "THE ROD OF HIS STRENGTH AND THE ARK OF SALVATION
the grand concluding theological synthesis - Draft, scripture unverified
Psalm 110:1-7 (KJV)"
shot 17 "$ART/epilogue-panorama-rod-dove_v1.png" "Sit thou at my right hand - Psalm 110:1 (KJV)
The LORD shall send the rod of thy strength out of Zion - Psalm 110:2 (KJV)
Psalm 110 does not explicitly define the rod"
shot 18 "$ART/epilogue-panorama-rod-dove_v1.png" "THE DOVE - a divine Person, never an impersonal force
NOT an explicit definition in Psalm 110 - labelled synthesis
Acts 2:33; John 16:7-15 (KJV)"
shot 19 "$ART/epilogue-panorama-rod-dove_v1.png" "We have fled for refuge to lay hold upon the hope set before us
Hebrews 6:18 (KJV) - the storm has not ceased"
shot 20 "$ART/epilogue-panorama-rod-dove_v1.png" "Thy people shall be willing in the day of thy power
Psalm 110:3 (KJV) - the weapons of our warfare are not carnal"
shot 21 "$ART/epilogue-panorama-rod-dove_v1.png" "THE PROMISE - THE OATH - THE ANCHOR
the kingdom is delivered up, not lost
1 Corinthians 15:24-28; Hebrews 9:28 (KJV)"
shot 22 "$ART/epilogue-panorama-rod-dove_v1.png" "Past: redemption accomplished - Present: redemption administered
Future: redemption consummated - Revelation 5:12-13 (KJV)"
shot 23 BLACK "PRODUCTION HOLD - NOT FOR PUBLICATION
Not manuscript text. Draft; unverified.
Soli Deo Gloria"

ffmpeg -y -loglevel error -f concat -safe 0 -i "$WORK/list.txt" -c copy "$OUT/pilot-animatic-cutdown.mp4"
ls -la "$OUT/pilot-animatic-cutdown.mp4"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$OUT/pilot-animatic-cutdown.mp4"
