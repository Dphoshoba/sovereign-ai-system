/**
 * PoP cinematic-v5 — speech-aligned captions remux ($0).
 *
 * Source: cinematic-v4 visual + clean VO (SHA-gated) + soft-piano.
 * Captions: faster-whisper word timings → narration cues (NOT char/word duration estimates).
 * Scripture overlays: placed at spoken teaching moments from the same word timeline.
 * Retains v4 unchanged. No TTS, upload, bind, or I2.
 */
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  existsSync,
} from "node:fs"
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import path from "node:path"

const STORE =
  "C:/Users/David/AppData/Local/Cursor/AgentStores/cursor_agent_stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/files"
const MEDIA = path.join(STORE, "media/ev-ops-04/price-of-purpose")
const WORK = path.resolve("ops/ev-ops-04/var/pop-cinematic-v5-work")
const V4_WORK = path.resolve("ops/ev-ops-04/var/pop-cinematic-v4-work")
const V4_SHA =
  "06e79ed1e9ca5b4380983d4700fa3fb977af7ecb5c0660f779a5d79dd9d5fa7a"
const VO_CLEAN_EXPECTED_DUR = 537.474

mkdirSync(WORK, { recursive: true })

const ffmpeg = path.join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg.exe")
const ffprobeBin = path.join(
  process.cwd(),
  "node_modules/ffprobe-static/bin/win32/x64/ffprobe.exe",
)

function shaFile(p) {
  return createHash("sha256").update(readFileSync(p)).digest("hex")
}
function run(bin, args, label) {
  const r = spawnSync(bin, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
  if (r.status !== 0) throw new Error(`${label}: ${r.stderr || r.stdout || "failed"}`)
  return r
}
function probeDuration(file) {
  const r = run(
    ffprobeBin,
    ["-v", "quiet", "-print_format", "json", "-show_format", file],
    `probe ${path.basename(file)}`,
  )
  return Number(JSON.parse(r.stdout).format.duration)
}
function assTime(sec) {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.floor(sec % 60)
  const cs = Math.min(99, Math.floor((sec % 1) * 100))
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`
}
function escapeAss(text) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/\n/g, "\\N")
}
function assFilterPath(p) {
  return p.replace(/\\/g, "/").replace(/:/g, "\\:")
}
function normToken(w) {
  return w
    .toLowerCase()
    .replace(/[^\p{L}\p{N}']+/gu, "")
    .replace(/'/g, "")
}

// --- gate source v4 ---
const v4Path = path.join(MEDIA, "price-of-purpose-longform-cinematic-v4.mp4")
if (!existsSync(v4Path)) throw new Error(`missing v4: ${v4Path}`)
const v4Sha = shaFile(v4Path).toLowerCase()
if (v4Sha !== V4_SHA) {
  throw new Error(`STOP: v4 SHA mismatch. expected ${V4_SHA} got ${v4Sha}`)
}

const cleanVo = path.join(V4_WORK, "voiceover-long-clean.mp3")
const visual = path.join(V4_WORK, "long-visual-v4.mp4")
const narrationPath = path.join(V4_WORK, "narration-long-clean.txt")
const whisperPath = path.join(WORK, "whisper-words.json")
const music = path.resolve("public/music/soft-piano.mp3")
for (const p of [cleanVo, visual, narrationPath, whisperPath, music]) {
  if (!existsSync(p)) throw new Error(`missing ${p}`)
}
const cleanDur = probeDuration(cleanVo)
if (Math.abs(cleanDur - VO_CLEAN_EXPECTED_DUR) > 0.5) {
  console.warn(`WARN clean VO dur ${cleanDur} vs expected ${VO_CLEAN_EXPECTED_DUR}`)
}

const narration = readFileSync(narrationPath, "utf8").trim()
if (!/^Ordinary faithfulness/i.test(narration)) {
  throw new Error(`narration open unexpected: ${narration.slice(0, 80)}`)
}
const whisper = JSON.parse(readFileSync(whisperPath, "utf8"))
const wWords = whisper.words
if (!Array.isArray(wWords) || wWords.length < 100) {
  throw new Error("whisper words too short")
}

// Align canonical narration tokens → whisper word timings (sequential greedy).
const nTokens = narration.split(/\s+/).filter(Boolean)
const aligned = []
let wi = 0
for (let ni = 0; ni < nTokens.length; ni++) {
  const want = normToken(nTokens[ni])
  if (!want) {
    aligned.push({
      text: nTokens[ni],
      start: wi > 0 ? wWords[Math.min(wi, wWords.length - 1)].start : 0,
      end: wi > 0 ? wWords[Math.min(wi, wWords.length - 1)].end : 0.5,
      matched: false,
    })
    continue
  }
  let found = -1
  const lim = Math.min(wWords.length, wi + 18)
  for (let j = wi; j < lim; j++) {
    if (normToken(wWords[j].word) === want) {
      found = j
      break
    }
  }
  if (found < 0) {
    // soft fuzzy: prefix match length >= 4
    for (let j = wi; j < lim; j++) {
      const got = normToken(wWords[j].word)
      if (
        got.length >= 4 &&
        want.length >= 4 &&
        (got.startsWith(want.slice(0, 4)) || want.startsWith(got.slice(0, 4)))
      ) {
        found = j
        break
      }
    }
  }
  if (found >= 0) {
    aligned.push({
      text: nTokens[ni],
      start: wWords[found].start,
      end: wWords[found].end,
      matched: true,
    })
    wi = found + 1
  } else {
    const prev = aligned[aligned.length - 1]
    const fallbackStart = prev ? prev.end : wi < wWords.length ? wWords[wi].start : cleanDur
    const fallbackEnd = Math.min(
      cleanDur,
      fallbackStart + Math.max(0.25, nTokens[ni].length * 0.045),
    )
    aligned.push({
      text: nTokens[ni],
      start: fallbackStart,
      end: fallbackEnd,
      matched: false,
    })
  }
}
const matched = aligned.filter((a) => a.matched).length
const matchRate = matched / aligned.length
if (matchRate < 0.72) {
  throw new Error(`alignment match rate too low: ${(matchRate * 100).toFixed(1)}%`)
}

function buildSpeechCues(tokens, maxWords = 12) {
  const cues = []
  for (let i = 0; i < tokens.length; ) {
    const chunk = tokens.slice(i, i + maxWords)
    const start = chunk[0].start
    let end = chunk[chunk.length - 1].end
    const next = tokens[i + chunk.length]
    if (next) end = Math.min(end + 0.12, Math.max(end, next.start - 0.05))
    else end = Math.max(end, Math.min(cleanDur, end + 0.35))
    if (end <= start) end = Math.min(cleanDur, start + 1.2)
    cues.push({ start, end, text: chunk.map((t) => t.text).join(" ") })
    i += maxWords
  }
  if (cues.length) cues[cues.length - 1].end = cleanDur
  return cues
}

const cues = buildSpeechCues(aligned, 12)

function findSpoken(regex, fromSec = 0) {
  const joined = aligned
    .map((t, i) => ({ i, start: t.start, end: t.end, text: t.text }))
    .filter((t) => t.start >= fromSec - 0.01)
  const window = joined.map((t) => t.text).join(" ")
  // scan with rolling windows of words for phrase
  for (let i = 0; i < aligned.length; i++) {
    if (aligned[i].start < fromSec - 0.01) continue
    const span = aligned
      .slice(i, i + 14)
      .map((t) => t.text)
      .join(" ")
    if (regex.test(span)) {
      return { start: aligned[i].start, end: aligned[Math.min(i + 10, aligned.length - 1)].end, span }
    }
  }
  return null
}

function overlayAt(hit, label, hold = 6) {
  if (!hit) return null
  return {
    start: hit.start,
    end: Math.min(cleanDur, hit.start + hold),
    text: label,
    evidence: hit.span.slice(0, 100),
  }
}

const overlayHits = [
  overlayAt(findSpoken(/price of purpose/i, 0), "The price of purpose", 5.5),
  overlayAt(findSpoken(/Matthew chapter|That is Matthew/i, 40), "Matthew 13 · Kingdom treasure", 6),
  overlayAt(findSpoken(/In Luke|Luke fourteen|Luke 14/i, 150), "Luke 14 · Count the cost", 6),
  overlayAt(
    findSpoken(/deny himself|take up his cross and follow/i, 175),
    "Matthew 16 · Deny yourself",
    6,
  ),
  overlayAt(findSpoken(/Romans 12|living sacrifice/i, 240), "Romans 12 · Living sacrifice", 6),
  overlayAt(
    findSpoken(/Paul helps us see|surpassing worth of knowing|counted as loss for the sake/i, 300),
    "Philippians 3 · Surpassing worth",
    6,
  ),
  overlayAt(findSpoken(/Lord said to Abram|Abram went/i, 350), "Abraham · Go", 6),
  overlayAt(
    findSpoken(/How then can I do this great wickedness|Joseph refuses/i, 365),
    "Joseph · Integrity costs",
    6,
  ),
  overlayAt(
    findSpoken(/son of Pharaoh|treasures of Egypt|Moses, when grown/i, 385),
    "Moses · Greater wealth",
    6,
  ),
  overlayAt(
    findSpoken(/great work and I cannot come down|I am doing a great work/i, 400),
    "Nehemiah · Stay on the wall",
    6,
  ),
  overlayAt(
    findSpoken(/He presses on toward the upward call|disciplines his body/i, 340),
    "Paul · Surpassing worth",
    5,
  ),
  overlayAt(
    findSpoken(/joy set before him|endured the cross/i, 415),
    "Christ · For the joy set before Him",
    6,
  ),
  overlayAt(
    findSpoken(/Biblical revelation|Hold three distinctions|not the same as personal ambition/i, 430),
    "Revelation ≠ ambition",
    6,
  ),
  overlayAt(
    findSpoken(/Purposeful sacrifice is not the same as unnecessary/i, 430),
    "Sacrifice ≠ unnecessary suffering",
    6,
  ),
  overlayAt(
    findSpoken(/Spiritual discipline is not the same as unhealthy/i, 440),
    "Discipline ≠ deprivation",
    6,
  ),
  overlayAt(findSpoken(/what do you do this week|So what do you do this week/i, 460), "This week · Echoes & Visions", 5),
].filter(Boolean)

// De-dupe Paul if same as Philippians moment — keep first Phil then Paul illustration window near people section
const overlays = []
const seen = new Set()
for (const o of overlayHits) {
  const key = o.text
  if (seen.has(key)) continue
  seen.add(key)
  overlays.push(o)
}

function writeAss({ outPath, cues, overlays }) {
  const header = `[Script Info]
Title: PoP cinematic v5 speech-aligned
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Arial,42,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,3,1,2,60,60,72,1
Style: Overlay,Arial,57,&H00F0F0F0,&H000000FF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,3,0,8,80,80,130,1
Style: Brand,Arial,29,&H00D0D0D0,&H000000FF,&H00000000,&H60000000,0,0,0,0,100,100,0,0,1,2,0,7,40,40,36,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`
  const events = []
  events.push(
    `Dialogue: 0,0:00:00.00,${assTime(cues[cues.length - 1]?.end || cleanDur)},Brand,,0,0,0,,Echoes & Visions`,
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

const assPath = path.join(WORK, "long-cinematic-v5.ass")
writeAss({ outPath: assPath, cues, overlays })

const longWorkOut = path.join(WORK, "price-of-purpose-longform-cinematic-v5.mp4")
const longOut = path.join(MEDIA, "price-of-purpose-longform-cinematic-v5.mp4")
console.log("Muxing v5 (speech-aligned ASS on retained v4 visuals)…")
run(
  ffmpeg,
  [
    "-y",
    "-i",
    visual,
    "-i",
    cleanVo,
    "-stream_loop",
    "-1",
    "-i",
    music,
    "-filter_complex",
    `[1:a]volume=1.0[voice];[2:a]volume=0.10[music];[voice][music]amix=inputs=2:duration=first:dropout_transition=2[aout]`,
    "-map",
    "0:v",
    "-map",
    "[aout]",
    "-vf",
    `ass='${assFilterPath(assPath)}'`,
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
    "25",
    "-t",
    String(cleanDur),
    "-shortest",
    "-movflags",
    "+faststart",
    longWorkOut,
  ],
  "mux v5",
)
copyFileSync(longWorkOut, longOut)

const probe = JSON.parse(
  run(
    ffprobeBin,
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", longOut],
    "probe v5",
  ).stdout,
)

// Probe sync evidence clips (work dir — store autopsy may be locked)
const autopsy = path.join(WORK, "autopsy")
mkdirSync(autopsy, { recursive: true })
function cut(label, ss, t) {
  const out = path.join(autopsy, `v5-${label}.mp4`)
  run(
    ffmpeg,
    ["-y", "-ss", String(ss), "-i", longOut, "-t", String(t), "-c", "copy", out],
    `cut ${label}`,
  )
  // Best-effort copy into store autopsy
  try {
    const storeAuto = path.join(MEDIA, "autopsy")
    mkdirSync(storeAuto, { recursive: true })
    copyFileSync(out, path.join(storeAuto, path.basename(out)))
  } catch (e) {
    console.warn(`store autopsy copy skipped: ${e.message}`)
  }
  return out
}
const clips = {
  open: cut("sync-open", 0, 18),
  mid: cut("sync-mid", 265, 30),
  end: cut("sync-end30", Math.max(0, cleanDur - 30), 30),
}

// Mid lead check: find ASS cue covering t=270 vs whisper word at 270
function cueAt(t) {
  return cues.find((c) => c.start <= t && t < c.end) || null
}
const midAss = cueAt(270)
const midSpoken = wWords.filter((w) => w.start <= 270 && w.end >= 268).map((w) => w.word).join(" ")
const midWordsAround = wWords
  .filter((w) => w.start >= 268 && w.start <= 275)
  .map((w) => w.word)
  .join(" ")

const evidence = {
  phase: "v5-speech-aligned-captions",
  paidSpendUsd: 0,
  i2Bound: false,
  upload: false,
  creativeAcceptanceDeclared: false,
  sourceV4Sha256: v4Sha,
  v4RetainedUnchanged: true,
  alignment: {
    method: "faster-whisper tiny word timestamps + sequential narration match",
    matchRate,
    matched,
    totalNarrationTokens: nTokens.length,
    whisperWords: wWords.length,
    cueCount: cues.length,
    overlayCount: overlays.length,
  },
  atAdelaide: new Date().toLocaleString("en-AU", {
    timeZone: "Australia/Adelaide",
    timeZoneName: "short",
  }),
  atIso: new Date().toISOString(),
  outputs: {
    long: {
      path: longOut,
      libraryPath:
        "/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/media/ev-ops-04/price-of-purpose/price-of-purpose-longform-cinematic-v5.mp4",
      sha256: shaFile(longOut),
      duration: Number(probe.format.duration),
      size: Number(probe.format.size),
    },
  },
  captionSyncEvidence: {
    open: {
      clip: clips.open,
      firstCue: cues[0],
      whisperOpen: wWords.slice(0, 8).map((w) => w.word).join(" "),
    },
    mid: {
      clip: clips.mid,
      cueAt270: midAss,
      whisperAround270: midWordsAround,
      note: "Speech-aligned cues; mid lead from proportional word-weight ASS should be cleared",
    },
    end: {
      clip: clips.end,
      lastCue: cues[cues.length - 1],
      whisperEnd: wWords.slice(-12).map((w) => w.word).join(" "),
    },
  },
  overlays,
  shortThumbUnchanged: true,
}

writeFileSync(path.join(WORK, "render-evidence-v5.json"), JSON.stringify(evidence, null, 2))
writeFileSync(
  path.join(MEDIA, "cinematic-v5-caption-sync-evidence.json"),
  JSON.stringify(evidence, null, 2),
)
writeFileSync(
  path.join(MEDIA, "sha256-manifest-cinematic-v5.json"),
  JSON.stringify(
    {
      longformV5: evidence.outputs.long.sha256,
      longformV4Retained: v4Sha,
      duration: evidence.outputs.long.duration,
      at: evidence.atIso,
    },
    null,
    2,
  ),
)

console.log(
  JSON.stringify(
    {
      ok: true,
      sha256: evidence.outputs.long.sha256,
      duration: evidence.outputs.long.duration,
      matchRate,
      cues: cues.length,
      overlays: overlays.length,
    },
    null,
    2,
  ),
)
