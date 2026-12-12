/**
 * Resume: concat existing long TTS chunks, generate short TTS once,
 * render lavfi PREVIEW videos only.
 *
 * PERMANENT GUARDS (EV multimedia):
 * 1. Lavfi solid navy is preview/incomplete only — never final creative.
 * 2. Preview-mode rejection runs BEFORE any paid TTS call.
 * 3. Preview mode NEVER uploads, hosts, or binds media as final.
 * Prefer cinematic-v3/v5 compose scripts for creative packages.
 */
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
} from "node:fs"
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import path from "node:path"
import OpenAI from "openai"

const ARTICLE_ID = "cmxhcire7000008l729wh2syr"
const STORE =
  "C:/Users/David/AppData/Local/Cursor/AgentStores/cursor_agent_stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/files"
const OUT = "public/youtube-worker-media/price-of-purpose"
const WORK = path.resolve(OUT, "_narrated_work")
mkdirSync(WORK, { recursive: true })

function loadEnv(p) {
  const out = {}
  try {
    for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
      if (!line || line.trim().startsWith("#")) continue
      const i = line.indexOf("=")
      if (i < 1) continue
      let v = line.slice(i + 1).trim()
      if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'"))
      )
        v = v.slice(1, -1)
      out[line.slice(0, i).trim()] = v
    }
  } catch {}
  return out
}
function shaFile(p) {
  return createHash("sha256").update(readFileSync(p)).digest("hex")
}
function ffprobe(bin, file) {
  const r = spawnSync(
    bin,
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", file],
    { encoding: "utf8" },
  )
  if (r.status !== 0) throw new Error(r.stderr || "ffprobe failed")
  return JSON.parse(r.stdout)
}

const env = { ...loadEnv(".env"), ...loadEnv(".env.local") }
const ffmpeg = path.join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg.exe")
const ffprobeBin = path.join(
  process.cwd(),
  "node_modules/ffprobe-static/bin/win32/x64/ffprobe.exe",
)

/**
 * PERMANENT GUARD (EV-OPS multimedia) — runs BEFORE paid TTS:
 * lavfi solid color (navy 0x0b1f33) is PREVIEW / INCOMPLETE only — never a final
 * creative package. Production-ready media must use stock, teaching cards, or
 * authorised illustration stills (see cinematic-v3/v5). Set
 * POP_ALLOW_LAVFI_SOLID_PREVIEW=1 only for intentional incomplete preview renders;
 * outputs are forced to *-lavfi-preview.* names so they cannot be mistaken for final.
 * Preview mode never uploads or binds.
 */
const ALLOW_LAVFI_PREVIEW = process.env.POP_ALLOW_LAVFI_SOLID_PREVIEW === "1"
if (!ALLOW_LAVFI_PREVIEW) {
  throw new Error(
    "BLOCKED before paid TTS: lavfi solid navy render is preview/incomplete only — never final. " +
      "Use ops/ev-ops-04/tmp-pop-cinematic-v3-render.mjs (or v5 speech-aligned captions) for creative packages. " +
      "To force an incomplete preview only, set POP_ALLOW_LAVFI_SOLID_PREVIEW=1 " +
      "(outputs will be named *-lavfi-preview.*; upload/bind remain blocked).",
  )
}

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY })

const evidence = {
  articleId: ARTICLE_ID,
  at: new Date().toISOString(),
  lavfiSolidPreviewOnly: true,
  creativeFinal: false,
  uploadBlocked: true,
  bindBlocked: true,
}
const longAudio = path.join(WORK, "voiceover-long.mp3")
const shortAudio = path.join(WORK, "voiceover-short.mp3")
const shortNarration = readFileSync(path.join(WORK, "narration-short.txt"), "utf8")
const narration = readFileSync(path.join(WORK, "narration-long.txt"), "utf8")

// concat long chunks
const longChunks = [0, 1, 2].map((i) =>
  path.resolve(WORK, `chunk-voiceover-long-${i}.mp3`),
)
for (const c of longChunks) {
  if (!existsSync(c)) throw new Error(`missing ${c}`)
}
const listPath = path.join(WORK, "concat-long-abs.txt")
writeFileSync(
  listPath,
  longChunks.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"),
)
{
  const r = spawnSync(
    ffmpeg,
    [
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listPath,
      "-c:a",
      "libmp3lame",
      "-q:a",
      "2",
      longAudio,
    ],
    { encoding: "utf8" },
  )
  if (r.status !== 0) throw new Error(r.stderr || "long concat failed")
}
evidence.longConcat = { ok: true, sha: shaFile(longAudio) }

// short TTS (only after preview-mode gate above)
console.log("TTS short (preview mode only; upload/bind blocked)…")
{
  const speech = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice: "alloy",
    input: shortNarration,
  })
  writeFileSync(shortAudio, Buffer.from(await speech.arrayBuffer()))
}
evidence.shortTts = { ok: true, sha: shaFile(shortAudio) }

const longDur = Number(ffprobe(ffprobeBin, longAudio).format.duration)
const shortDur = Number(ffprobe(ffprobeBin, shortAudio).format.duration)
evidence.audioDuration = { longDur, shortDur }
evidence.ttsCostEstimateUsd = Number(
  (((longDur + shortDur) / 60) * 0.015).toFixed(4),
)
evidence.ttsProvider = {
  provider: "OpenAI (existing OPENAI_API_KEY)",
  model: "gpt-4o-mini-tts",
  voice: "alloy",
}

function buildCues(text, totalDur) {
  // Preview-only estimate. Final creative packages must use speech alignment
  // (see ops/ev-ops-04/tmp-pop-cinematic-v5-caption-sync.mjs + EV-TTS governance).
  const sentences = text
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  const weights = sentences.map((s) => Math.max(s.split(/\s+/).length, 3))
  const sum = weights.reduce((a, b) => a + b, 0)
  const cues = []
  let t = 0
  for (let i = 0; i < sentences.length; i++) {
    const dur = (weights[i] / sum) * totalDur
    const start = t
    const end = Math.min(totalDur, t + dur)
    const words = sentences[i].split(/\s+/)
    const lines = []
    for (let w = 0; w < words.length; w += 10) {
      lines.push(words.slice(w, w + 10).join(" "))
    }
    cues.push({ start, end, text: lines.join("\\N") })
    t = end
  }
  return cues
}
function ts(sec) {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.floor(sec % 60)
  const cs = Math.floor((sec % 1) * 100)
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`
}
function writeAss(cues, outPath, w, h, fontsize, marginV) {
  let body = `[Script Info]
ScriptType: v4.00+
PlayResX: ${w}
PlayResY: ${h}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,${fontsize},&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,3,1,2,40,40,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`
  for (const c of cues) {
    body += `Dialogue: 0,${ts(c.start)},${ts(c.end)},Default,,0,0,0,,${c.text}\n`
  }
  writeFileSync(outPath, body)
}

const longAss = path.join(WORK, "long.ass")
const shortAss = path.join(WORK, "short.ass")
writeAss(buildCues(narration, longDur), longAss, 1920, 1080, 42, 70)
writeAss(
  buildCues(shortNarration, Math.min(shortDur, 59.5)),
  shortAss,
  1080,
  1920,
  40,
  140,
)

const longOut = path.resolve(OUT, "price-of-purpose-longform-lavfi-preview.mp4")
const shortOut = path.resolve(OUT, "price-of-purpose-short-lavfi-preview.mp4")
const thumbOut = path.resolve(OUT, "price-of-purpose-thumbnail-lavfi-preview.jpg")

function render(videoSize, duration, audio, ass, out) {
  const assEsc = ass.replace(/\\/g, "/").replace(/:/g, "\\:")
  const r = spawnSync(
    ffmpeg,
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      `color=c=0x0b1f33:s=${videoSize}:d=${duration}`,
      "-i",
      audio,
      "-vf",
      `ass='${assEsc}'`,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-shortest",
      out,
    ],
    { encoding: "utf8" },
  )
  if (r.status !== 0) throw new Error(r.stderr || `render failed ${out}`)
}

evidence.note =
  "lavfi solid navy = preview/incomplete — NOT production-ready; do not treat as final multimedia; upload/bind blocked"

console.log("Render long PREVIEW (lavfi solid — incomplete)…", longDur)
render("1920x1080", longDur, longAudio, longAss, longOut)
console.log("Render short PREVIEW (lavfi solid — incomplete)…", shortDur)
render("1080x1920", Math.min(shortDur, 59.5), shortAudio, shortAss, shortOut)
{
  const r = spawnSync(
    ffmpeg,
    ["-y", "-i", longOut, "-ss", "3", "-vframes", "1", thumbOut],
    { encoding: "utf8" },
  )
  if (r.status !== 0) throw new Error(r.stderr || "thumb failed")
}

const longSha = shaFile(longOut)
const shortSha = shaFile(shortOut)
const thumbSha = shaFile(thumbOut)
const longInfo = ffprobe(ffprobeBin, longOut)
const shortInfo = ffprobe(ffprobeBin, shortOut)
evidence.renders = {
  long: {
    sha256: longSha,
    duration: Number(longInfo.format.duration),
    width: longInfo.streams.find((s) => s.codec_type === "video")?.width,
    height: longInfo.streams.find((s) => s.codec_type === "video")?.height,
  },
  short: {
    sha256: shortSha,
    duration: Number(shortInfo.format.duration),
    width: shortInfo.streams.find((s) => s.codec_type === "video")?.width,
    height: shortInfo.streams.find((s) => s.codec_type === "video")?.height,
  },
  thumb: { sha256: thumbSha },
}

// HARD STOP: preview/incomplete media must never upload, host, or bind as final.
evidence.hosted = []
evidence.bindId = null
evidence.uploadSkipped =
  "BLOCKED: lavfi preview outputs cannot upload/bind as final multimedia"
evidence.publicationGovernancePreserved = true
mkdirSync(path.join(STORE, "docs/ev-ops-05/price-of-purpose"), {
  recursive: true,
})
mkdirSync(path.join(STORE, "docs/ev-ops-04"), { recursive: true })
writeFileSync(
  path.join(STORE, "docs/ev-ops-04/pop-lavfi-preview-local-evidence.json"),
  JSON.stringify(
    {
      at: new Date().toISOString(),
      articleId: ARTICLE_ID,
      source: "lavfi-preview-local-only",
      lavfiSolidPreviewOnly: true,
      creativeFinal: false,
      upload: false,
      bind: false,
      renders: evidence.renders,
      note: evidence.note,
    },
    null,
    2,
  ),
)
writeFileSync(
  path.join(OUT, "tts-resume-lavfi-preview-evidence.json"),
  JSON.stringify(evidence, null, 2),
)
console.log(
  JSON.stringify(
    {
      ok: true,
      previewOnly: true,
      upload: false,
      bind: false,
      long: longOut,
      short: shortOut,
      thumb: thumbOut,
      sha: { long: longSha, short: shortSha, thumb: thumbSha },
    },
    null,
    2,
  ),
)
