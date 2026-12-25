/**
 * Local, read-only OAuth client identity comparison (EV-OPS-08K).
 *
 * Compares local client JSON with Director-confirmed non-secret identity.
 * Returns MATCH or MISMATCH plus sanitised identity fields only.
 * Never returns credentials, tokens, client secrets, or full client IDs.
 * Does not call Google or YouTube.
 */

import { createHash } from "node:crypto"

export const DIRECTOR_CONFIRMED_OAUTH_CLIENT_NAME = "Echoes & Visions"
export const DIRECTOR_CONFIRMED_CLIENT_TYPE = "Desktop"
export const DIRECTOR_CONFIRMED_CLOUD_PROJECT_NAME = "My First Apps"
export const DIRECTOR_CONFIRMED_OAUTH_BRANDING = "GWS CLI"
export const DIRECTOR_CONFIRMED_PUBLISHING_STATUS = "Testing"
export const DIRECTOR_CONFIRMED_USER_TYPE = "External"
export const DIRECTOR_CONFIRMED_CLIENT_CREATED = "2026-05-24"
export const DIRECTOR_CONFIRMED_SHARED_CLIENT_COUNT = 8

const GOOGLE_CLIENT_ID_SUFFIX = ".apps.googleusercontent.com"
const FINGERPRINT_HEX_LENGTH = 12

export type ClientIdentityVerdict = "MATCH" | "MISMATCH"

export type ClientIdentityReason =
  | "client_absent"
  | "client_malformed"
  | "client_kind_not_desktop"
  | "client_id_absent"
  | "client_id_format_unexpected"
  | "local_client_name_mismatch"
  | "token_malformed"
  | "token_client_unpaired"
  | "secret_or_identifier_would_leak"

export type SanitisedClientIdentity = {
  expectedClientName: typeof DIRECTOR_CONFIRMED_OAUTH_CLIENT_NAME
  expectedClientType: typeof DIRECTOR_CONFIRMED_CLIENT_TYPE
  expectedCloudProjectName: typeof DIRECTOR_CONFIRMED_CLOUD_PROJECT_NAME
  expectedBranding: typeof DIRECTOR_CONFIRMED_OAUTH_BRANDING
  expectedPublishingStatus: typeof DIRECTOR_CONFIRMED_PUBLISHING_STATUS
  expectedUserType: typeof DIRECTOR_CONFIRMED_USER_TYPE
  expectedClientCreated: typeof DIRECTOR_CONFIRMED_CLIENT_CREATED
  expectedSharedClientCount: typeof DIRECTOR_CONFIRMED_SHARED_CLIENT_COUNT
  observedClientKind: "installed" | "web" | "unknown" | "absent"
  observedClientType: "Desktop" | "Web" | "unknown" | "absent"
  clientIdPresent: boolean
  clientIdGoogleFormat: boolean
  clientIdFingerprint: string | null
  projectIdPresent: boolean
  localClientNamePresent: boolean
  localClientNameMatchesExpected: boolean | null
  tokenSupplied: boolean
  tokenClientIdPresent: boolean
  clientTokenPaired: boolean | null
  consoleNameLocallyObservable: boolean
  consoleProjectLocallyObservable: boolean
  brandingLocallyObservable: false
  publishingStatusLocallyObservable: false
  youtubeChannelConfirmed: false
}

export type ClientIdentityComparison = {
  result: ClientIdentityVerdict
  reason: ClientIdentityReason | null
  identity: SanitisedClientIdentity
}

export type ClientIdentityComparisonInput = {
  clientJson?: string | null
  tokenJson?: string | null
}

function parseObject(raw: string | null | undefined): Record<string, unknown> | "absent" | "malformed" {
  if (raw == null || raw.trim() === "") return "absent"
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "malformed"
    return parsed as Record<string, unknown>
  } catch {
    return "malformed"
  }
}

function clientBlock(parsed: Record<string, unknown>): {
  kind: "installed" | "web" | "unknown"
  block: Record<string, unknown>
} {
  const installed = parsed.installed
  if (installed && typeof installed === "object" && !Array.isArray(installed)) {
    return { kind: "installed", block: installed as Record<string, unknown> }
  }
  const web = parsed.web
  if (web && typeof web === "object" && !Array.isArray(web)) {
    return { kind: "web", block: web as Record<string, unknown> }
  }
  return { kind: "unknown", block: parsed }
}

function presentString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== ""
}

function optionalName(block: Record<string, unknown>, parsed: Record<string, unknown>): string | null {
  const candidates = [block.client_name, block.name, parsed.client_name, parsed.name]
  for (const candidate of candidates) {
    if (presentString(candidate)) return candidate.trim()
  }
  return null
}

export function clientIdFingerprint(clientId: string): string {
  return createHash("sha256").update(clientId, "utf8").digest("hex").slice(0, FINGERPRINT_HEX_LENGTH)
}

function emptyIdentity(): SanitisedClientIdentity {
  return {
    expectedClientName: DIRECTOR_CONFIRMED_OAUTH_CLIENT_NAME,
    expectedClientType: DIRECTOR_CONFIRMED_CLIENT_TYPE,
    expectedCloudProjectName: DIRECTOR_CONFIRMED_CLOUD_PROJECT_NAME,
    expectedBranding: DIRECTOR_CONFIRMED_OAUTH_BRANDING,
    expectedPublishingStatus: DIRECTOR_CONFIRMED_PUBLISHING_STATUS,
    expectedUserType: DIRECTOR_CONFIRMED_USER_TYPE,
    expectedClientCreated: DIRECTOR_CONFIRMED_CLIENT_CREATED,
    expectedSharedClientCount: DIRECTOR_CONFIRMED_SHARED_CLIENT_COUNT,
    observedClientKind: "absent",
    observedClientType: "absent",
    clientIdPresent: false,
    clientIdGoogleFormat: false,
    clientIdFingerprint: null,
    projectIdPresent: false,
    localClientNamePresent: false,
    localClientNameMatchesExpected: null,
    tokenSupplied: false,
    tokenClientIdPresent: false,
    clientTokenPaired: null,
    consoleNameLocallyObservable: false,
    consoleProjectLocallyObservable: false,
    brandingLocallyObservable: false,
    publishingStatusLocallyObservable: false,
    youtubeChannelConfirmed: false,
  }
}

function observedType(
  kind: SanitisedClientIdentity["observedClientKind"],
): SanitisedClientIdentity["observedClientType"] {
  if (kind === "installed") return "Desktop"
  if (kind === "web") return "Web"
  return kind
}

function collectSecretNeedles(clientJson?: string | null, tokenJson?: string | null): string[] {
  const needles: string[] = []
  for (const raw of [clientJson, tokenJson]) {
    const parsed = parseObject(raw)
    if (parsed === "absent" || parsed === "malformed") continue
    const { block } = clientBlock(parsed)
    for (const value of [
      block.client_id,
      block.client_secret,
      parsed.client_id,
      parsed.client_secret,
      parsed.refresh_token,
      parsed.access_token,
    ]) {
      if (presentString(value) && value.length >= 8) needles.push(value)
    }
  }
  return needles
}

export function comparisonOutputLeaksSecrets(
  output: string,
  clientJson?: string | null,
  tokenJson?: string | null,
): boolean {
  if (output.includes(GOOGLE_CLIENT_ID_SUFFIX)) return true
  return collectSecretNeedles(clientJson, tokenJson).some((needle) => output.includes(needle))
}

function finish(
  result: ClientIdentityVerdict,
  reason: ClientIdentityReason | null,
  identity: SanitisedClientIdentity,
  input: ClientIdentityComparisonInput,
): ClientIdentityComparison {
  const comparison = { result, reason, identity }
  const serialised = JSON.stringify(comparison)
  if (comparisonOutputLeaksSecrets(serialised, input.clientJson, input.tokenJson)) {
    return {
      result: "MISMATCH",
      reason: "secret_or_identifier_would_leak",
      identity: {
        ...emptyIdentity(),
        tokenSupplied: identity.tokenSupplied,
      },
    }
  }
  return comparison
}

/**
 * Compare local OAuth JSON with the Director-confirmed Desktop client.
 * MATCH means the local file is a Desktop Google client and, when a token
 * client_id is present, that token is paired with the same client.
 * MATCH is not YouTube channel confirmation and does not prove Console
 * branding, publishing status, or project display name from the JSON file.
 */
export function compareLocalClientIdentity(
  input: ClientIdentityComparisonInput,
): ClientIdentityComparison {
  const identity = emptyIdentity()
  const clientParsed = parseObject(input.clientJson)
  const tokenSupplied = input.tokenJson != null && input.tokenJson.trim() !== ""
  identity.tokenSupplied = tokenSupplied

  if (clientParsed === "absent") {
    return finish("MISMATCH", "client_absent", identity, input)
  }
  if (clientParsed === "malformed") {
    identity.observedClientKind = "unknown"
    identity.observedClientType = "unknown"
    return finish("MISMATCH", "client_malformed", identity, input)
  }

  const { kind, block } = clientBlock(clientParsed)
  identity.observedClientKind = kind
  identity.observedClientType = observedType(kind)
  identity.clientIdPresent = presentString(block.client_id)
  identity.clientIdGoogleFormat =
    identity.clientIdPresent && String(block.client_id).endsWith(GOOGLE_CLIENT_ID_SUFFIX)
  identity.clientIdFingerprint = identity.clientIdPresent
    ? clientIdFingerprint(String(block.client_id))
    : null
  identity.projectIdPresent = presentString(block.project_id)
  const localName = optionalName(block, clientParsed)
  identity.localClientNamePresent = localName !== null
  identity.consoleNameLocallyObservable = localName !== null
  identity.localClientNameMatchesExpected =
    localName === null ? null : localName === DIRECTOR_CONFIRMED_OAUTH_CLIENT_NAME
  identity.consoleProjectLocallyObservable = false

  if (tokenSupplied) {
    const tokenParsed = parseObject(input.tokenJson)
    if (tokenParsed === "malformed" || tokenParsed === "absent") {
      return finish("MISMATCH", "token_malformed", identity, input)
    }
    identity.tokenClientIdPresent = presentString(tokenParsed.client_id)
    if (identity.tokenClientIdPresent && identity.clientIdPresent) {
      identity.clientTokenPaired = tokenParsed.client_id === block.client_id
    }
  }

  if (kind !== "installed") {
    return finish("MISMATCH", "client_kind_not_desktop", identity, input)
  }
  if (!identity.clientIdPresent) {
    return finish("MISMATCH", "client_id_absent", identity, input)
  }
  if (!identity.clientIdGoogleFormat) {
    return finish("MISMATCH", "client_id_format_unexpected", identity, input)
  }
  if (identity.localClientNameMatchesExpected === false) {
    return finish("MISMATCH", "local_client_name_mismatch", identity, input)
  }
  if (identity.clientTokenPaired === false) {
    return finish("MISMATCH", "token_client_unpaired", identity, input)
  }
  return finish("MATCH", null, identity, input)
}

export function formatClientIdentityComparison(comparison: ClientIdentityComparison): string {
  return JSON.stringify(comparison)
}

export function clientIdentityExitCode(comparison: ClientIdentityComparison): number {
  return comparison.result === "MATCH" ? 0 : 2
}
