/**
 * Price of Purpose — reviewable YouTube media (no TTS, no upload).
 * Long-form + Shorts as on-screen text packages with soft sine bed.
 * Thumbnail via sharp. Uses ffmpeg-static + ffprobe-static.
 */
import { createHash } from "node:crypto"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { spawnSync } from "node:child_process"
import ffmpegPath from "ffmpeg-static"
import ffprobePath from "ffprobe-static"
import sharp from "sharp"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "../..")
const OUT_DIR = path.join(ROOT, "public", "youtube-worker-media", "price-of-purpose")
const STORE_MEDIA = path.join(
  process.env.USERPROFILE || process.env.HOME || "",
  "AppData",
  "Local",
  "Cursor",
  "AgentStores",
  "cursor_agent_stores",
  "bc-981b874d-c1e8-4d64-b551-e458f746e420",
  "files",
  "media",
  "ev-ops-04",
  "price-of-purpose",
)
const WORK = path.join(OUT_DIR, "_work")

const BRAND = "Echoes & Visions"
const SERIES = "Living a Life of Divine Purpose"
const TITLE = "The Price of Purpose"

/** Soft sine bed: quiet, non-TTS placeholder audio */
const SINE_FREQ = 196
const SINE_VOL = 0.035

function ensureDir(d) {
  mkdirSync(d, { recursive: true })
}

function sha256File(filePath) {
  const hash = createHash("sha256")
  hash.update(readFileSync(filePath))
  return hash.digest("hex")
}

function run(bin, args, label) {
  const r = spawnSync(bin, args, {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    windowsHide: true,
  })
  if (r.status !== 0) {
    const err = (r.stderr || r.stdout || "").slice(-4000)
    throw new Error(`${label} failed (exit ${r.status}): ${err}`)
  }
  return r
}

function probe(filePath) {
  const r = run(
    ffprobePath.path,
    [
      "-v",
      "quiet",
      "-print_format",
      "json",
      "-show_format",
      "-show_streams",
      filePath,
    ],
    `ffprobe ${path.basename(filePath)}`,
  )
  const j = JSON.parse(r.stdout)
  const v = (j.streams || []).find((s) => s.codec_type === "video")
  const a = (j.streams || []).find((s) => s.codec_type === "audio")
  return {
    durationSec: Number(j.format?.duration || v?.duration || 0),
    width: v?.width || null,
    height: v?.height || null,
    videoCodec: v?.codec_name || null,
    audioCodec: a?.codec_name || null,
    sizeBytes: Number(j.format?.size || 0),
  }
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function wrapLines(text, maxChars) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines = []
  let cur = ""
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (next.length > maxChars && cur) {
      lines.push(cur)
      cur = w
    } else {
      cur = next
    }
  }
  if (cur) lines.push(cur)
  return lines
}

/**
 * Atmosphere: warm dawn threshold — not purple, not cream-serif cliché.
 * Deep slate → amber rim light.
 */
function slideSvg({
  width,
  height,
  eyebrow,
  headline,
  bodyLines,
  footer,
  scriptureRef,
}) {
  const isVertical = height > width
  const padX = isVertical ? 72 : 96
  const titleSize = isVertical ? 56 : 48
  const bodySize = isVertical ? 34 : 28
  const eyebrowSize = isVertical ? 22 : 18
  const maxBody = isVertical ? 14 : 11

  const body = (bodyLines || []).slice(0, maxBody)
  const eyebrowY = isVertical ? 140 : 100
  const headLines = wrapLines(headline || "", isVertical ? 22 : 36)
  const bodyStart = eyebrowY + 40 + headLines.length * (titleSize + 10) + 36

  const headTspans = headLines
    .map((line, i) => {
      const yy = eyebrowY + 48 + i * (titleSize + 10)
      return `<text x="${padX}" y="${yy}" fill="#F7F1E8" font-family="Georgia, 'Times New Roman', serif" font-size="${titleSize}" font-weight="600">${escapeXml(line)}</text>`
    })
    .join("\n")

  const bodyTspans = body
    .map((line, i) => {
      const yy = bodyStart + i * (bodySize + 14)
      return `<text x="${padX}" y="${yy}" fill="#D9D2C5" font-family="Segoe UI, Calibri, sans-serif" font-size="${bodySize}">${escapeXml(line)}</text>`
    })
    .join("\n")

  const refBlock = scriptureRef
    ? `<text x="${padX}" y="${height - (isVertical ? 160 : 110)}" fill="#C4A574" font-family="Segoe UI, Calibri, sans-serif" font-size="${eyebrowSize}" letter-spacing="2">${escapeXml(scriptureRef)}</text>`
    : ""

  const footerY = height - (isVertical ? 90 : 56)
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A2433"/>
      <stop offset="45%" stop-color="#243447"/>
      <stop offset="100%" stop-color="#3A2E22"/>
    </linearGradient>
    <linearGradient id="rim" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#C4A574" stop-opacity="0.0"/>
      <stop offset="70%" stop-color="#C4A574" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#E8C99A" stop-opacity="0.22"/>
    </linearGradient>
    <radialGradient id="glow" cx="78%" cy="18%" r="45%">
      <stop offset="0%" stop-color="#E8C99A" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#E8C99A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect width="${width}" height="${height}" fill="url(#rim)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  <rect x="${padX}" y="${isVertical ? 100 : 72}" width="64" height="4" fill="#C4A574"/>
  <text x="${padX}" y="${eyebrowY}" fill="#C4A574" font-family="Segoe UI, Calibri, sans-serif" font-size="${eyebrowSize}" letter-spacing="3">${escapeXml((eyebrow || "").toUpperCase())}</text>
  ${headTspans}
  ${bodyTspans}
  ${refBlock}
  <text x="${padX}" y="${footerY}" fill="#8E97A4" font-family="Segoe UI, Calibri, sans-serif" font-size="${isVertical ? 22 : 16}">${escapeXml(footer || `${BRAND} · ${SERIES}`)}</text>
</svg>`
}

async function writeSlidePng(filePath, opts) {
  const svg = slideSvg(opts)
  await sharp(Buffer.from(svg)).png().toFile(filePath)
}

function encodeSlideVideo({ png, outMp4, durationSec, width, height }) {
  // Soft sine bed under still frame — reviewable package, not TTS.
  const filter = [
    `sine=frequency=${SINE_FREQ}:sample_rate=44100:duration=${durationSec}`,
    `volume=${SINE_VOL}`,
  ].join(",")
  run(
    ffmpegPath,
    [
      "-y",
      "-loop",
      "1",
      "-i",
      png,
      "-f",
      "lavfi",
      "-i",
      filter,
      "-c:v",
      "libx264",
      "-tune",
      "stillimage",
      "-pix_fmt",
      "yuv420p",
      "-r",
      "30",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-shortest",
      "-t",
      String(durationSec),
      "-vf",
      `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2`,
      "-movflags",
      "+faststart",
      outMp4,
    ],
    `encode ${path.basename(outMp4)}`,
  )
}

function concatVideos(parts, outFile) {
  const listPath = path.join(WORK, `concat-${path.basename(outFile)}.txt`)
  const lines = parts.map((p) => {
    const abs = path.resolve(p).replace(/\\/g, "/")
    return `file '${abs.replace(/'/g, "'\\''")}'`
  })
  writeFileSync(listPath, lines.join("\n"), "utf8")
  run(
    ffmpegPath,
    [
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listPath,
      "-c",
      "copy",
      "-movflags",
      "+faststart",
      outFile,
    ],
    `concat ${path.basename(outFile)}`,
  )
}

async function buildLongForm() {
  const W = 1920
  const H = 1080
  const scenes = [
    {
      id: "01-open",
      dur: 35,
      eyebrow: "Teaching",
      headline: "The Price of Purpose",
      body: [
        "Ordinary faithfulness teaches that small work matters.",
        "God-given vision lifts the horizon beyond the present.",
        "Then a deeper question arrives: what will this cost?",
        "",
        "Many want the language of calling without the weight",
        "of discipleship. Scripture will not grant that bargain.",
        "",
        "We refuse two counterfeits: ambition in religious clothes,",
        "and unnecessary harm baptised as holiness.",
      ],
      ref: "",
    },
    {
      id: "02-treasure",
      dur: 45,
      eyebrow: "Treasure and joy",
      headline: "The kingdom is treasure",
      body: [
        "The kingdom of heaven is like treasure hidden in a field,",
        "which a man found and covered up. Then in his joy he goes",
        "and sells all that he has and buys that field.",
        "",
        "Discovery comes first. Joy comes with it.",
        "Then surrender follows — because he found something better.",
        "",
        "If we preach sacrifice without treasure, grim religion.",
        "If we preach treasure without surrender, shallow enthusiasm.",
        "Jesus holds them together.",
      ],
      ref: "Matthew 13 · ESV",
    },
    {
      id: "03-count",
      dur: 50,
      eyebrow: "Count the cost",
      headline: "Sit down and calculate",
      body: [
        "Great crowds accompany Him. He turns with searching honesty.",
        "Whoever does not bear his own cross and come after Me",
        "cannot be My disciple.",
        "",
        "Which of you, desiring to build a tower, does not first",
        "sit down and count the cost? Counting the cost is not",
        "unbelief. In Luke 14 it is wisdom before commitment.",
        "",
        "Purpose under Christ is not impulse.",
        "It is considered allegiance.",
      ],
      ref: "Luke 14 · ESV",
    },
    {
      id: "04-deny",
      dur: 40,
      eyebrow: "Deny yourself",
      headline: "Cross and soul",
      body: [
        "If anyone would come after Me, let him deny himself",
        "and take up his cross and follow Me.",
        "",
        "Self-denial is not self-hatred. You are an image-bearer.",
        "The call is to refuse the self as final authority.",
        "",
        "What will it profit a man if he gains the whole world",
        "and forfeits his soul?",
        "",
        "Purposeful sacrifice is not unnecessary suffering.",
      ],
      ref: "Matthew 16 · ESV",
    },
    {
      id: "05-romans",
      dur: 40,
      eyebrow: "Living sacrifice",
      headline: "Present your bodies",
      body: [
        "By the mercies of God, present your bodies as a living",
        "sacrifice, holy and acceptable to God — your spiritual worship.",
        "",
        "Do not be conformed to this world, but be transformed",
        "by the renewal of your mind.",
        "",
        "Worship is not only song. It is surrendered personhood.",
        "Purpose that costs nothing rarely transforms anyone.",
        "Sacrifice without wisdom can deform everyone.",
      ],
      ref: "Romans 12 · ESV",
    },
    {
      id: "06-philippians",
      dur: 35,
      eyebrow: "Surpassing worth",
      headline: "Knowing Christ",
      body: [
        "Whatever gain I had, I counted as loss for the sake of Christ.",
        "I count everything as loss because of the surpassing worth",
        "of knowing Christ Jesus my Lord.",
        "",
        "The centre is not loss for its own sake.",
        "The centre is knowing Christ.",
        "Surpassing worth explains the surrender.",
      ],
      ref: "Philippians 3 · ESV",
    },
    {
      id: "07-witnesses",
      dur: 45,
      eyebrow: "Witnesses",
      headline: "Abraham → Jesus",
      body: [
        "Abram went — the call is God’s before the journey is his.",
        "Joseph refuses the shortcut: How then can I sin against God?",
        "Moses considered the reproach of Christ greater wealth",
        "than the treasures of Egypt.",
        "Nehemiah: I am doing a great work and I cannot come down.",
        "",
        "And Jesus — for the joy set before Him — endured the cross.",
        "The joy did not cancel the cross. It carried Him through it.",
      ],
      ref: "Hebrews 12 · Genesis · Exodus · Nehemiah",
    },
    {
      id: "08-distinctions",
      dur: 35,
      eyebrow: "Hold without blur",
      headline: "Three distinctions",
      body: [
        "Biblical revelation ≠ personal ambition",
        "Purposeful sacrifice ≠ unnecessary suffering",
        "Spiritual discipline ≠ unhealthy deprivation",
        "",
        "Revelation → vision → conviction → sacrifice",
        "→ discipline → perseverance.",
        "Christ and His Kingdom remain the treasure.",
      ],
      ref: "",
    },
    {
      id: "09-close",
      dur: 45,
      eyebrow: "This week",
      headline: "Practices and close",
      body: [
        "Name the treasure. Count one real cost — honestly.",
        "Refuse a false trade: gain the world, lose the soul.",
        "Present the day as living sacrifice.",
        "Refuse one shortcut. Stay on one wall.",
        "Train one habit that serves clarity.",
        "",
        "Ask: What am I unwilling to surrender — and why?",
        "Write: For Jesus’ sake, the next costly obedience is ____.",
        "",
        "That is the price of purpose. Discipleship — counted,",
        "discerning, joyful where the Kingdom is treasure.",
      ],
      ref: `${BRAND} · ${SERIES}`,
    },
  ]

  const parts = []
  for (const s of scenes) {
    const png = path.join(WORK, `long-${s.id}.png`)
    const mp4 = path.join(WORK, `long-${s.id}.mp4`)
    const bodyLines = s.body.flatMap((line) =>
      line === "" ? [""] : wrapLines(line, 58),
    )
    await writeSlidePng(png, {
      width: W,
      height: H,
      eyebrow: s.eyebrow,
      headline: s.headline,
      bodyLines,
      scriptureRef: s.ref,
      footer: `${BRAND} · ${TITLE}`,
    })
    encodeSlideVideo({
      png,
      outMp4: mp4,
      durationSec: s.dur,
      width: W,
      height: H,
    })
    parts.push(mp4)
  }

  const out = path.join(OUT_DIR, "price-of-purpose-longform.mp4")
  concatVideos(parts, out)
  return { out, scenes: scenes.map((s) => ({ id: s.id, dur: s.dur })) }
}

async function buildShort() {
  const W = 1080
  const H = 1920
  const scenes = [
    {
      id: "s01",
      dur: 8,
      eyebrow: "Short",
      headline: "Treasure and cost",
      body: [
        "Jesus spoke of treasure found with joy —",
        "and of counting the cost before we follow Him.",
      ],
      ref: "",
    },
    {
      id: "s02",
      dur: 17,
      eyebrow: "Matthew 13",
      headline: "Hidden treasure",
      body: [
        "The kingdom of heaven is like treasure",
        "hidden in a field. A man finds it, and",
        "in his joy he sells all that he has",
        "and buys that field.",
        "",
        "Cost makes sense when the Kingdom",
        "is treasure.",
      ],
      ref: "Matthew 13 · ESV",
    },
    {
      id: "s03",
      dur: 18,
      eyebrow: "Luke 14",
      headline: "Count first",
      body: [
        "Counting the cost is not a lack of faith.",
        "In Luke fourteen, Jesus tells would-be",
        "disciples to sit down and calculate",
        "before they claim the name.",
      ],
      ref: "Luke 14 · ESV",
    },
    {
      id: "s04",
      dur: 12,
      eyebrow: "Echoes & Visions",
      headline: "The Price of Purpose",
      body: [
        "Do not baptise ambition as calling.",
        "Do not chase unnecessary harm.",
        "Follow Jesus — because knowing Him",
        "is of surpassing worth.",
      ],
      ref: SERIES,
    },
  ]

  const parts = []
  for (const s of scenes) {
    const png = path.join(WORK, `short-${s.id}.png`)
    const mp4 = path.join(WORK, `short-${s.id}.mp4`)
    const bodyLines = s.body.flatMap((line) =>
      line === "" ? [""] : wrapLines(line, 28),
    )
    await writeSlidePng(png, {
      width: W,
      height: H,
      eyebrow: s.eyebrow,
      headline: s.headline,
      bodyLines,
      scriptureRef: s.ref,
      footer: `${BRAND} · ${TITLE}`,
    })
    encodeSlideVideo({
      png,
      outMp4: mp4,
      durationSec: s.dur,
      width: W,
      height: H,
    })
    parts.push(mp4)
  }

  const out = path.join(OUT_DIR, "price-of-purpose-short.mp4")
  concatVideos(parts, out)
  return { out, scenes: scenes.map((s) => ({ id: s.id, dur: s.dur })) }
}

async function buildThumbnail() {
  const W = 1280
  const H = 720
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#15202B"/>
      <stop offset="55%" stop-color="#2A3340"/>
      <stop offset="100%" stop-color="#4A3524"/>
    </linearGradient>
    <radialGradient id="dawn" cx="82%" cy="22%" r="50%">
      <stop offset="0%" stop-color="#E8C99A" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#E8C99A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#dawn)"/>
  <!-- threshold / unfinished wall silhouette suggestion -->
  <rect x="0" y="520" width="${W}" height="200" fill="#0E141C" opacity="0.55"/>
  <path d="M 180 520 L 180 360 L 320 360 L 320 520 Z" fill="#0E141C" opacity="0.7"/>
  <path d="M 320 420 L 420 420 L 420 520 L 320 520 Z" fill="#0E141C" opacity="0.45"/>
  <circle cx="980" cy="160" r="48" fill="#E8C99A" opacity="0.35"/>
  <text x="72" y="250" fill="#C4A574" font-family="Segoe UI, Calibri, sans-serif" font-size="28" letter-spacing="6">ECHOES &amp; VISIONS</text>
  <text x="72" y="360" fill="#F7F1E8" font-family="Georgia, 'Times New Roman', serif" font-size="92" font-weight="700">COUNT THE COST</text>
  <text x="72" y="430" fill="#D9D2C5" font-family="Segoe UI, Calibri, sans-serif" font-size="32">The Price of Purpose · Kingdom Treasure</text>
</svg>`
  const out = path.join(OUT_DIR, "price-of-purpose-thumbnail.jpg")
  await sharp(Buffer.from(svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(out)
  return out
}

function writeManifest(assets) {
  const manifest = {
    package: "price-of-purpose-youtube-review",
    createdAt: new Date().toISOString(),
    audioNote:
      "NON-TTS on-screen text package. Soft sine bed only. Paid generation not approved; YouTube OAuth invalid_grant blocks channel confirm. No upload performed.",
    constraints: {
      noPaidApis: true,
      noTts: true,
      noYoutubeUpload: true,
      noProductionDb: true,
      ffmpeg: ffmpegPath,
      ffprobe: ffprobePath.path,
    },
    assets,
  }
  const jsonPath = path.join(OUT_DIR, "sha256-manifest.json")
  writeFileSync(jsonPath, JSON.stringify(manifest, null, 2), "utf8")

  const lines = [
    "# Price of Purpose — YouTube review media SHA-256",
    `# ${manifest.createdAt}`,
    `# ${manifest.audioNote}`,
    "",
  ]
  for (const a of assets) {
    lines.push(`${a.sha256}  ${a.fileName}`)
    lines.push(
      `  ${a.kind}  ${a.width || "?"}x${a.height || "?"}  ${a.durationSec?.toFixed?.(3) ?? "n/a"}s  ${a.sizeBytes} bytes`,
    )
  }
  lines.push("")
  const txtPath = path.join(OUT_DIR, "sha256-manifest.txt")
  writeFileSync(txtPath, lines.join("\n"), "utf8")
  return { jsonPath, txtPath, manifest }
}

function copyToStore(files) {
  ensureDir(STORE_MEDIA)
  const copied = []
  for (const f of files) {
    const dest = path.join(STORE_MEDIA, path.basename(f))
    copyFileSync(f, dest)
    copied.push(dest)
  }
  return copied
}

async function main() {
  if (!ffmpegPath || !existsSync(ffmpegPath)) {
    throw new Error("ffmpeg-static binary missing")
  }
  if (!ffprobePath?.path || !existsSync(ffprobePath.path)) {
    throw new Error("ffprobe-static binary missing")
  }

  ensureDir(OUT_DIR)
  ensureDir(WORK)

  console.log("OUT_DIR", OUT_DIR)
  console.log("WORK", WORK)
  console.log("STORE_MEDIA", STORE_MEDIA)

  const long = await buildLongForm()
  const short = await buildShort()
  const thumb = await buildThumbnail()

  const longMeta = probe(long.out)
  const shortMeta = probe(short.out)
  const thumbMeta = await sharp(thumb).metadata()

  if (shortMeta.durationSec >= 60) {
    throw new Error(`Short must be under 60s; got ${shortMeta.durationSec}`)
  }
  if (shortMeta.width !== 1080 || shortMeta.height !== 1920) {
    throw new Error(
      `Short must be 1080x1920; got ${shortMeta.width}x${shortMeta.height}`,
    )
  }
  if (thumbMeta.width !== 1280 || thumbMeta.height !== 720) {
    throw new Error(
      `Thumbnail must be 1280x720; got ${thumbMeta.width}x${thumbMeta.height}`,
    )
  }
  if (longMeta.durationSec < 180 || longMeta.durationSec > 480) {
    console.warn(
      `Long-form duration ${longMeta.durationSec}s outside 3–8 min target (still emitting).`,
    )
  }

  const assets = [
    {
      kind: "longform",
      fileName: path.basename(long.out),
      absolutePath: long.out,
      sha256: sha256File(long.out),
      durationSec: longMeta.durationSec,
      width: longMeta.width,
      height: longMeta.height,
      sizeBytes: longMeta.sizeBytes,
      videoCodec: longMeta.videoCodec,
      audioCodec: longMeta.audioCodec,
      audio: "soft-sine-bed-non-tts",
      scenes: long.scenes,
    },
    {
      kind: "short",
      fileName: path.basename(short.out),
      absolutePath: short.out,
      sha256: sha256File(short.out),
      durationSec: shortMeta.durationSec,
      width: shortMeta.width,
      height: shortMeta.height,
      sizeBytes: shortMeta.sizeBytes,
      videoCodec: shortMeta.videoCodec,
      audioCodec: shortMeta.audioCodec,
      audio: "soft-sine-bed-non-tts",
      scenes: short.scenes,
    },
    {
      kind: "thumbnail",
      fileName: path.basename(thumb),
      absolutePath: thumb,
      sha256: sha256File(thumb),
      durationSec: null,
      width: thumbMeta.width,
      height: thumbMeta.height,
      sizeBytes: readFileSync(thumb).byteLength,
      text: "COUNT THE COST",
    },
  ]

  const { jsonPath, txtPath, manifest } = writeManifest(assets)
  const storeCopies = copyToStore([
    long.out,
    short.out,
    thumb,
    jsonPath,
    txtPath,
  ])

  const summary = {
    ok: true,
    note: manifest.audioNote,
    outDir: OUT_DIR,
    storeMediaDir: STORE_MEDIA,
    assets,
    manifests: { jsonPath, txtPath },
    storeCopies,
  }
  const summaryPath = path.join(OUT_DIR, "render-summary.json")
  writeFileSync(summaryPath, JSON.stringify(summary, null, 2), "utf8")
  copyFileSync(summaryPath, path.join(STORE_MEDIA, "render-summary.json"))

  console.log(JSON.stringify(summary, null, 2))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
