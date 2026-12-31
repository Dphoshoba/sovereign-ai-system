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
  "7f52e34c114b7d70586e3f7b297698e07566b80b2a999e58f7dd6a114f22f01f"
export const AUTHORISED_VERCEL_JSON_SIZE = 253

/** Cron-only bytes authorised before the Production ignoreCommand reconciliation. Historical evidence only. */
export const HISTORICAL_CRON_ONLY_VERCEL_JSON_SHA256 =
  "aa42decb050d83c68e5df4a61b2b3ea84935b558c7f69a00d1487540429a4696"
export const HISTORICAL_CRON_ONLY_VERCEL_JSON_SIZE = 194
export const HISTORICAL_CRON_ONLY_VERCEL_JSON_BYTES = Buffer.from(
  '{\n  "crons": [\n    {\n      "path": "/api/cron/run-pipeline",\n      "schedule": "0 0 * * *"\n    },\n    {\n      "path": "/api/cron/publish-scheduled",\n      "schedule": "*/15 * * * *"\n    }\n  ]\n}\n',
)

/** Observed R4 and R5.2 Vercel build bytes. Exact representation required by the Preview exception. */
export const HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256 =
  "3f6c1a70a1a4224cd83f6b32143d13d7f8ddf3dcf59ccbdb305956d4f60d8778"
export const HISTORICAL_FAILED_BUILD_VERCEL_JSON_SIZE = 178
export const APPROVED_CHECKOUT_SOURCE_DIGEST =
  "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441"
export const OBSERVED_HOSTED_SOURCE_DIGEST =
  "1e498bc2e3156f4924c0c77ddf9cee03eb9df971962b85a1c6af7daef5bda265"
export const APPROVED_SOURCE_FILE_COUNT = 2654
export const TRANSFORMATION_ACCEPTANCE = "NOT_ESTABLISHED"
export const WRITING_COMPONENT = "NOT_ESTABLISHED"
export const TRANSFORMATION_STAGE = "NOT_ESTABLISHED"
export const PROPOSED_CONTRACT_ADOPTION = "DIRECTOR_APPROVED_PREVIEW_ONLY"
export const PREVIEW_EXCEPTION_ID = "EV-OPS-08E-R8-PREVIEW-CONFIG-EXCEPTION"
export const PREVIEW_EXCEPTION_SCOPE = "CONTROLLED_PREVIEW_ONLY"
export const AUTHORISED_PREVIEW_PROJECT_ID = "prj_ogfO2yCJl7motADB98mCobU2Aviq"
export const AUTHORISED_PREVIEW_PROJECT_NAME = "sovereign-ai-executive"
export const HISTORICAL_SERIALIZER_FINGERPRINT = "COMPACT_JSON_APPEND_NAME_VERSION_LF"

/**
 * Exact reconstructed historical document. The clean checkout must not contain
 * these bytes. The release gate accepts them only under the Preview exception.
 */
export const HISTORICAL_FAILED_BUILD_VERCEL_JSON_BYTES = Buffer.from(
  '{"crons":[{"path":"/api/cron/run-pipeline","schedule":"0 0 * * *"},{"path":"/api/cron/publish-scheduled","schedule":"*/15 * * * *"}],"name":"sovereign-ai-executive","version":2}\n',
)

export const AUTHORISED_CRONS = [
  { path: "/api/cron/run-pipeline", schedule: "0 0 * * *" },
  { path: "/api/cron/publish-scheduled", schedule: "*/15 * * * *" },
]

export const AUTHORISED_IGNORE_COMMAND = "node scripts/vercel-ignore-build.mjs"

export const AUTHORISED_VERCEL_CONFIG = {
  crons: AUTHORISED_CRONS.map((entry) => ({ path: entry.path, schedule: entry.schedule })),
  ignoreCommand: AUTHORISED_IGNORE_COMMAND,
}

const ALLOWED_TOP_LEVEL = new Set(["crons", "ignoreCommand"])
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

/**
 * Detect duplicate object keys in raw JSON text.
 * JSON.parse keeps the last duplicate and cannot be used for this check.
 * Returns property paths only. Does not return values.
 */
export function findDuplicateJsonPropertyPaths(bytes) {
  const text = Buffer.from(bytes).toString("utf8")
  const duplicates = []
  let index = 0

  function peek() {
    return text[index]
  }

  function skipWhitespace() {
    while (index < text.length && /\s/.test(text[index])) index += 1
  }

  function parseString() {
    if (peek() !== '"') throw new Error("JSON_STRING_EXPECTED")
    index += 1
    let value = ""
    while (index < text.length) {
      const char = text[index]
      index += 1
      if (char === '"') return value
      if (char === "\\") {
        const escaped = text[index]
        index += 1
        value += escaped === undefined ? "" : escaped
        continue
      }
      value += char
    }
    throw new Error("JSON_STRING_UNTERMINATED")
  }

  function parseValue(prefix) {
    skipWhitespace()
    const char = peek()
    if (char === "{") return parseObject(prefix)
    if (char === "[") return parseArray(prefix)
    if (char === '"') {
      parseString()
      return
    }
    if (char === "-" || (char >= "0" && char <= "9") || char === "t" || char === "f" || char === "n") {
      while (index < text.length && /[0-9a-zA-Z+.\-]/.test(text[index])) index += 1
      return
    }
    throw new Error("JSON_VALUE_EXPECTED")
  }

  function parseObject(prefix) {
    index += 1
    skipWhitespace()
    const seen = new Set()
    if (peek() === "}") {
      index += 1
      return
    }
    while (index < text.length) {
      skipWhitespace()
      const key = parseString()
      const path = prefix ? `${prefix}.${key}` : key
      if (seen.has(key)) duplicates.push(path)
      seen.add(key)
      skipWhitespace()
      if (peek() !== ":") throw new Error("JSON_COLON_EXPECTED")
      index += 1
      parseValue(path)
      skipWhitespace()
      if (peek() === ",") {
        index += 1
        continue
      }
      if (peek() === "}") {
        index += 1
        return
      }
      throw new Error("JSON_OBJECT_END_EXPECTED")
    }
    throw new Error("JSON_OBJECT_UNTERMINATED")
  }

  function parseArray(prefix) {
    index += 1
    skipWhitespace()
    let item = 0
    if (peek() === "]") {
      index += 1
      return
    }
    while (index < text.length) {
      parseValue(`${prefix}[${item}]`)
      item += 1
      skipWhitespace()
      if (peek() === ",") {
        index += 1
        continue
      }
      if (peek() === "]") {
        index += 1
        return
      }
      throw new Error("JSON_ARRAY_END_EXPECTED")
    }
    throw new Error("JSON_ARRAY_UNTERMINATED")
  }

  try {
    parseValue("")
    skipWhitespace()
    if (index !== text.length) return { ok: false, duplicates: [] }
    return { ok: true, duplicates: [...new Set(duplicates)].sort() }
  } catch {
    return { ok: false, duplicates: [] }
  }
}

export function classifyObservedVercelJsonBytes(observedSha256, observedSize) {
  if (
    observedSha256 === AUTHORISED_VERCEL_JSON_SHA256 &&
    Number(observedSize) === AUTHORISED_VERCEL_JSON_SIZE
  ) {
    return "AUTHORISED"
  }
  if (
    observedSha256 === HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256 &&
    Number(observedSize) === HISTORICAL_FAILED_BUILD_VERCEL_JSON_SIZE
  ) {
    return "HISTORICAL_FAILED_BUILD_BYTES"
  }
  if (observedSha256) return "OTHER"
  return "UNOBSERVED"
}

export function reconstructCompactAppendNameVersion(authorisedBytes) {
  const parsed = parseJsonBytes(authorisedBytes)
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object" || Array.isArray(parsed.value)) {
    return null
  }
  const next = { ...parsed.value, name: "sovereign-ai-executive", version: 2 }
  return Buffer.from(`${JSON.stringify(next)}\n`)
}

export function classifySerializerFingerprint(observedBytes) {
  if (observedBytes == null) return "UNOBSERVED"
  const observed = Buffer.from(observedBytes)
  const observedSha256 = sha256Bytes(observed)
  if (
    observedSha256 === AUTHORISED_VERCEL_JSON_SHA256 &&
    observed.length === AUTHORISED_VERCEL_JSON_SIZE
  ) {
    return "AUTHORISED_BYTES"
  }
  if (
    observedSha256 === HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256 &&
    observed.length === HISTORICAL_FAILED_BUILD_VERCEL_JSON_SIZE &&
    observed.equals(HISTORICAL_FAILED_BUILD_VERCEL_JSON_BYTES)
  ) {
    return HISTORICAL_SERIALIZER_FINGERPRINT
  }
  return "OTHER"
}

/**
 * Independently specified effective-configuration contract.
 * Byte match alone does not pass the release gate.
 * Acceptance requires the Director-approved Preview exception context.
 */
export function evaluateProposedEffectiveConfigContract(observedBytes) {
  const result = {
    adoption: PROPOSED_CONTRACT_ADOPTION,
    acceptedByReleaseGate: false,
    match: "UNOBSERVED",
    reason: "BYTES_UNOBSERVED",
  }
  if (observedBytes == null) return result
  const observed = Buffer.from(observedBytes)
  const serializer = classifySerializerFingerprint(observed)
  if (serializer === "AUTHORISED_BYTES") {
    result.match = "AUTHORISED_BYTES"
    result.reason = "CHECKOUT_BYTES_MATCH_APPROVED_FINGERPRINT"
    return result
  }
  if (serializer !== HISTORICAL_SERIALIZER_FINGERPRINT) {
    result.match = "REJECTED"
    result.reason = "BYTES_ARE_NOT_THE_SPECIFIED_DOCUMENT"
    return result
  }
  const parsed = parseJsonBytes(observed)
  const duplicates = parsed.ok ? findDuplicateJsonPropertyPaths(observed) : { ok: false, duplicates: ["UNPARSEABLE"] }
  if (!parsed.ok || duplicates.duplicates.length > 0) {
    result.match = "REJECTED"
    result.reason = "PARSE_OR_DUPLICATE_PROPERTY"
    return result
  }
  const keys = Object.keys(parsed.value)
  if (keys.join(",") !== "crons,name,version") {
    result.match = "REJECTED"
    result.reason = "UNEXPECTED_PROPERTY_OR_KEY_ORDER"
    return result
  }
  if (parsed.value.name !== "sovereign-ai-executive" || parsed.value.version !== 2 || typeof parsed.value.version !== "number") {
    result.match = "REJECTED"
    result.reason = "NAME_OR_VERSION_MISMATCH"
    return result
  }
  const cronIntegrity = inspectCronIntegrity(parsed.value)
  if (!cronIntegrity.ok) {
    result.match = "REJECTED"
    result.reason = "CRON_INTEGRITY_FAILED"
    return result
  }
  result.match = "SPECIFIED_HISTORICAL_DOCUMENT"
  result.reason = "EXACT_SPECIFIED_BYTES_PREVIEW_CONTEXT_REQUIRED"
  return result
}

function envText(env, key) {
  const value = env?.[key]
  return typeof value === "string" ? value.trim() : ""
}

export function evaluatePreviewExceptionContext(env = process.env) {
  const vercelEnv = envText(env, "VERCEL_ENV")
  const targetEnv = envText(env, "VERCEL_TARGET_ENV")
  const projectId = envText(env, "VERCEL_PROJECT_ID")
  const projectName = envText(env, "VERCEL_PROJECT_NAME")
  const result = {
    authorised: false,
    previewContext: "MISSING",
    projectContext: "MISSING",
    reason: "PREVIEW_CONTEXT_MISSING",
  }
  if (!vercelEnv) return result
  if (vercelEnv === "production" || targetEnv === "production") {
    result.previewContext = "PRODUCTION"
    result.reason = "PRODUCTION_EXCEPTION_FORBIDDEN"
    return result
  }
  if (vercelEnv !== "preview") {
    result.previewContext = "INCORRECT"
    result.reason = "INCORRECT_ENVIRONMENT"
    return result
  }
  if (targetEnv && targetEnv !== "preview") {
    result.previewContext = "INCORRECT"
    result.reason = "INCORRECT_ENVIRONMENT"
    return result
  }
  result.previewContext = "PREVIEW"
  if (!projectId && !projectName) {
    result.reason = "PROJECT_CONTEXT_MISSING"
    return result
  }
  if (projectId && projectId !== AUTHORISED_PREVIEW_PROJECT_ID) {
    result.projectContext = "MISMATCH"
    result.reason = "PROJECT_MISMATCH"
    return result
  }
  if (projectName && projectName !== AUTHORISED_PREVIEW_PROJECT_NAME) {
    result.projectContext = "MISMATCH"
    result.reason = "PROJECT_MISMATCH"
    return result
  }
  result.projectContext = "MATCH"
  result.authorised = true
  result.reason = "PREVIEW_PROJECT_AUTHORISED"
  return result
}

export function evaluatePreviewConfigurationException({
  observedBytes = null,
  committedInventory = null,
  computedInventory = null,
  env = process.env,
} = {}) {
  const context = evaluatePreviewExceptionContext(env)
  const contract = evaluateProposedEffectiveConfigContract(observedBytes)
  const result = {
    accepted: false,
    exceptionId: PREVIEW_EXCEPTION_ID,
    scope: PREVIEW_EXCEPTION_SCOPE,
    contractMatch: contract.match,
    previewContext: context.previewContext,
    projectContext: context.projectContext,
    otherHashedInputs: "UNVERIFIED",
    hostedSourceByteIdentical: false,
    approvedCheckoutDigest: committedInventory?.sourceDigest || null,
    observedHostedDigest: computedInventory?.sourceDigest || null,
    writingComponent: WRITING_COMPONENT,
    transformationStage: TRANSFORMATION_STAGE,
    reason: "EXCEPTION_NOT_EVALUATED",
  }
  if (!context.authorised) {
    result.reason = context.reason
    return result
  }
  if (contract.match !== "SPECIFIED_HISTORICAL_DOCUMENT") {
    result.reason = "HISTORICAL_REPRESENTATION_MISMATCH"
    return result
  }
  if (!committedInventory?.files || !computedInventory?.files) {
    result.reason = "INDEPENDENT_SOURCE_EVIDENCE_INVALID"
    return result
  }
  if (committedInventory.sourceDigest === APPROVED_CHECKOUT_SOURCE_DIGEST) {
    if (
      Number(committedInventory.sourceFileCount) !== APPROVED_SOURCE_FILE_COUNT ||
      computedInventory.sourceDigest !== OBSERVED_HOSTED_SOURCE_DIGEST ||
      Number(computedInventory.sourceFileCount) !== APPROVED_SOURCE_FILE_COUNT
    ) {
      result.reason = "APPROVED_OR_OBSERVED_DIGEST_MISMATCH"
      return result
    }
  }
  const expected = new Map(committedInventory.files.map((file) => [file.path, file]))
  const actual = new Map(computedInventory.files.map((file) => [file.path, file]))
  if (expected.size !== actual.size) {
    result.reason = "SOURCE_FILE_CARDINALITY_MISMATCH"
    return result
  }
  for (const [filePath, file] of expected) {
    const observed = actual.get(filePath)
    if (!observed) {
      result.reason = "SOURCE_FILE_MISSING"
      return result
    }
    if (filePath === "vercel.json") {
      if (
        file.sha256 !== AUTHORISED_VERCEL_JSON_SHA256 ||
        Number(file.size) !== AUTHORISED_VERCEL_JSON_SIZE
      ) {
        result.reason = "COMMITTED_CONFIGURATION_NOT_AUTHORISED"
        return result
      }
      if (
        observed.sha256 !== HISTORICAL_FAILED_BUILD_VERCEL_JSON_SHA256 ||
        Number(observed.size) !== HISTORICAL_FAILED_BUILD_VERCEL_JSON_SIZE
      ) {
        result.reason = "OBSERVED_CONFIGURATION_MISMATCH"
        return result
      }
      continue
    }
    if (observed.sha256 !== file.sha256 || Number(observed.size) !== Number(file.size)) {
      result.reason = "OTHER_HASHED_SOURCE_MODIFIED"
      return result
    }
  }
  for (const filePath of actual.keys()) {
    if (!expected.has(filePath)) {
      result.reason = "SOURCE_FILE_ADDED"
      return result
    }
  }
  if (computedInventory.sourceDigest === committedInventory.sourceDigest) {
    result.reason = "HOSTED_DIGEST_NOT_DISTINCT"
    return result
  }
  result.otherHashedInputs = "MATCH"
  result.accepted = true
  result.reason = "PREVIEW_EXCEPTION_ACCEPTED"
  return result
}

export function formatPreviewExceptionProvenance(verdict) {
  return [
    `[release-manifest] preview exception ${verdict.exceptionId}`,
    `[release-manifest] exception scope ${verdict.scope}`,
    `[release-manifest] approved checkout digest ${verdict.approvedCheckoutDigest}`,
    `[release-manifest] observed hosted digest ${verdict.observedHostedDigest}`,
    `[release-manifest] hosted source byte-identical FALSE`,
    `[release-manifest] other hashed inputs ${verdict.otherHashedInputs}`,
    `[release-manifest] writing component ${verdict.writingComponent}`,
    `[release-manifest] transformation stage ${verdict.transformationStage}`,
    `[release-manifest] exception verdict ${verdict.reason}`,
  ].join("\n")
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
  if (config.ignoreCommand !== AUTHORISED_IGNORE_COMMAND) issues.push("IGNORE_COMMAND_MISMATCH")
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
  const duplicateScan = observed && parsed.ok ? findDuplicateJsonPropertyPaths(observed) : { ok: false, duplicates: [] }
  const semanticEquality =
    parsed.ok && expectedConfig != null && canonicalJson(parsed.value) === canonicalJson(expectedConfig)
  const paths = parsed.ok
    ? diffJsonPropertyPaths(expectedConfig, parsed.value)
    : { added: [], removed: propertyPaths(expectedConfig), modified: [] }
  const cronIntegrity = inspectCronIntegrity(parsed.ok ? parsed.value : null)
  const observedSha256 = observed ? sha256Bytes(observed) : null
  const observedSize = observed ? observed.length : null
  return {
    path: "vercel.json",
    expectedSize: expectedSize == null ? null : Number(expectedSize),
    observedSize,
    expectedSha256: expectedSha256 || null,
    observedSha256,
    jsonParseSuccess: parsed.ok,
    semanticEquality,
    addedPropertyPaths: paths.added,
    removedPropertyPaths: paths.removed,
    modifiedPropertyPaths: paths.modified,
    duplicatePropertyPaths: duplicateScan.duplicates,
    observedByteClass: classifyObservedVercelJsonBytes(observedSha256, observedSize),
    serializerFingerprint: classifySerializerFingerprint(observed),
    transformationAcceptance: TRANSFORMATION_ACCEPTANCE,
    writingComponent: WRITING_COMPONENT,
    transformationStage: TRANSFORMATION_STAGE,
    proposedContractAdoption: PROPOSED_CONTRACT_ADOPTION,
    proposedContractMatch: evaluateProposedEffectiveConfigContract(observed).match,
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
  const duplicateScan = observedBytes && parsed.ok
    ? findDuplicateJsonPropertyPaths(observedBytes)
    : { ok: false, duplicates: [] }
  const enforce = shouldEnforceAuthorisedContract(expectedFile?.sha256, parsed.ok ? parsed.value : null)
  const validation = parsed.ok
    ? validateAuthorisedVercelConfig(parsed.value)
    : { ok: false, issues: ["JSON_PARSE_FAILED"], cronIntegrity: inspectCronIntegrity(null) }
  if (duplicateScan.duplicates.length > 0) {
    validation.ok = false
    validation.issues = [...validation.issues, "DUPLICATE_JSON_PROPERTY"]
  }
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
