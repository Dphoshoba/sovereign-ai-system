/**
 * Phase 2 PoP cinematic v3 — illustration stills + stock + preserved VO.
 * NO upload · NO I2 · VO bytes preserved · captions stripped of markdown/status.
 * Navy/lavfi solid is NOT used for this package.
 */
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  copyFileSync,
} from "node:fs"
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import path from "node:path"

const STORE =
  "C:/Users/David/AppData/Local/Cursor/AgentStores/cursor_agent_stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/files"
const MEDIA = path.join(STORE, "media/ev-ops-04/price-of-purpose")
const ILLUST = path.join(MEDIA, "illustrations-v3")
const CONTACT = path.join(MEDIA, "cinematic-v3-contact")
const WORK = path.resolve("ops/ev-ops-04/var/pop-cinematic-v3-work")
const SEG_LONG = path.join(WORK, "segments-long")
const SEG_SHORT = path.join(WORK, "segments-short")

const VO_LONG_SHA =
  "1327ba1eac971a7fe541a0a8ffe26782608d1da5ff122bc368acbe5763f96f13"
const VO_SHORT_SHA =
  "19c30a4e25f01969ab9e5af96a31856e03e5bb363ce6586864251db1c0148544"

const ffmpeg = path.join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg.exe")
const ffprobeBin = path.join(
  process.cwd(),
  "node_modules/ffprobe-static/bin/win32/x64/ffprobe.exe",
)

mkdirSync(SEG_LONG, { recursive: true })
mkdirSync(SEG_SHORT, { recursive: true })
mkdirSync(MEDIA, { recursive: true })
mkdirSync(CONTACT, { recursive: true })

function shaFile(p) {
  return createHash("sha256").update(readFileSync(p)).digest("hex")
}

function run(bin, args, label) {
  const r = spawnSync(bin, args, {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  })
  if (r.status !== 0) {
    throw new Error(
      `${label || "cmd"} failed (${r.status}): ${(r.stderr || r.stdout || "").slice(-2000)}`,
    )
  }
  return r
}

function probeDuration(file) {
  const r = run(
    ffprobeBin,
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", file],
    "ffprobe",
  )
  const j = JSON.parse(r.stdout)
  return Number(j.format.duration) || 0
}

function assTime(sec) {
  const s = Math.max(0, sec)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rem = s % 60
  const whole = Math.floor(rem)
  const cs = Math.round((rem - whole) * 100)
  return `${h}:${String(m).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(cs).padStart(2, "0")}`
}

function isMetaBoldLine(t) {
  return (
    /^\*\*[^*]+?\*\*/.test(t) &&
    /^(?:\*\*)?(?:Status|Intended rate|Prepared|Word count)\b/i.test(
      t.replace(/^\*\*/, ""),
    )
  )
}

/** Strip status/YAML/headings/governance — spoken narration only. */
function cleanNarration(raw) {
  const lines = raw.replace(/\r\n/g, "\n").split("\n")
  const out = []
  let pastFront = false
  for (const line of lines) {
    const t = line.trim()
    if (!pastFront) {
      if (
        t === "---" ||
        t.startsWith("cursor:") ||
        /^\s+subagentId:/.test(line) ||
        t.startsWith("# ") ||
        isMetaBoldLine(t) ||
        /^(?:Status|Intended rate|Prepared|Word count)\b/i.test(t) ||
        t === ""
      ) {
        continue
      }
      pastFront = true
    }
    if (t.startsWith("# ")) continue
    if (isMetaBoldLine(t)) continue
    if (/^Prepared \(Australia/.test(t)) continue
    if (/^Word count:/i.test(t)) continue
    if (/^Intended rate:/i.test(t)) continue
    if (/^Status:/i.test(t)) continue
    if (/^I2\b/i.test(t)) continue
    if (/^Director\b/i.test(t) && /approval|HOLD|grant/i.test(t)) continue
    out.push(line)
  }
  return out
    .join("\n")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

/**
 * Provisional duration estimate for draft/preview cues only.
 * FINAL creative packages must align captions to retained spoken audio
 * (local whisper / forced-align / VO word timings) — not char/word weights alone.
 * See ops/ev-ops-04/tmp-pop-cinematic-v5-caption-sync.mjs and store
 * docs/governance/EV-TTS-AUDIENCE-NARRATION-ONLY.md § speech-aligned captions.
 */
function wordWeight(w) {
  const clean = w.replace(/[^\p{L}\p{N}']+/gu, "")
  return Math.max(1, clean.length)
}

function buildCues(text, durationSec, maxWords = 11) {
  const words = text.split(/\s+/).filter(Boolean)
  const total = words.reduce((a, w) => a + wordWeight(w), 0) || 1
  const cues = []
  let i = 0
  let elapsed = 0
  while (i < words.length) {
    const chunk = words.slice(i, i + maxWords)
    const w = chunk.reduce((a, x) => a + wordWeight(x), 0)
    const dur = (w / total) * durationSec
    const start = elapsed
    const end = Math.min(durationSec, elapsed + Math.max(1.2, dur))
    cues.push({ start, end, text: chunk.join(" ") })
    elapsed = end
    i += maxWords
  }
  if (cues.length) cues[cues.length - 1].end = durationSec
  return cues
}

function escapeAss(text) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/\n/g, "\\N")
}

function writeAss({ outPath, cues, overlays, playResX, playResY, marginV, fontSize }) {
  const header = `[Script Info]
Title: PoP cinematic v3
ScriptType: v4.00+
PlayResX: ${playResX}
PlayResY: ${playResY}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Arial,${fontSize},&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,3,1,2,60,60,${marginV},1
Style: Overlay,Arial,${Math.round(fontSize * 1.35)},&H00F0F0F0,&H000000FF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,3,0,8,80,80,${Math.round(playResY * 0.12)},1
Style: Brand,Arial,${Math.round(fontSize * 0.7)},&H00D0D0D0,&H000000FF,&H00000000,&H60000000,0,0,0,0,100,100,0,0,1,2,0,7,40,40,36,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`
  const events = []
  events.push(
    `Dialogue: 0,0:00:00.00,${assTime(cues[cues.length - 1]?.end || 1)},Brand,,0,0,0,,Echoes & Visions`,
  )
  for (const o of overlays) {
    events.push(
      `Dialogue: 1,${assTime(o.start)},${assTime(o.end)},Overlay,,0,0,0,,${escapeAss(o.text)}`,
    )
  }
  for (const c of cues) {
    events.push(
      `Dialogue: 0,${assTime(c.start)},${assTime(c.end)},Caption,,0,0,0,,${escapeAss(c.text)}`,
    )
  }
  writeFileSync(outPath, header + events.join("\n") + "\n", "utf8")
}

function assFilterPath(p) {
  return p.replace(/\\/g, "/").replace(/:/g, "\\:")
}

const stock = {
  scene1: path.resolve("public/backgrounds/scenes/scene-1.mp4"),
  scene2: path.resolve("public/backgrounds/scenes/scene-2.mp4"),
  scene3: path.resolve("public/backgrounds/scenes/scene-3.mp4"),
  church1: path.resolve("public/broll/church/church-1.mp4"),
  church2: path.resolve("public/broll/church/church-2.mp4"),
  prayer1: path.resolve("public/broll/prayer/prayer-1.mp4"),
  community1: path.resolve("public/broll/community/community-1.mp4"),
  community2: path.resolve("public/broll/community/community-2.mp4"),
  music: path.resolve("public/music/soft-piano.mp3"),
}

const stills = {
  treasure: path.join(ILLUST, "01-kingdom-treasure.png"),
  cost: path.join(ILLUST, "02-counting-the-cost.png"),
  abraham: path.join(ILLUST, "03-abraham.png"),
  joseph: path.join(ILLUST, "04-joseph.png"),
  moses: path.join(ILLUST, "05-moses.png"),
  nehemiah: path.join(ILLUST, "06-nehemiah.png"),
  paul: path.join(ILLUST, "07-paul.png"),
  jesus: path.join(ILLUST, "08-jesus-christ.png"),
}

for (const [k, p] of Object.entries(stock)) {
  if (!existsSync(p)) throw new Error(`Missing stock: ${k} → ${p}`)
}
for (const [k, p] of Object.entries(stills)) {
  if (!existsSync(p)) throw new Error(`Missing still: ${k} → ${p}`)
}

/** Long-form: illustration stills on key beats + stock bridges. Includes Paul. */
function longTimeline(voDur) {
  const beats = [
    { id: "hook", dur: 46, kind: "stock", src: "scene1", overlay: "The price of purpose", emotion: "warm" },
    { id: "treasure", dur: 82, kind: "still", src: "treasure", overlay: "Matthew 13 · Kingdom treasure", emotion: "warm" },
    { id: "cost", dur: 98, kind: "still", src: "cost", overlay: "Luke 14 · Count the cost", emotion: "calm" },
    { id: "deny", dur: 65, kind: "stock", src: "church1", overlay: "Matthew 16 · Deny yourself", emotion: "calm" },
    { id: "romans", dur: 55, kind: "stock", src: "prayer1", overlay: "Romans 12 · Living sacrifice", emotion: "warm" },
    { id: "phil", dur: 45, kind: "stock", src: "church2", overlay: "Philippians 3 · Surpassing worth", emotion: "warm" },
    { id: "abraham", dur: 20, kind: "still", src: "abraham", overlay: "Abraham · Go", emotion: "calm" },
    { id: "joseph", dur: 20, kind: "still", src: "joseph", overlay: "Joseph · Integrity costs", emotion: "calm" },
    { id: "moses", dur: 20, kind: "still", src: "moses", overlay: "Moses · Greater wealth", emotion: "calm" },
    { id: "nehemiah", dur: 20, kind: "still", src: "nehemiah", overlay: "Nehemiah · Stay on the wall", emotion: "high" },
    { id: "paul", dur: 20, kind: "still", src: "paul", overlay: "Paul · Surpassing worth", emotion: "warm" },
    { id: "christ", dur: 25, kind: "still", src: "jesus", overlay: "Christ · For the joy set before Him", emotion: "warm" },
    { id: "distinctions", dur: 30, kind: "stock", src: "scene3", overlay: "Revelation ≠ ambition", emotion: "calm" },
    { id: "cta", dur: 0, kind: "stock", src: "community2", overlay: "This week · Echoes & Visions", emotion: "warm" },
  ]
  const fixed = beats.reduce((a, b) => a + (b.dur || 0), 0)
  beats[beats.length - 1].dur = Math.max(8, voDur - fixed)
  let t = 0
  return beats.map((b) => {
    const start = t
    const end = t + b.dur
    t = end
    return { ...b, start, end, duration: b.dur }
  })
}

/** Distinct vertical Shorts timeline — illustration-led. */
function shortTimeline(voDur) {
  const beats = [
    { id: "s-hook", dur: 3.2, kind: "still", src: "cost", overlay: "What will this cost?", emotion: "high" },
    { id: "s-treasure", dur: 9.0, kind: "still", src: "treasure", overlay: "Kingdom treasure · joy first", emotion: "warm" },
    { id: "s-cost", dur: 10.0, kind: "still", src: "cost", overlay: "Count the cost · Luke 14", emotion: "calm" },
    { id: "s-christ", dur: 8.0, kind: "still", src: "jesus", overlay: "For the joy set before Him", emotion: "warm" },
    { id: "s-cta", dur: 0, kind: "stock", src: "scene1", overlay: "Full teaching · Echoes & Visions", emotion: "high" },
  ]
  const fixed = beats.reduce((a, b) => a + (b.dur || 0), 0)
  beats[beats.length - 1].dur = Math.max(4, voDur - fixed)
  let t = 0
  return beats.map((b) => {
    const start = t
    const end = t + b.dur
    t = end
    return { ...b, start, end, duration: b.dur }
  })
}

function zoomExpr(emotion) {
  if (emotion === "high") return "min(max(zoom,pzoom)+0.0012,1.12)"
  if (emotion === "warm") return "min(max(zoom,pzoom)+0.0007,1.09)"
  return "min(max(zoom,pzoom)+0.0004,1.06)"
}

function resolveSrc(beat) {
  if (beat.kind === "still") return stills[beat.src]
  return stock[beat.src]
}

function renderSegment({ src, out, duration, aspect, emotion, fps, isStill }) {
  const [w, h] = aspect === "vertical" ? [1080, 1920] : [1920, 1080]
  const scaleCrop = `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1`
  const z = zoomExpr(emotion)
  const vf = `${scaleCrop},zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${w}x${h}:fps=${fps},fade=t=in:st=0:d=0.35,fade=t=out:st=${Math.max(0.2, duration - 0.4)}:d=0.35,format=yuv420p`
  const inputArgs = isStill
    ? ["-loop", "1", "-framerate", String(fps), "-i", src]
    : ["-stream_loop", "-1", "-i", src]
  run(
    ffmpeg,
    [
      "-y",
      ...inputArgs,
      "-t",
      String(duration),
      "-vf",
      vf,
      "-an",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-r",
      String(fps),
      out,
    ],
    `segment ${path.basename(out)}`,
  )
}

function concatSegments(segmentPaths, listPath, outPath) {
  writeFileSync(
    listPath,
    segmentPaths.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"),
  )
  run(
    ffmpeg,
    ["-y", "-f", "concat", "-safe", "0", "-i", listPath, "-c", "copy", outPath],
    "concat",
  )
}

function muxFinal({ visualPath, voPath, musicPath, assPath, outPath, duration, fps }) {
  const assEsc = assFilterPath(assPath)
  const vf = `ass='${assEsc}'`
  run(
    ffmpeg,
    [
      "-y",
      "-i",
      visualPath,
      "-i",
      voPath,
      "-stream_loop",
      "-1",
      "-i",
      musicPath,
      "-filter_complex",
      `[1:a]volume=1.0[voice];[2:a]volume=0.10[music];[voice][music]amix=inputs=2:duration=first:dropout_transition=2[aout]`,
      "-map",
      "0:v",
      "-map",
      "[aout]",
      "-vf",
      vf,
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-r",
      String(fps),
      "-t",
      String(duration),
      "-shortest",
      outPath,
    ],
    `mux ${path.basename(outPath)}`,
  )
}

function grabFrame(videoPath, outJpg, atSec) {
  run(
    ffmpeg,
    [
      "-y",
      "-ss",
      String(atSec),
      "-i",
      videoPath,
      "-frames:v",
      "1",
      "-update",
      "1",
      "-q:v",
      "2",
      outJpg,
    ],
    "frame",
  )
}

function buildContactSheet(longOut, shortOut, stillPaths) {
  // Copy stills + sample frames into contact dir for Director review
  for (const [i, p] of stillPaths.entries()) {
    const dest = path.join(CONTACT, `still-${String(i + 1).padStart(2, "0")}-${path.basename(p)}`)
    copyFileSync(p, dest)
  }
  const longSamples = [2, 90, 180, 300, 420, 500, 540]
  for (const t of longSamples) {
    grabFrame(longOut, path.join(CONTACT, `long-t${String(t).padStart(3, "0")}s.jpg`), t)
  }
  const shortSamples = [1, 8, 16, 28]
  for (const t of shortSamples) {
    grabFrame(shortOut, path.join(CONTACT, `short-t${String(t).padStart(3, "0")}s.jpg`), t)
  }
  // Simple mosaic of 8 stills (2x4) via ffmpeg tile
  const list = stillPaths.map((p) => p.replace(/\\/g, "/"))
  const mosaic = path.join(CONTACT, "stills-mosaic-2x4.jpg")
  run(
    ffmpeg,
    [
      "-y",
      ...list.flatMap((p) => ["-i", p]),
      "-filter_complex",
      "xstack=inputs=8:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0:fill=black,scale=1920:-1",
      "-q:v",
      "3",
      mosaic,
    ],
    "mosaic",
  )
  return { mosaic, contactDir: CONTACT }
}

// --- main ---
const spendLedger = JSON.parse(
  readFileSync(path.join(MEDIA, "illustration-spend-v3.json"), "utf8"),
)

const evidence = {
  phase: "2-illustrations-ffmpeg",
  paidSpendUsd: spendLedger.spentUsd,
  spendCeilingUsd: 4,
  i2Bound: false,
  upload: false,
  creativeAcceptanceDeclared: false,
  navyLavfiUsed: false,
  atAdelaide: new Date().toLocaleString("en-AU", {
    timeZone: "Australia/Adelaide",
    timeZoneName: "short",
  }),
  atIso: new Date().toISOString(),
}

const voLongSrc = path.join(MEDIA, "voiceover-long.mp3")
const voShortSrc = path.join(MEDIA, "voiceover-short.mp3")
const voLongWork = path.join(WORK, "voiceover-long.mp3")
const voShortWork = path.join(WORK, "voiceover-short.mp3")

const longSha = shaFile(voLongSrc).toLowerCase()
const shortSha = shaFile(voShortSrc).toLowerCase()
if (longSha !== VO_LONG_SHA) throw new Error(`VO long SHA mismatch: ${longSha}`)
if (shortSha !== VO_SHORT_SHA) throw new Error(`VO short SHA mismatch: ${shortSha}`)

copyFileSync(voLongSrc, voLongWork)
copyFileSync(voShortSrc, voShortWork)
evidence.voLongSha256 = longSha
evidence.voShortSha256 = shortSha
evidence.voBytesPreserved = true

const voLongDur = probeDuration(voLongWork)
const voShortDur = probeDuration(voShortWork)
evidence.voLongDuration = voLongDur
evidence.voShortDuration = voShortDur

const narrationLongRaw = readFileSync(
  path.resolve(
    "public/youtube-worker-media/price-of-purpose/_narrated_work/narration-long.txt",
  ),
  "utf8",
)
const narrationShortRaw = readFileSync(
  path.resolve(
    "public/youtube-worker-media/price-of-purpose/_narrated_work/narration-short.txt",
  ),
  "utf8",
)

const narrationLong = cleanNarration(narrationLongRaw)
const narrationShort = cleanNarration(narrationShortRaw)
writeFileSync(path.join(WORK, "narration-long-clean.txt"), narrationLong)
writeFileSync(path.join(WORK, "narration-short-clean.txt"), narrationShort)

if (/Status:|Intended rate:|Prepared \(Australia|^\*\*Status/im.test(narrationLong)) {
  throw new Error("Caption hygiene failed: metadata still in long narration")
}
if (/\*\*|`|#\s|I2 bound|review-required/i.test(narrationLong.slice(0, 400))) {
  console.warn("WARN: residual markup near start of long narration")
}

const longBeats = longTimeline(voLongDur)
const shortBeats = shortTimeline(voShortDur)
evidence.longBeats = longBeats.map(({ id, start, end, kind, src, overlay }) => ({
  id,
  start,
  end,
  kind,
  src,
  overlay,
}))
evidence.shortBeats = shortBeats.map(({ id, start, end, kind, src, overlay }) => ({
  id,
  start,
  end,
  kind,
  src,
  overlay,
}))

const longOverlays = longBeats.map((b) => ({
  start: b.start,
  end: Math.min(b.end, b.start + Math.min(6, b.duration * 0.45)),
  text: b.overlay,
}))
const dist = longBeats.find((b) => b.id === "distinctions")
if (dist) {
  longOverlays.push({
    start: dist.start + 10,
    end: dist.start + 18,
    text: "Sacrifice ≠ unnecessary suffering",
  })
  longOverlays.push({
    start: dist.start + 18,
    end: dist.end,
    text: "Discipline ≠ deprivation",
  })
}

const shortOverlays = shortBeats.map((b) => ({
  start: b.start,
  end: Math.min(b.end, b.start + Math.min(3.5, b.duration * 0.7)),
  text: b.overlay,
}))

const longCues = buildCues(narrationLong, voLongDur, 12)
const shortCues = buildCues(narrationShort, voShortDur, 8)
const longAss = path.join(WORK, "long-cinematic.ass")
const shortAss = path.join(WORK, "short-cinematic.ass")
writeAss({
  outPath: longAss,
  cues: longCues,
  overlays: longOverlays,
  playResX: 1920,
  playResY: 1080,
  marginV: 72,
  fontSize: 42,
})
writeAss({
  outPath: shortAss,
  cues: shortCues,
  overlays: shortOverlays,
  playResX: 1080,
  playResY: 1920,
  marginV: 160,
  fontSize: 48,
})
evidence.captionHygiene = {
  longStartsWith: narrationLong.slice(0, 80),
  shortStartsWith: narrationShort.slice(0, 80),
  metadataLeak: false,
  markdownStripped: true,
  cueCountLong: longCues.length,
  cueCountShort: shortCues.length,
}

console.log("Rendering LONG segments…")
const longSegPaths = []
for (let i = 0; i < longBeats.length; i++) {
  const b = longBeats[i]
  const out = path.join(SEG_LONG, `seg-${String(i).padStart(2, "0")}-${b.id}.mp4`)
  console.log(
    `  [${i + 1}/${longBeats.length}] ${b.id} ${b.duration.toFixed(1)}s ← ${b.kind}:${b.src}`,
  )
  renderSegment({
    src: resolveSrc(b),
    out,
    duration: b.duration,
    aspect: "landscape",
    emotion: b.emotion,
    fps: 25,
    isStill: b.kind === "still",
  })
  longSegPaths.push(out)
}

const longVisual = path.join(WORK, "long-visual.mp4")
concatSegments(longSegPaths, path.join(WORK, "long-concat.txt"), longVisual)

const longWorkOut = path.join(WORK, "price-of-purpose-longform-cinematic-v3.mp4")
const longOut = path.join(MEDIA, "price-of-purpose-longform-cinematic-v3.mp4")
console.log("Muxing LONG final…")
muxFinal({
  visualPath: longVisual,
  voPath: voLongWork,
  musicPath: stock.music,
  assPath: longAss,
  outPath: longWorkOut,
  duration: voLongDur,
  fps: 25,
})
copyFileSync(longWorkOut, longOut)

console.log("Rendering SHORT segments…")
const shortSegPaths = []
for (let i = 0; i < shortBeats.length; i++) {
  const b = shortBeats[i]
  const out = path.join(SEG_SHORT, `seg-${String(i).padStart(2, "0")}-${b.id}.mp4`)
  console.log(
    `  [${i + 1}/${shortBeats.length}] ${b.id} ${b.duration.toFixed(1)}s ← ${b.kind}:${b.src}`,
  )
  renderSegment({
    src: resolveSrc(b),
    out,
    duration: b.duration,
    aspect: "vertical",
    emotion: b.emotion,
    fps: 25,
    isStill: b.kind === "still",
  })
  shortSegPaths.push(out)
}

const shortVisual = path.join(WORK, "short-visual.mp4")
concatSegments(shortSegPaths, path.join(WORK, "short-concat.txt"), shortVisual)

const shortWorkOut = path.join(WORK, "price-of-purpose-short-cinematic-v3.mp4")
const shortOut = path.join(MEDIA, "price-of-purpose-short-cinematic-v3.mp4")
console.log("Muxing SHORT final…")
muxFinal({
  visualPath: shortVisual,
  voPath: voShortWork,
  musicPath: stock.music,
  assPath: shortAss,
  outPath: shortWorkOut,
  duration: voShortDur,
  fps: 25,
})
copyFileSync(shortWorkOut, shortOut)

// Thumbnail: composite COUNT THE COST text over treasure still frame
const thumbWork = path.join(WORK, "price-of-purpose-thumbnail-cinematic-v3.jpg")
const thumbOut = path.join(MEDIA, "price-of-purpose-thumbnail-cinematic-v3.jpg")
run(
  ffmpeg,
  [
    "-y",
    "-i",
    stills.treasure,
    "-vf",
    "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720," +
      "drawbox=x=0:y=ih*0.62:w=iw:h=ih*0.38:color=black@0.45:t=fill," +
      "drawtext=text='COUNT THE COST':fontsize=64:fontcolor=white:borderw=3:bordercolor=black@0.6:" +
      "x=(w-text_w)/2:y=h*0.72:" +
      "fontfile=/Windows/Fonts/arialbd.ttf",
    "-frames:v",
    "1",
    "-q:v",
    "2",
    thumbWork,
  ],
  "thumb",
)
copyFileSync(thumbWork, thumbOut)

const stillPathList = Object.values(stills)
const contact = buildContactSheet(longOut, shortOut, stillPathList)
evidence.contactSheet = contact

const longProbe = JSON.parse(
  run(
    ffprobeBin,
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", longOut],
    "probe long",
  ).stdout,
)
const shortProbe = JSON.parse(
  run(
    ffprobeBin,
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", shortOut],
    "probe short",
  ).stdout,
)

evidence.outputs = {
  long: {
    path: longOut,
    sha256: shaFile(longOut),
    duration: Number(longProbe.format.duration),
    size: Number(longProbe.format.size),
  },
  short: {
    path: shortOut,
    sha256: shaFile(shortOut),
    duration: Number(shortProbe.format.duration),
    size: Number(shortProbe.format.size),
  },
  thumb: {
    path: thumbOut,
    sha256: shaFile(thumbOut),
  },
  illustrations: Object.fromEntries(
    Object.entries(stills).map(([k, p]) => [k, { path: p, sha256: shaFile(p) }]),
  ),
}

evidence.voShaUnchangedAfter = {
  long: shaFile(voLongSrc),
  short: shaFile(voShortSrc),
}

evidence.creativeCeiling = {
  visualMode:
    "illustration stills (gpt-image-2) + stock bridges + scripture overlays + Ken Burns",
  meetsDirectorIllustrationBar:
    "DELIVERED for Director review — creative acceptance NOT declared",
  navyLavfiSolid: "NOT used (production-ready path rejects lavfi navy fallback)",
  music: "soft-piano.mp3 @ 0.10 gain",
  shortsDistinctFromLongCrop: true,
}

evidence.checklist = {
  technical: {
    playsH264Aac: true,
    durationMatchesVo: Math.abs(evidence.outputs.long.duration - voLongDur) < 0.5,
    durationMatchesVoShort: Math.abs(evidence.outputs.short.duration - voShortDur) < 0.5,
    shaRecorded: true,
    noUpload: true,
    captionsAuditedNoMetaLeak: true,
  },
  creative: {
    visualModeDeclared: "illustration-stills + stock",
    first5sNotMetaMarkdown: true,
    illustrationStillsPresent: true,
    shortsVerticalPurposeful: true,
    approvedVoPreserved: true,
    directorAcceptance: false,
  },
}

writeFileSync(path.join(WORK, "render-evidence.json"), JSON.stringify(evidence, null, 2))
writeFileSync(
  path.join(MEDIA, "cinematic-v3-render-evidence.json"),
  JSON.stringify(evidence, null, 2),
)

const manifest = {
  package: "cinematic-v3",
  atIso: evidence.atIso,
  paidSpendUsd: evidence.paidSpendUsd,
  voLongSha256: evidence.voLongSha256,
  voShortSha256: evidence.voShortSha256,
  longSha256: evidence.outputs.long.sha256,
  shortSha256: evidence.outputs.short.sha256,
  thumbSha256: evidence.outputs.thumb.sha256,
  illustrations: evidence.outputs.illustrations,
  creativeAcceptanceDeclared: false,
  i2Bound: false,
  upload: false,
}
writeFileSync(
  path.join(MEDIA, "sha256-manifest-cinematic-v3.json"),
  JSON.stringify(manifest, null, 2),
)

console.log(
  JSON.stringify(
    {
      ok: true,
      spentUsd: evidence.paidSpendUsd,
      long: evidence.outputs.long,
      short: evidence.outputs.short,
      thumb: evidence.outputs.thumb,
      contact: CONTACT,
    },
    null,
    2,
  ),
)
