/**
 * Read-only inspection of a GitHub Actions environment's protection settings.
 * Any unreadable or unexpected setting fails closed.
 */

export const R11_GITHUB_REPOSITORY = "Dphoshoba/sovereign-ai-system"
export const R11_DIRECTOR_LOGIN = "Dphoshoba"
export const R11_DIRECTOR_ID = 197312853

export type GitHubGet = (path: string) => Promise<{ status: number; body: unknown }>

export function githubGet(request: typeof fetch, token: string | undefined): GitHubGet {
  return async (path) => {
    const response = await request(`https://api.github.com/repos/${R11_GITHUB_REPOSITORY}/${path}`, {
      method: "GET",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
      headers: {
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "ev-r11",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    })
    return { status: response.status, body: response.status === 200 ? await response.json() : null }
  }
}

type Person = { id?: number; login?: string }
type Rule = { type?: string; prevent_self_review?: boolean; reviewers?: { type?: string; reviewer?: Person }[] }
type Environment = {
  name?: string
  can_admins_bypass?: boolean
  protection_rules?: Rule[]
  deployment_branch_policy?: { protected_branches?: boolean; custom_branch_policies?: boolean } | null
}

const isDirector = (p: Person | undefined) => p?.id === R11_DIRECTOR_ID && p.login === R11_DIRECTOR_LOGIN

async function read<T>(get: GitHubGet, path: string, missing: string): Promise<T> {
  let r: { status: number; body: unknown }
  try {
    r = await get(path)
  } catch {
    throw new Error("environment_unreadable")
  }
  if (r.status === 404) throw new Error(missing)
  if (r.status !== 200 || r.body === null || typeof r.body !== "object") throw new Error("environment_unreadable")
  return r.body as T
}

/** Require exactly one allowed branch and, optionally, Director approval without bypass. */
export async function inspectEnvironment(get: GitHubGet, name: string, branch: string, directorApproval: boolean): Promise<void> {
  const env = await read<Environment>(get, `environments/${name}`, "environment_missing")
  if (env.name !== name) throw new Error("environment_unreadable")
  const policy = env.deployment_branch_policy
  if (!policy || policy.protected_branches !== false || policy.custom_branch_policies !== true) throw new Error("environment_branch_policy_missing")
  const list = await read<{ total_count?: number; branch_policies?: { name?: string; type?: string }[] }>(
    get, `environments/${name}/deployment-branch-policies`, "environment_branch_policy_missing",
  )
  const rules = list.branch_policies ?? []
  if (list.total_count !== 1 || rules.length !== 1 || rules[0].name !== branch || rules[0].type !== "branch") throw new Error("environment_branch_policy_mismatch")
  if (!directorApproval) return
  const review = (env.protection_rules ?? []).filter((r) => r.type === "required_reviewers")
  const reviewers = review[0]?.reviewers ?? []
  if (review.length !== 1 || reviewers.length !== 1 || reviewers[0].type !== "User" || !isDirector(reviewers[0].reviewer)) throw new Error("environment_reviewer_mismatch")
  // The Director both starts and approves the run, so self-review must stay allowed.
  if (review[0].prevent_self_review !== false) throw new Error("environment_self_review_blocked")
  if (env.can_admins_bypass !== false) throw new Error("environment_admin_bypass_enabled")
}

/** Require that the Director approved this run for this environment. */
export async function requireDirectorApproval(get: GitHubGet, runId: string, name: string): Promise<void> {
  if (!/^\d{1,20}$/.test(runId)) throw new Error("approval_missing")
  const approvals = await read<{ state?: string; user?: Person; environments?: { name?: string }[] }[]>(get, `actions/runs/${runId}/approvals`, "approval_missing")
  if (!Array.isArray(approvals)) throw new Error("environment_unreadable")
  const mine = approvals.filter((a) => a.environments?.some((e) => e.name === name))
  if (!mine.length || mine.some((a) => a.state !== "approved" || !isDirector(a.user))) throw new Error("approval_missing")
}
