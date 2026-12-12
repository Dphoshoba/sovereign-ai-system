/**
 * Phase 2 PoP — gpt-image-2 teaching illustrations.
 * Hard ceiling USD $4 all-in including retries. No upload / I2.
 * Illustrations only — NOT historical photo evidence.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs"
import { createHash } from "node:crypto"
import path from "node:path"
import OpenAI from "openai"

const STORE =
  "C:/Users/David/AppData/Local/Cursor/AgentStores/cursor_agent_stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/files"
const OUT_DIR = path.join(
  STORE,
  "media/ev-ops-04/price-of-purpose/illustrations-v3",
)
const WORK = path.resolve("ops/ev-ops-04/var/pop-phase2-illustrations")
const CEILING_USD = 4.0
/** Conservative per-image estimate for 1536x1024 medium (+ text input buffer). */
const EST_MEDIUM_LANDSCAPE = 0.05
const EST_HIGH_LANDSCAPE = 0.18
/** OpenAI published list rates (image output) for ledger when usage tokens absent. */
const LIST = {
  "1536x1024": { low: 0.005, medium: 0.041, high: 0.165 },
  "1024x1024": { low: 0.006, medium: 0.053, high: 0.211 },
  "1024x1536": { low: 0.005, medium: 0.041, high: 0.165 },
}
const TEXT_IN_PER_M = 5.0
const IMAGE_OUT_PER_M = 30.0

mkdirSync(OUT_DIR, { recursive: true })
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

const env = { ...loadEnv(".env"), ...loadEnv(".env.local") }
if (!env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY missing")
const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY })

const STYLE =
  "Scripturally appropriate Christian teaching illustration, painterly cinematic still, " +
  "warm natural light, muted earth tones, dignified and reverent, no gore, no neon, no purple glow, " +
  "no treasure-chest cliché cartoon, no photoreal historical photograph claim, no text, no captions, " +
  "no watermarks, no logos, suitable for biblical discipleship teaching video. "

const SUBJECTS = [
  {
    id: "kingdom-treasure",
    file: "01-kingdom-treasure.png",
    prompt:
      STYLE +
      "Matthew 13 parable mood: a man in simple ancient Near Eastern clothing discovers a hidden treasure " +
      "in a sunlit field — joy of discovery, field and earth, soft golden hour, symbolic teaching art not literal archaeology.",
  },
  {
    id: "counting-the-cost",
    file: "02-counting-the-cost.png",
    prompt:
      STYLE +
      "Luke 14 counting the cost: a builder at an unfinished stone tower foundation at dusk, " +
      "sitting to plan, scaffolding and incomplete walls, contemplative wisdom before commitment, " +
      "atmospheric biblical teaching illustration.",
  },
  {
    id: "abraham",
    file: "03-abraham.png",
    prompt:
      STYLE +
      "Abraham answering the call to go: a solitary traveler leaving tents and kin toward an unknown horizon at dawn, " +
      "desert path, faith and obedience, Genesis 12 mood, illustrative not documentary photo.",
  },
  {
    id: "joseph",
    file: "04-joseph.png",
    prompt:
      STYLE +
      "Joseph choosing integrity under pressure: a young man turning away from a shadowed doorway in an Egyptian household interior, " +
      "refusal and moral courage, Genesis 39 mood, dignified teaching illustration not historical photograph.",
  },
  {
    id: "moses",
    file: "05-moses.png",
    prompt:
      STYLE +
      "Moses leaving Egypt's wealth: a man walking from ornate palace lights toward wilderness night under stars, " +
      "reproach of Christ greater than treasures of Egypt mood from Hebrews 11, illustrative teaching art.",
  },
  {
    id: "nehemiah",
    file: "06-nehemiah.png",
    prompt:
      STYLE +
      "Nehemiah staying on the wall: a determined builder on a city wall under repair at sunset, " +
      "refusing distraction, tools in hand, Nehemiah 6 stay-on-the-wall mood, cinematic teaching illustration.",
  },
  {
    id: "paul",
    file: "07-paul.png",
    prompt:
      STYLE +
      "Paul counting former gains as loss for Christ: a first-century teacher at a simple desk with scrolls set aside, " +
      "warm lamp light, surpassing worth of knowing Christ mood from Philippians 3, reverent teaching illustration.",
  },
  {
    id: "jesus-christ",
    file: "08-jesus-christ.png",
    prompt:
      STYLE +
      "Jesus Christ for the joy set before Him: respectful non-graphic depiction of the Saviour on the path of the cross, " +
      "hope and endurance, Hebrews 12:2 mood, no gore, no sensationalism, reverent Christian teaching illustration.",
  },
]

function costFromUsage(usage, size, quality) {
  if (usage && typeof usage === "object") {
    const tin = Number(usage.input_tokens || usage.prompt_tokens || 0)
    const tout = Number(usage.output_tokens || 0)
    // Prefer token accounting when present
    if (tin || tout) {
      return (tin / 1e6) * TEXT_IN_PER_M + (tout / 1e6) * IMAGE_OUT_PER_M
    }
  }
  const row = LIST[size] || LIST["1536x1024"]
  return row[quality] ?? row.medium
}

const ledger = {
  ceilingUsd: CEILING_USD,
  model: "gpt-image-2",
  quality: "medium",
  size: "1536x1024",
  spentUsd: 0,
  images: [],
  stoppedEarly: false,
  atAdelaide: new Date().toLocaleString("en-AU", {
    timeZone: "Australia/Adelaide",
    timeZoneName: "short",
  }),
  atIso: new Date().toISOString(),
}

const quality = "medium"
const size = "1536x1024"

for (const sub of SUBJECTS) {
  const remaining = CEILING_USD - ledger.spentUsd
  if (remaining < EST_MEDIUM_LANDSCAPE) {
    ledger.stoppedEarly = true
    ledger.stopReason = `Remaining $${remaining.toFixed(3)} < estimate $${EST_MEDIUM_LANDSCAPE}`
    console.error("STOP before overspend:", ledger.stopReason)
    break
  }

  const outPath = path.join(OUT_DIR, sub.file)
  if (existsSync(outPath) && process.env.POP_FORCE_REGEN !== "1") {
    const sha = createHash("sha256").update(readFileSync(outPath)).digest("hex")
    ledger.images.push({
      id: sub.id,
      path: outPath,
      sha256: sha,
      reused: true,
      costUsd: 0,
    })
    console.log(`REUSE ${sub.id}`)
    continue
  }

  console.log(`GEN ${sub.id} (spent $${ledger.spentUsd.toFixed(3)} / $${CEILING_USD})…`)
  let result
  try {
    result = await openai.images.generate({
      model: "gpt-image-2",
      prompt: sub.prompt,
      size,
      quality,
      n: 1,
    })
  } catch (err) {
    ledger.images.push({
      id: sub.id,
      error: String(err?.message || err),
      costUsd: 0,
    })
    console.error(`FAIL ${sub.id}:`, err?.message || err)
    continue
  }

  const b64 = result.data?.[0]?.b64_json
  if (!b64) {
    ledger.images.push({ id: sub.id, error: "no b64_json", costUsd: 0 })
    continue
  }

  const buf = Buffer.from(b64, "base64")
  writeFileSync(outPath, buf)
  const sha = createHash("sha256").update(buf).digest("hex")
  const cost = costFromUsage(result.usage, size, quality)

  if (ledger.spentUsd + cost > CEILING_USD + 0.001) {
    // Should not happen with pre-check; if list under-estimated, stop further gens
    ledger.spentUsd += cost
    ledger.images.push({
      id: sub.id,
      path: outPath,
      sha256: sha,
      costUsd: cost,
      usage: result.usage || null,
      note: "accepted but ceiling reached — no further generations",
    })
    ledger.stoppedEarly = true
    ledger.stopReason = `Post-gen spend $${ledger.spentUsd.toFixed(4)} hit ceiling`
    console.log(`OK ${sub.id} $${cost.toFixed(4)} — STOP further`)
    break
  }

  ledger.spentUsd += cost
  ledger.images.push({
    id: sub.id,
    path: outPath,
    sha256: sha,
    costUsd: cost,
    usage: result.usage || null,
    bytes: buf.length,
  })
  console.log(
    `OK ${sub.id} $${cost.toFixed(4)} · total $${ledger.spentUsd.toFixed(4)} · ${sha.slice(0, 12)}…`,
  )
}

ledger.okCount = ledger.images.filter((i) => i.sha256).length
ledger.failedCount = ledger.images.filter((i) => i.error).length
ledger.underCeiling = ledger.spentUsd <= CEILING_USD

const ledgerPath = path.join(WORK, "illustration-spend.json")
const storeLedger = path.join(
  STORE,
  "media/ev-ops-04/price-of-purpose/illustration-spend-v3.json",
)
writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2))
writeFileSync(storeLedger, JSON.stringify(ledger, null, 2))

console.log(
  JSON.stringify(
    {
      ok: ledger.okCount >= 8 && ledger.underCeiling,
      spentUsd: ledger.spentUsd,
      okCount: ledger.okCount,
      ledgerPath,
      storeLedger,
    },
    null,
    2,
  ),
)

if (ledger.okCount < 6) {
  process.exitCode = 2
}
