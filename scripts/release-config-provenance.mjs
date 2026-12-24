/**
 * Deterministic vercel.json provenance for release builds.
 * Byte-level source integrity stays authoritative.
 * No verified Vercel transformation is allowed to replace the approved digest.
 * Diagnostics never include file contents, credentials, or environment values.
 */
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

export const AUTHORISED_VERCEL_JSON_SHA256 =
  "aa42decb050d83c68e5df4a61b2b3ea84935b558c7f69a00d1487540429a4696"
export const AUTHORISED_VERCEL_JSON_SIZE = 194

export const AUTHORISED_CRONS = [
  { path: "/api/cron/run-pipeline", schedule: "0 0 * * *" },
  { path: "/api/cron/publish-scheduled", schedule: "*/15 * * * *" },
]

export const AUTHORISED_VERCEL_CONFIG = {
  crons: AUTHORISED_CRONS.map((entry) => ({ path: entry.path, schedule: entry.schedule })),
}

const ALLOWED_TOP_LEVEL = new Set(["crons"])
const ALLOWED_CRON_KEYS = new Set(["path", "schedule"])

export function sha256Bytes(bytes) {
  return createHash("sha256").update(bytes).digest("hex")
}

export function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(",")}]`
  if (value && typeof value === "object") {
    const keys = Object.keys(value).sort()
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`
  }
  return JSON.stringify(value)
}

function propertyPaths(value, prefix = "") {
  if (Array.isArray(value)) {
    const paths = prefix ? [prefix] : []
    value.forEach((item, index) => {
      paths.push(...propertyPaths(item, `${prefix}[${index}]`))
    })
    return paths
  }
  if (value && typeof value === "object") {
    const paths = prefix ? [prefix] : []
    for (const key of Object.keys(value).sort()) {
      const next = prefix ? `${prefix}.${key}` : key
      paths.push(...propertyPaths(value[key], next))
    }
    return paths
  }
  return prefix ? [prefix] : []
}

export function diffJsonPropertyPaths(expected, observed) {
  const expectedPaths = new Set(propertyPaths(expected))
  const observedPaths = new Set(propertyPaths(observed))
  const added = [...observedPaths].filter((item) => !expectedPaths.has(item)).sort()
  const removed = [...expectedPaths].filter((item) => !observedPaths.has(item)).sort()
  const modified = [...expectedPaths]
    .filter((item) => observedPaths.has(item))
    .filter((item) => {
      const left = readPath(expected, item)
      const right = readPath(observed, item)
      if (left && typeof left === "object") return false
      return canonicalJson(left) !== canonicalJson(right)
    })
    .sort()
  return { added, removed, modified }
}

function readPath(value, propertyPath) {
  const tokens = propertyPath.replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean)
  let current = value
  for (const token of tokens) {
    if (current == null) return undefined
    current = current[token]
  }
  return current
}

export function parseJsonBytes(bytes) {
  try {
    const text = Buffer.from(bytes).toString("utf8")
    return { ok: true, value: JSON.parse(text) }
  } catch {
    return { ok: false, value: null }
  }
}

export function inspectCronIntegrity(config) {
  const result = {
    ok: false,
    missing: [],
    extra: [],
    duplicate: [],
    scheduleMismatch: [],
    routeMismatch: [],
  }
  if (!config || typeof config !== "object" || Array.isArray(config) || !Array.isArray(config.crons)) {
    result.missing = AUTHORISED_CRONS.map((entry) => entry.path).sort()
    return result
  }
  const seen = new Map()
  for (const entry of config.crons) {
    const route = entry && typeof entry === "object" ? String(entry.path || "") : ""
    if (!route) {
      result.routeMismatch.push("UNNAMED_CRON_ROUTE")
      continue
    }
    seen.set(route, (seen.get(route) || 0) + 1)
  }
  for (const [route, count] of seen) {
    if (count > 1) result.duplicate.push(route)
  }
  const authorised = new Map(AUTHORISED_CRONS.map((entry) => [entry.path, entry.schedule]))
  for (const entry of AUTHORISED_CRONS) {
    const found = config.crons.find((item) => item && item.path === entry.path)
    if (!found) {
      result.missing.push(entry.path)
      continue
    }
    if (found.schedule !== entry.schedule) result.scheduleMismatch.push(entry.path)
  }
  for (const entry of config.crons) {
    const route = entry && typeof entry === "object" ? String(entry.path || "") : ""
    if (route && !authorised.has(route)) result.extra.push(route)
  }
  result.missing.sort()
  result.extra.sort()
  result.duplicate.sort()
  result.scheduleMismatch.sort()
  result.routeMismatch.sort()
  result.ok =
    result.missing.length === 0 &&
    result.extra.length === 0 &&
    result.duplicate.length === 0 &&
    result.scheduleMismatch.length === 0 &&
    result.routeMismatch.length === 0 &&
    config.crons.length === AUTHORISED_CRONS.length
  return result
}

export function validateAuthorisedVercelConfig(config) {
  const issues = []
  if (!config || typeof config !== "object" || Array.isArray(config)) {
    return { ok: false, issues: ["CONFIG_NOT_OBJECT"], cronIntegrity: inspectCronIntegrity(null) }
  }
  for (const key of Object.keys(config)) {
    if (!ALLOWED_TOP_LEVEL.has(key)) issues.push(`UNEXPECTED_PROPERTY:${key}`)
  }
  if (!Array.isArray(config.crons)) issues.push("CRONS_MISSING")
  else {
    config.crons.forEach((entry, index) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        issues.push(`CRON_NOT_OBJECT:${index}`)
        return
      }
      for (const key of Object.keys(entry)) {
        if (!ALLOWED_CRON_KEYS.has(key)) issues.push(`UNEXPECTED_CRON_PROPERTY:${index}.${key}`)
      }
    })
  }
  const cronIntegrity = inspectCronIntegrity(config)
  if (!cronIntegrity.ok) issues.push("CRON_INTEGRITY_FAILED")
  if (canonicalJson(config) !== canonicalJson(AUTHORISED_VERCEL_CONFIG)) {
    issues.push("SEMANTIC_CONFIG_MISMATCH")
  }
  return { ok: issues.length === 0, issues, cronIntegrity }
}

export function shouldEnforceAuthorisedContract(expectedSha256, observedConfig) {
  if (expectedSha256 === AUTHORISED_VERCEL_JSON_SHA256) return true
  return Boolean(observedConfig && typeof observedConfig === "object" && Array.isArray(observedConfig.crons))
}

export function buildVercelConfigDiagnostic({
  expectedSha256 = null,
  expectedSize = null,
  observedBytes = null,
  expectedConfig = AUTHORISED_VERCEL_CONFIG,
} = {}) {
  const observedPresent = observedBytes != null
  const observed = observedPresent ? Buffer.from(observedBytes) : null
  const parsed = observed ? parseJsonBytes(observed) : { ok: false, value: null }
  const semanticEquality =
    parsed.ok && expectedConfig != null && canonicalJson(parsed.value) === canonicalJson(expectedConfig)
  const paths = parsed.ok
    ? diffJsonPropertyPaths(expectedConfig, parsed.value)
    : { added: [], removed: propertyPaths(expectedConfig), modified: [] }
  const cronIntegrity = inspectCronIntegrity(parsed.ok ? parsed.value : null)
  return {
    path: "vercel.json",
    expectedSize: expectedSize == null ? null : Number(expectedSize),
    observedSize: observed ? observed.length : null,
    expectedSha256: expectedSha256 || null,
    observedSha256: observed ? sha256Bytes(observed) : null,
    jsonParseSuccess: parsed.ok,
    semanticEquality,
    addedPropertyPaths: paths.added,
    removedPropertyPaths: paths.removed,
    modifiedPropertyPaths: paths.modified,
    cronIntegrity: {
      ok: cronIntegrity.ok,
      missing: cronIntegrity.missing,
      extra: cronIntegrity.extra,
      duplicate: cronIntegrity.duplicate,
      scheduleMismatch: cronIntegrity.scheduleMismatch,
      routeMismatch: cronIntegrity.routeMismatch,
    },
  }
}

export function formatConfigDiagnostic(diagnostic) {
  return `[release-config] diagnostic ${JSON.stringify(diagnostic)}`
}

export function readVercelJsonBytes(root) {
  const filePath = path.join(root, "vercel.json")
  if (!existsSync(filePath)) return null
  return readFileSync(filePath)
}

export function inspectCheckoutVercelConfig(root, expectedFile = null) {
  const observedBytes = readVercelJsonBytes(root)
  const diagnostic = buildVercelConfigDiagnostic({
    expectedSha256: expectedFile?.sha256 || AUTHORISED_VERCEL_JSON_SHA256,
    expectedSize: expectedFile?.size ?? AUTHORISED_VERCEL_JSON_SIZE,
    observedBytes,
  })
  const parsed = observedBytes ? parseJsonBytes(observedBytes) : { ok: false, value: null }
  const enforce = shouldEnforceAuthorisedContract(expectedFile?.sha256, parsed.ok ? parsed.value : null)
  const validation = parsed.ok
    ? validateAuthorisedVercelConfig(parsed.value)
    : { ok: false, issues: ["JSON_PARSE_FAILED"], cronIntegrity: inspectCronIntegrity(null) }
  return {
    enforce,
    present: observedBytes != null,
    byteMatch:
      observedBytes != null &&
      diagnostic.observedSha256 === diagnostic.expectedSha256 &&
      diagnostic.observedSize === diagnostic.expectedSize,
    validation,
    diagnostic,
  }
}
