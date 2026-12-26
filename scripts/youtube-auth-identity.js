// Pure helpers for YouTube desktop OAuth demonstration checks.
// These functions do not read credential files, tokens, or Google APIs.

const REQUIRED_SCOPES = [
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube.readonly",
]

function parseGrantedScopes(scope) {
  return String(scope || "")
    .split(/\s+/)
    .map((value) => value.trim())
    .filter(Boolean)
}

function missingRequiredScopes(scope) {
  const granted = new Set(parseGrantedScopes(scope))
  return REQUIRED_SCOPES.filter((required) => !granted.has(required))
}

function readChannelIdentity(channel) {
  if (!channel || typeof channel !== "object") {
    return null
  }

  const title = channel.snippet && channel.snippet.title
    ? String(channel.snippet.title)
    : null
  const customUrl = channel.snippet && channel.snippet.customUrl
    ? String(channel.snippet.customUrl)
    : null
  const id = channel.id ? String(channel.id) : null

  if (!id && !title) {
    return null
  }

  return { id, title, customUrl }
}

function channelIdentityMismatches(identity, expected) {
  const mismatches = []
  if (!identity) {
    return ["channel identity missing"]
  }

  if (expected && expected.title) {
    if (identity.title !== expected.title) {
      mismatches.push("channel title")
    }
  }

  if (expected && expected.id) {
    if (identity.id !== expected.id) {
      mismatches.push("channel id")
    }
  }

  return mismatches
}

function formatSafeChannelReport(identity) {
  return {
    channelTitle: identity && identity.title ? identity.title : null,
    channelId: identity && identity.id ? identity.id : null,
    channelCustomUrl: identity && identity.customUrl ? identity.customUrl : null,
  }
}

module.exports = {
  REQUIRED_SCOPES,
  parseGrantedScopes,
  missingRequiredScopes,
  readChannelIdentity,
  channelIdentityMismatches,
  formatSafeChannelReport,
}
