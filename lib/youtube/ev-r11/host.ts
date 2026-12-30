/** Live host wiring for the EV-R11 executor. Activation is a reviewed code constant. */

import { readFile } from "node:fs/promises"
import { X509Certificate } from "node:crypto"
import path from "node:path"
import { Client } from "pg"
import { SUPABASE_ROOT_CA_FINGERPRINT } from "../../../src/lib/preview-postgres"
import { loadExecutorSecrets, type R11Environment } from "./credentials"
import { assertExecutorDatabase } from "./database-guard"
import { R11_R2_ENDPOINT } from "./evidence"
import { runExecutorTick, type ExecutorReport } from "./executor"

/** Remains false until a separate explicit Director decision changes it in a reviewed commit. */
export const R11_LIVE_ACTIVATION: Readonly<Record<R11Environment, boolean>> = Object.freeze({
  preview: false,
  production: false,
})

export function allowlistedRequest(origins: readonly string[], request: typeof fetch): typeof fetch {
  return async (input, init) => {
    const url = new URL(String(input))
    if (url.protocol !== "https:" || !origins.includes(url.origin) || init?.redirect !== "error") {
      throw new Error("network_policy")
    }
    return request(input, init)
  }
}

export function checkLiveGate(env: Record<string, string | undefined>, environment: R11Environment): string | null {
  if (R11_LIVE_ACTIVATION[environment] !== true) return "activation_on_hold"
  if (env.GITHUB_ACTIONS !== "true" || env.GITHUB_REF !== "refs/heads/main") return "host_rejected"
  if (env.GITHUB_RUN_ATTEMPT !== "1") return "rerun_rejected"
  if (env.EV_R11_EXECUTOR_ENABLED !== "1") return "executor_disabled"
  return null
}

export async function runLiveExecutor(env: Record<string, string | undefined>, environment: R11Environment, cwd = process.cwd()): Promise<ExecutorReport> {
  const gate = checkLiveGate(env, environment)
  if (gate) throw new Error(gate)
  const secrets = loadExecutorSecrets(env, environment)
  const ca = await readFile(path.join(cwd, "certs", "supabase-root-2021.crt"), "utf8")
  if (new X509Certificate(ca).fingerprint256.replace(/:/g, "") !== SUPABASE_ROOT_CA_FINGERPRINT) throw new Error("database_ca_rejected")
  const db = new Client({
    ...secrets.database,
    ssl: { ca, rejectUnauthorized: true },
    connectionTimeoutMillis: 10_000,
    statement_timeout: 30_000,
    application_name: "ev-r11-executor",
  })
  await db.connect()
  try {
    const stream = (db as unknown as { connection: { stream: { authorized?: boolean; encrypted?: boolean } } }).connection.stream
    if (stream.encrypted !== true || stream.authorized !== true) throw new Error("database_tls_rejected")
    const query = (sql: string, params: unknown[]) => db.query(sql, params)
    await assertExecutorDatabase(query)
    return await runExecutorTick({
      environment,
      runId: `gha-${env.GITHUB_RUN_ID}`,
      query,
      r2: secrets.r2,
      storageRequest: allowlistedRequest([R11_R2_ENDPOINT], fetch),
      googleRequest: allowlistedRequest(["https://oauth2.googleapis.com", "https://www.googleapis.com"], fetch),
      loadOAuth: async () => secrets.oauth,
      tempRoot: env.RUNNER_TEMP,
      auditSink: (event) => console.log(JSON.stringify(event)),
    })
  } finally {
    await db.end()
  }
}
