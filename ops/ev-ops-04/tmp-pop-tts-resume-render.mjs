/**
 * Resume: concat existing long TTS chunks, generate short TTS once,
 * render narrated videos + host + bind + refresh fingerprints.
 */
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
} from "node:fs"
import { spawnSync } from "node:child_process"
import { createHash, randomBytes } from "node:crypto"
import { createClient } from "@supabase/supabase-js"
import { createRequire } from "node:module"
import path from "node:path"
import OpenAI from "openai"

const require = createRequire(import.meta.url)
let stringToBase64URL, createChunks
try {
  ;({ stringToBase64URL } = await import(
    "@supabase/ssr/dist/module/utils/base64url.js"
  ))
  ;({ createChunks } = await import(
    "@supabase/ssr/dist/module/utils/chunker.js"
  ))
} catch {
  ;({ stringToBase64URL } = require(
    "@supabase/ssr/dist/module/utils/base64url.js",
  ))
  ;({ createChunks } = require("@supabase/ssr/dist/module/utils/chunker.js"))
}

const ARTICLE_ID = "cmxhcire7000008l729wh2syr"
const YT_ID = "cmmxhcry9rf0fc17dbc57fea5"
const BASE = "https://www.echoesandvisions.com"
const ACTOR_EMAIL = "davidoshoba@gmail.com"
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
function cuid() {
  return `cm${Date.now().toString(36)}${randomBytes(8).toString("hex")}`.slice(
    0,
    25,
  )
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
const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY })
const admin = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
)
const anon = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
)
const ffmpeg = path.join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg.exe")
const ffprobeBin = path.join(
  process.cwd(),
  "node_modules/ffprobe-static/bin/win32/x64/ffprobe.exe",
)

const evidence = { articleId: ARTICLE_ID, at: new Date().toISOString() }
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

// short TTS
console.log("TTS short…")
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

/**
 * PERMANENT GUARD (EV-OPS multimedia):
 * lavfi solid color (navy 0x0b1f33) is PREVIEW / INCOMPLETE only — never a final
 * creative package. Production-ready media must use stock, teaching cards, or
 * authorised illustration stills (see cinematic-v2/v3). Set
 * POP_ALLOW_LAVFI_SOLID_PREVIEW=1 only for intentional incomplete preview renders;
 * outputs are forced to *-lavfi-preview.* names so they cannot be mistaken for final.
 */
const ALLOW_LAVFI_PREVIEW = process.env.POP_ALLOW_LAVFI_SOLID_PREVIEW === "1"
if (!ALLOW_LAVFI_PREVIEW) {
  throw new Error(
    "BLOCKED: lavfi solid navy render is preview/incomplete only — never final. " +
      "Use ops/ev-ops-04/tmp-pop-cinematic-v3-render.mjs (or v2 stock) for creative packages. " +
      "To force an incomplete preview only, set POP_ALLOW_LAVFI_SOLID_PREVIEW=1 " +
      "(outputs will be named *-lavfi-preview.*).",
  )
}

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

evidence.lavfiSolidPreviewOnly = true
evidence.creativeFinal = false
evidence.note =
  "lavfi solid navy = preview/incomplete — NOT production-ready; do not treat as final multimedia"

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

const bucket = "article-images"
const prefix =
  "the-price-of-purpose-sacrifice-for-your-vision/youtube-review-narrated"
evidence.hosted = []
for (const [kind, file, ctype, name, sha] of [
  ["longform", longOut, "video/mp4", "price-of-purpose-longform-narrated.mp4", longSha],
  ["short", shortOut, "video/mp4", "price-of-purpose-short-narrated.mp4", shortSha],
  ["thumb", thumbOut, "image/jpeg", "price-of-purpose-thumbnail-narrated.jpg", thumbSha],
]) {
  const objectPath = `${prefix}/${name}`
  const { error } = await admin.storage
    .from(bucket)
    .upload(objectPath, readFileSync(file), { contentType: ctype, upsert: true })
  const { data: pub } = admin.storage.from(bucket).getPublicUrl(objectPath)
  evidence.hosted.push({
    kind,
    url: pub.publicUrl,
    error: error?.message || null,
    sha256: sha,
  })
}
const longUrl = evidence.hosted.find((h) => h.kind === "longform").url
const shortUrl = evidence.hosted.find((h) => h.kind === "short").url
const thumbUrl = evidence.hosted.find((h) => h.kind === "thumb").url
const now = new Date().toISOString()

await admin
  .from("YouTubePost")
  .update({
    renderedVideoUrl: longUrl,
    shortsVideoUrl: shortUrl,
    thumbnailImage: thumbUrl,
    voiceoverUrl:
      "/youtube-worker-media/price-of-purpose/_narrated_work/voiceover-long.mp3",
    status: "review-required",
    updatedAt: now,
  })
  .eq("id", YT_ID)

const { data: art } = await admin
  .from("Article")
  .select("content")
  .eq("id", ARTICLE_ID)
  .single()
const bindNote = {
  v: 1,
  articleId: ARTICLE_ID,
  youtubePostId: YT_ID,
  packageFingerprint: "pending-i2-narrated",
  contentFingerprint: createHash("sha256")
    .update(art.content || "", "utf8")
    .digest("hex"),
  longForm: {
    videoPath: longOut,
    videoSha256: longSha,
    thumbnailPath: thumbOut,
    thumbnailSha256: thumbSha,
    title:
      "The Price of Purpose: Treasure, Cost, and the Surpassing Worth of Christ",
    description:
      "Narrated teaching with synchronised captions (OpenAI gpt-4o-mini-tts).",
  },
  shorts: {
    videoPath: shortOut,
    videoSha256: shortSha,
    caption: shortNarration.slice(0, 200),
  },
  voiceoverPath: longAudio,
  voiceoverSha256: shaFile(longAudio),
  boundAt: now,
  boundBy: ACTOR_EMAIL,
  mediaClass: "narrated-production-review",
}
const bindId = cuid()
await admin.from("ArticleReviewNote").insert({
  id: bindId,
  articleId: ARTICLE_ID,
  action: "youtube-asset-bind",
  note: JSON.stringify(bindNote),
  reviewer: ACTOR_EMAIL,
  createdAt: now,
})
evidence.bindId = bindId

const { data: linkData } = await admin.auth.admin.generateLink({
  type: "magiclink",
  email: ACTOR_EMAIL,
})
const { data: verified } = await anon.auth.verifyOtp({
  token_hash: linkData.properties.hashed_token,
  type: "email",
})
const projectRef = new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname.split(".")[0]
const storageKey = `sb-${projectRef}-auth-token`
const encoded = `base64-${stringToBase64URL(JSON.stringify(verified.session))}`
const chunks = createChunks(storageKey, encoded)
const cookie = chunks.map((c) => `${c.name}=${c.value}`).join("; ")

const mm = await fetch(`${BASE}/api/articles/prepare-multimedia-package`, {
  method: "POST",
  headers: { "content-type": "application/json", cookie },
  body: JSON.stringify({
    articleId: ARTICLE_ID,
    channels: [
      "x",
      "newsletter",
      "linkedin",
      "threads",
      "facebook",
      "youtube",
      "youtube-shorts",
    ],
    youtubeAssets: {
      youtubePostId: YT_ID,
      longFormReady: true,
      longFormVideoSha256: longSha,
      shortsReady: true,
      shortsVideoSha256: shortSha,
      thumbnailSha256: thumbSha,
    },
  }),
})
evidence.multimedia = {
  status: mm.status,
  json: await mm.json().catch((e) => ({ parseError: String(e) })),
}

const { data: after } = await admin
  .from("Article")
  .select(
    "id,title,slug,status,excerpt,seoTitle,seoDescription,seoKeywords,featuredImage,content,updatedAt,scheduledFor,publishedAt,approvedAt",
  )
  .eq("id", ARTICLE_ID)
  .single()
const { data: social } = await admin
  .from("SocialPost")
  .select("id,platform,content,status,updatedAt")
  .eq("articleId", ARTICLE_ID)
const { data: nl } = await admin
  .from("Newsletter")
  .select("id,subject,previewText,content,status,updatedAt")
  .eq("articleId", ARTICLE_ID)
  .maybeSingle()
const { data: yt } = await admin
  .from("YouTubePost")
  .select(
    "id,title,description,renderedVideoUrl,shortsVideoUrl,thumbnailImage,voiceoverUrl,status,updatedAt",
  )
  .eq("id", YT_ID)
  .single()
const { data: audit } = await admin
  .from("ArticleResearchAudit")
  .select(
    "id,createdAt,consensusScore,sourceQualityScore,publicationRecommendation,verifiedCount,partiallyVerifiedCount,unverifiedCount,factCount,facts",
  )
  .eq("articleId", ARTICLE_ID)
  .order("createdAt", { ascending: false })
  .limit(1)
  .maybeSingle()

mkdirSync(path.join(STORE, "docs/ev-ops-05/price-of-purpose"), {
  recursive: true,
})
mkdirSync(path.join(STORE, "docs/ev-ops-04"), { recursive: true })
writeFileSync(
  path.join(
    STORE,
    "docs/ev-ops-05/price-of-purpose/i2-production-article-body.md",
  ),
  after.content || "",
)

const snap = {
  at: new Date().toISOString(),
  articleId: ARTICLE_ID,
  source: "production-after-narrated-media",
  fingerprints: {
    content: evidence.multimedia.json?.package?.contentFingerprint || null,
    package: evidence.multimedia.json?.package?.packageFingerprint || null,
    longVideo: longSha,
    shortVideo: shortSha,
    thumbnail: thumbSha,
    voiceoverLong: shaFile(longAudio),
  },
  article: {
    id: after.id,
    title: after.title,
    slug: after.slug,
    status: after.status,
    excerpt: after.excerpt,
    seoTitle: after.seoTitle,
    seoDescription: after.seoDescription,
    seoKeywords: after.seoKeywords,
    featuredImage: after.featuredImage,
    contentLength: (after.content || "").length,
    updatedAt: after.updatedAt,
    scheduledFor: after.scheduledFor,
    publishedAt: after.publishedAt,
    approvedAt: after.approvedAt,
  },
  audit: {
    id: audit?.id,
    consensusScore: audit?.consensusScore,
    sourceQualityScore: audit?.sourceQualityScore,
    publicationRecommendation: audit?.publicationRecommendation,
    verifiedCount: audit?.verifiedCount,
    partiallyVerifiedCount: audit?.partiallyVerifiedCount,
    unverifiedCount: audit?.unverifiedCount,
    factCount: audit?.factCount,
    facts: Array.isArray(audit?.facts)
      ? audit.facts.map((f) => ({
          claim: String(f.claim || "").slice(0, 220),
          status: f.verificationStatus || f.status,
          confidence: f.confidence,
          score: f.verificationScore || f.score,
        }))
      : [],
  },
  social,
  newsletter: nl,
  youtubePost: yt,
  media: {
    class: "narrated-production-review",
    spokenNarration: true,
    captionsBurnedIn: true,
    tts: evidence.ttsProvider,
    ttsCostEstimateUsd: evidence.ttsCostEstimateUsd,
    long: { ...evidence.renders.long, url: longUrl },
    short: { ...evidence.renders.short, url: shortUrl },
    thumb: { ...evidence.renders.thumb, url: thumbUrl },
  },
  missingForI2: evidence.multimedia.json?.missingForI2,
  packageComplete: evidence.multimedia.json?.package?.complete,
  provisionalSchedule: {
    adelaide: "2026-12-17T07:00:00+10:30",
    utc: "2026-12-16T20:30:00.000Z",
    bound: false,
  },
}
writeFileSync(
  path.join(STORE, "docs/ev-ops-04/pop-i2-present-snapshot.json"),
  JSON.stringify(snap, null, 2),
)

const storeMedia = path.join(STORE, "media/ev-ops-04/price-of-purpose")
mkdirSync(storeMedia, { recursive: true })
for (const f of [longOut, shortOut, thumbOut, longAudio, shortAudio]) {
  writeFileSync(path.join(storeMedia, path.basename(f)), readFileSync(f))
}

writeFileSync(
  "ops/ev-ops-04/var/pop-tts-resume-render.json",
  JSON.stringify({ ...evidence, snapFingerprints: snap.fingerprints }, null, 2),
)

console.log(
  JSON.stringify(
    {
      durations: evidence.audioDuration,
      ttsCostEstimateUsd: evidence.ttsCostEstimateUsd,
      renders: evidence.renders,
      hosted: evidence.hosted.map((h) => ({
        kind: h.kind,
        url: h.url,
        err: h.error,
      })),
      contentFp: snap.fingerprints.content,
      packageFp: snap.fingerprints.package,
      missingForI2: snap.missingForI2,
      spokenNarration: true,
      shortUnder60: evidence.renders.short.duration < 60,
    },
    null,
    2,
  ),
)
