/**
 * Threads connection revocation + data-deletion request handling.
 * Clears stored OAuth tokens for the matching Threads user_id.
 */
import { createHash, randomBytes } from "node:crypto"
import {
  THREADS_INTEGRATION_NAME,
  type ThreadsIntegrationConfig,
} from "./threads-oauth"

export const THREADS_DATA_DELETION_OPERATION = "threads_data_deletion"

export type ThreadsLifecycleStore = {
  externalIntegration: {
    findUnique: (args: {
      where: { name: string }
    }) => Promise<{
      id: string
      enabled: boolean
      status: string
      config: unknown
    } | null>
    update: (args: {
      where: { name: string }
      data: {
        enabled?: boolean
        status?: string
        config?: unknown
        lastChecked?: Date
        lastError?: string | null
      }
    }) => Promise<unknown>
  }
  externalOperationLog: {
    create: (args: {
      data: {
        integration: string
        operationType: string
        status: string
        title: string
        payload?: unknown
        result?: unknown
      }
    }) => Promise<{ id: string }>
    findFirst: (args: {
      where: {
        integration: string
        operationType: string
        payload?: { path: string[]; equals: string }
      }
      orderBy?: { createdAt: "desc" | "asc" }
    }) => Promise<{
      id: string
      status: string
      payload: unknown
      result: unknown
      createdAt: Date
      updatedAt: Date
    } | null>
  }
  operationalEvent: {
    create: (args: { data: Record<string, unknown> }) => Promise<unknown>
  }
}

export function publicOriginFromThreadsRedirect(
  redirectUri: string | null | undefined,
  fallbackOrigin: string,
): string {
  if (redirectUri) {
    try {
      return new URL(redirectUri).origin
    } catch {
      /* fall through */
    }
  }
  return fallbackOrigin.replace(/\/$/, "")
}

export function newDeletionConfirmationCode(): string {
  return randomBytes(12).toString("hex")
}

/**
 * Revoke stored Threads OAuth material when Meta user_id matches the connected account.
 * No-op (still ok) when no integration or different user.
 */
export async function revokeThreadsConnectionForUserId(
  store: ThreadsLifecycleStore,
  userId: string,
  reason: "deauthorize" | "data_deletion",
): Promise<{
  matched: boolean
  revoked: boolean
  previousUserId: string | null
}> {
  const integration = await store.externalIntegration.findUnique({
    where: { name: THREADS_INTEGRATION_NAME },
  })
  if (!integration) {
    return { matched: false, revoked: false, previousUserId: null }
  }

  const config = (integration.config || {}) as ThreadsIntegrationConfig
  const previousUserId =
    typeof config.userId === "string" ? config.userId : null
  const matched = Boolean(previousUserId && previousUserId === userId)

  if (!matched) {
    await store.operationalEvent.create({
      data: {
        type: `threads_${reason}_unmatched`,
        source: "meta-callback",
        title: `Threads ${reason}: user_id not connected`,
        message: "No stored Threads connection matched the Meta user_id.",
        severity: "info",
        status: "recorded",
        entityType: "ExternalIntegration",
        entityId: integration.id,
        payload: {
          userIdHash: createHash("sha256").update(userId).digest("hex").slice(0, 16),
          matched: false,
        },
      },
    })
    return { matched: false, revoked: false, previousUserId }
  }

  await store.externalIntegration.update({
    where: { name: THREADS_INTEGRATION_NAME },
    data: {
      enabled: false,
      status: "disconnected",
      config: {
        accessToken: null,
        userId: null,
        username: null,
        expiresAt: null,
        scopes: null,
        tokenType: null,
        providerStatus: "revoked",
        revokedAt: new Date().toISOString(),
        revokeReason: reason,
        priorUserIdHash: createHash("sha256")
          .update(userId)
          .digest("hex")
          .slice(0, 16),
      },
      lastChecked: new Date(),
      lastError: null,
    },
  })

  await store.operationalEvent.create({
    data: {
      type: `threads_${reason}_revoked`,
      source: "meta-callback",
      title: `Threads connection revoked (${reason})`,
      message: "Stored Threads OAuth tokens cleared for matching user_id.",
      severity: "info",
      status: "completed",
      entityType: "ExternalIntegration",
      entityId: integration.id,
      payload: {
        userIdHash: createHash("sha256").update(userId).digest("hex").slice(0, 16),
        matched: true,
        revoked: true,
      },
    },
  })

  return { matched: true, revoked: true, previousUserId }
}

export async function recordThreadsDataDeletionRequest(
  store: ThreadsLifecycleStore,
  input: {
    userId: string
    confirmationCode: string
    statusUrl: string
    revoked: boolean
    matched: boolean
  },
): Promise<{ id: string }> {
  return store.externalOperationLog.create({
    data: {
      integration: THREADS_INTEGRATION_NAME,
      operationType: THREADS_DATA_DELETION_OPERATION,
      status: "completed",
      title: "Threads Meta data deletion request",
      payload: {
        confirmationCode: input.confirmationCode,
        userIdHash: createHash("sha256")
          .update(input.userId)
          .digest("hex")
          .slice(0, 16),
        matched: input.matched,
        revoked: input.revoked,
      },
      result: {
        url: input.statusUrl,
        confirmation_code: input.confirmationCode,
        deletionStatus: input.revoked || !input.matched ? "completed" : "completed",
        note: input.matched
          ? "Stored Threads connection tokens cleared."
          : "No stored Threads connection for this user_id; nothing retained.",
      },
    },
  })
}

export async function lookupThreadsDataDeletionByCode(
  store: ThreadsLifecycleStore,
  confirmationCode: string,
): Promise<{
  found: boolean
  status: string
  confirmationCode: string
  deletionStatus: string
  note: string
  updatedAt?: string
} | null> {
  const code = confirmationCode.trim()
  if (!code) return null

  const row = await store.externalOperationLog.findFirst({
    where: {
      integration: THREADS_INTEGRATION_NAME,
      operationType: THREADS_DATA_DELETION_OPERATION,
      payload: { path: ["confirmationCode"], equals: code },
    },
    orderBy: { createdAt: "desc" },
  })

  if (!row) {
    return {
      found: false,
      status: "not_found",
      confirmationCode: code,
      deletionStatus: "unknown",
      note: "No deletion request found for this confirmation code.",
    }
  }

  const result = (row.result || {}) as {
    deletionStatus?: string
    note?: string
  }

  return {
    found: true,
    status: row.status,
    confirmationCode: code,
    deletionStatus: result.deletionStatus || "completed",
    note:
      result.note ||
      "Deletion request recorded. Stored Threads OAuth material for the matching account has been cleared when present.",
    updatedAt: row.updatedAt?.toISOString?.() || undefined,
  }
}
