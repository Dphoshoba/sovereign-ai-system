/**
 * Durable single-use approval consumption for EV-OPS-08J-R2.
 *
 * The lock is a Git reference created with compare-and-swap semantics.
 * Cache hits, cache misses, and cache eviction are not consulted.
 * Only a confirmed first creation authorises credential mapping.
 * This module does not read YouTube credentials and does not call Google.
 */

export const AUTH_VERIFY_CONSUMPTION_REF =
  "refs/tags/ev-ops-08j-r2-auth-verify-consumed"
export const AUTH_VERIFY_APPROVAL_CONSUMED_ENV =
  "EV_OPS_YOUTUBE_AUTH_VERIFY_APPROVAL_CONSUMED"

export type ApprovalConsumptionStatus =
  | "consumed"
  | "already_consumed"
  | "unavailable"
  | "ambiguous"
  | "not_attempted"

export type ApprovalConsumptionResult = {
  status: ApprovalConsumptionStatus
  ref: string
  credentialMappingAuthorised: boolean
}

export type GitRefClient = {
  createRef: (input: {
    ref: string
    sha: string
  }) => Promise<{ status: number; bodyText: string }>
  getRef: (ref: string) => Promise<{ status: number; bodyText: string }>
}

const SHA = /^[0-9a-f]{40}$/

export function credentialMappingAuthorised(
  status: ApprovalConsumptionStatus,
): boolean {
  return status === "consumed"
}

function result(
  status: ApprovalConsumptionStatus,
  ref: string,
): ApprovalConsumptionResult {
  return {
    status,
    ref,
    credentialMappingAuthorised: credentialMappingAuthorised(status),
  }
}

function createdRefMatches(bodyText: string, ref: string, sha: string): boolean {
  try {
    const parsed: unknown = JSON.parse(bodyText)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false
    const record = parsed as { ref?: unknown; object?: { sha?: unknown } }
    return record.ref === ref && record.object?.sha === sha
  } catch {
    return false
  }
}

function alreadyExists(status: number, bodyText: string): boolean {
  return status === 422 && /reference already exists/i.test(bodyText)
}

export async function consumeApprovalAtomically(input: {
  client: GitRefClient
  sha: string
  ref?: string
}): Promise<ApprovalConsumptionResult> {
  const ref = input.ref ?? AUTH_VERIFY_CONSUMPTION_REF
  if (!SHA.test(input.sha)) return result("unavailable", ref)

  let created: { status: number; bodyText: string }
  try {
    created = await input.client.createRef({ ref, sha: input.sha })
  } catch {
    return result("unavailable", ref)
  }

  if (alreadyExists(created.status, created.bodyText)) {
    return result("already_consumed", ref)
  }
  if (created.status !== 201 || !createdRefMatches(created.bodyText, ref, input.sha)) {
    return result(created.status >= 500 || created.status === 0 ? "unavailable" : "ambiguous", ref)
  }

  let confirmed: { status: number; bodyText: string }
  try {
    confirmed = await input.client.getRef(ref)
  } catch {
    return result("ambiguous", ref)
  }
  if (confirmed.status !== 200 || !createdRefMatches(confirmed.bodyText, ref, input.sha)) {
    return result("ambiguous", ref)
  }
  return result("consumed", ref)
}

export function createGitHubRefClient(input: {
  token: string
  repository: string
  apiBase?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
}): GitRefClient {
  const apiBase = (input.apiBase || "https://api.github.com").replace(/\/$/, "")
  const fetchImpl = input.fetchImpl ?? fetch
  const timeoutMs = input.timeoutMs ?? 15_000
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${input.token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  }

  async function request(
    method: string,
    url: string,
    body?: string,
  ): Promise<{ status: number; bodyText: string }> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetchImpl(url, {
        method,
        headers,
        body,
        signal: controller.signal,
      })
      return { status: response.status, bodyText: await response.text() }
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    createRef: ({ ref, sha }) =>
      request(
        "POST",
        `${apiBase}/repos/${input.repository}/git/refs`,
        JSON.stringify({ ref, sha }),
      ),
    getRef: (ref) =>
      request(
        "GET",
        `${apiBase}/repos/${input.repository}/git/ref/${ref.replace(/^refs\//, "")}`,
      ),
  }
}
