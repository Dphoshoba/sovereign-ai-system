/**
 * Local, read-only OAuth client identity comparison (EV-OPS-08K / 08K-R1).
 *
 * Distinguishes local client identity, token pairing, Google Cloud project
 * identity, and YouTube channel identity. A paired MATCH requires positive
 * client/token pairing evidence. Missing pairing evidence is UNVERIFIED.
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
export const PLANNED_DEDICATED_PROJECT_NAME = "Echoes & Visions"

const GOOGLE_CLIENT_ID_SUFFIX = ".apps.googleusercontent.com"
const FINGERPRINT_HEX_LENGTH = 12

export type ClientIdentityVerdict = "MATCH" | "MISMATCH" | "UNVERIFIED"
export type IdentityClass = "MATCH" | "MISMATCH" | "UNVERIFIED"
export type ChannelIdentityClass = "UNKNOWN"

export type ClientIdentityReason =
  | "client_absent"
  | "client_malformed"
  | "client_kind_not_desktop"
  | "client_id_absent"
  | "client_id_format_unexpected"
  | "local_client_name_mismatch"
  | "token_absent"
  | "token_malformed"
  | "token_client_id_absent"
  | "token_client_unpaired"
  | "project_id_absent"
  | "secret_or_identifier_would_leak"

export type IdentityClassifications = {
  localClientIdentity: IdentityClass
  tokenPairing: IdentityClass
  googleCloudProjectIdentity: IdentityClass
  channelIdentity: ChannelIdentityClass
}

export type SanitisedClientIdentity = {
  expectedClientName: typeof DIRECTOR_CONFIRMED_OAUTH_CLIENT_NAME
  expectedClientType: typeof DIRECTOR_CONFIRMED_CLIENT_TYPE
  expectedCloudProjectName: typeof DIRECTOR_CONFIRMED_CLOUD_PROJECT_NAME
  plannedDedicatedProjectName: typeof PLANNED_DEDICATED_PROJECT_NAME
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
  tokenClientIdFingerprint: string | null
  projectIdPresent: boolean
  localClientNamePresent: boolean
  localClientNameMatchesExpected: boolean | null
  tokenSupplied: boolean
  tokenClientIdPresent: boolean
  clientTokenPaired: boolean | null
  consoleNameLocallyObservable: boolean
  consoleProjectLocallyObservable: false
  brandingLocallyObservable: false
  publishingStatusLocallyObservable: false
  youtubeChannelConfirmed: false
}

export type ClientIdentityComparison = {
  result: ClientIdentityVerdict
  reason: ClientIdentityReason | null
  classifications: IdentityClassifications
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
    plannedDedicatedProjectName: PLANNED_DEDICATED_PROJECT_NAME,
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
    tokenClientIdFingerprint: null,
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

function emptyClassifications(): IdentityClassifications {
  return {
    localClientIdentity: "UNVERIFIED",
    tokenPairing: "UNVERIFIED",
    googleCloudProjectIdentity: "UNVERIFIED",
    channelIdentity: "UNKNOWN",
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
  classifications: IdentityClassifications,
  identity: SanitisedClientIdentity,
  input: ClientIdentityComparisonInput,
): ClientIdentityComparison {
  const comparison = { result, reason, classifications, identity }
  const serialised = JSON.stringify(comparison)
  if (comparisonOutputLeaksSecrets(serialised, input.clientJson, input.tokenJson)) {
    return {
      result: "MISMATCH",
      reason: "secret_or_identifier_would_leak",
      classifications: {
        localClientIdentity: "MISMATCH",
        tokenPairing: "UNVERIFIED",
        googleCloudProjectIdentity: "UNVERIFIED",
        channelIdentity: "UNKNOWN",
      },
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
 *
 * Overall MATCH is a paired MATCH: local Desktop client identity MATCH and
 * positive token client_id pairing MATCH. Missing token, missing token
 * client_id, or any other absent pairing evidence is UNVERIFIED, never MATCH.
 * Google Cloud project identity stays UNVERIFIED from local JSON because the
 * Console display name is not in the downloaded client file. Channel identity
 * stays UNKNOWN. This tool never confirms a YouTube channel.
 */
export function compareLocalClientIdentity(
  input: ClientIdentityComparisonInput,
): ClientIdentityComparison {
  const identity = emptyIdentity()
  const classifications = emptyClassifications()
  const clientParsed = parseObject(input.clientJson)
  const tokenSupplied = input.tokenJson != null && input.tokenJson.trim() !== ""
  identity.tokenSupplied = tokenSupplied

  if (clientParsed === "absent") {
    classifications.localClientIdentity = "UNVERIFIED"
    return finish("UNVERIFIED", "client_absent", classifications, identity, input)
  }
  if (clientParsed === "malformed") {
    identity.observedClientKind = "unknown"
    identity.observedClientType = "unknown"
    classifications.localClientIdentity = "MISMATCH"
    return finish("MISMATCH", "client_malformed", classifications, identity, input)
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

  if (kind !== "installed") {
    classifications.localClientIdentity = "MISMATCH"
  } else if (!identity.clientIdPresent) {
    classifications.localClientIdentity = "UNVERIFIED"
  } else if (!identity.clientIdGoogleFormat) {
    classifications.localClientIdentity = "MISMATCH"
  } else if (identity.localClientNameMatchesExpected === false) {
    classifications.localClientIdentity = "MISMATCH"
  } else {
    classifications.localClientIdentity = "MATCH"
  }

  classifications.googleCloudProjectIdentity = "UNVERIFIED"
  classifications.channelIdentity = "UNKNOWN"

  if (!tokenSupplied) {
    classifications.tokenPairing = "UNVERIFIED"
  } else {
    const tokenParsed = parseObject(input.tokenJson)
    if (tokenParsed === "malformed" || tokenParsed === "absent") {
      classifications.tokenPairing = "UNVERIFIED"
      if (classifications.localClientIdentity === "MISMATCH") {
        return finish(
          "MISMATCH",
          kind !== "installed"
            ? "client_kind_not_desktop"
            : identity.localClientNameMatchesExpected === false
              ? "local_client_name_mismatch"
              : "client_id_format_unexpected",
          classifications,
          identity,
          input,
        )
      }
      return finish("UNVERIFIED", "token_malformed", classifications, identity, input)
    }
    identity.tokenClientIdPresent = presentString(tokenParsed.client_id)
    identity.tokenClientIdFingerprint = identity.tokenClientIdPresent
      ? clientIdFingerprint(String(tokenParsed.client_id))
      : null
    if (identity.tokenClientIdPresent && identity.clientIdPresent) {
      identity.clientTokenPaired = tokenParsed.client_id === block.client_id
      classifications.tokenPairing = identity.clientTokenPaired ? "MATCH" : "MISMATCH"
    } else {
      classifications.tokenPairing = "UNVERIFIED"
    }
  }

  if (classifications.localClientIdentity === "MISMATCH") {
    const reason: ClientIdentityReason =
      kind !== "installed"
        ? "client_kind_not_desktop"
        : identity.localClientNameMatchesExpected === false
          ? "local_client_name_mismatch"
          : "client_id_format_unexpected"
    return finish("MISMATCH", reason, classifications, identity, input)
  }
  if (classifications.tokenPairing === "MISMATCH") {
    return finish("MISMATCH", "token_client_unpaired", classifications, identity, input)
  }
  if (classifications.localClientIdentity !== "MATCH") {
    return finish("UNVERIFIED", "client_id_absent", classifications, identity, input)
  }
  if (!tokenSupplied) {
    return finish("UNVERIFIED", "token_absent", classifications, identity, input)
  }
  if (!identity.tokenClientIdPresent) {
    return finish("UNVERIFIED", "token_client_id_absent", classifications, identity, input)
  }
  if (classifications.tokenPairing !== "MATCH") {
    return finish("UNVERIFIED", "token_client_id_absent", classifications, identity, input)
  }
  return finish("MATCH", null, classifications, identity, input)
}

export function formatClientIdentityComparison(comparison: ClientIdentityComparison): string {
  return JSON.stringify(comparison)
}

export function clientIdentityExitCode(comparison: ClientIdentityComparison): number {
  return comparison.result === "MATCH" ? 0 : 2
}
