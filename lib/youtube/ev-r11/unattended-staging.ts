/**
 * Unattended cloud staging of one approved master.
 * The source is a private object reader. Laptop paths, local files and
 * publication-prohibited media are refused. This module does not activate
 * publication and does not contact a provider unless the caller injects one.
 */

import type { R2Credential } from "./credentials"
import { checkR2Credential } from "./credentials"
import { isPublicationProhibitedMedia, validateApprovedBaseline, verifyApprovedMedia, sha256Of, type ApprovedMediaBaseline } from "./integrity"
import { R2Error, type R2ObjectHead } from "./r2-storage"

export const R11_UNATTENDED_SOURCE_ATTEMPTS = 3

export type UnattendedMediaSource = {
  kind: "private-object"
  role: "executor-read"
  read(baseline: ApprovedMediaBaseline): Promise<Uint8Array>
}

export type UnattendedStagingWriter = {
  stageVerified(baseline: ApprovedMediaBaseline, bytes: Uint8Array): Promise<{ head: R2ObjectHead; reused: boolean }>
}

export type UnattendedStageResult =
  | { ok: true; objectKey: string; sha256: string; byteLength: number; reused: boolean }
  | { ok: false; code: string }

const LAPTOP_PATH = /^(?:[a-zA-Z]:[\\/]|\/Users\/|\/home\/|file:)/

export function refuseUnattendedSource(source: unknown): string | null {
  if (!source || typeof source !== "object") return "source_missing"
  const value = source as { kind?: unknown; role?: unknown; path?: unknown; read?: unknown }
  if (value.kind !== "private-object" || typeof value.read !== "function") return "source_not_private_object"
  if (value.role !== "executor-read") return "source_role_rejected"
  if (typeof value.path === "string" && LAPTOP_PATH.test(value.path)) return "laptop_path_rejected"
  return null
}

export function checkUnattendedCredentialIsolation(input: {
  source: R2Credential
  writer: R2Credential
  bucket: string
  now: number
}): string | null {
  const sourceFailure = checkR2Credential(input.source, { role: "executor-read", bucket: input.bucket }, input.now)
  if (sourceFailure) return sourceFailure
  const writerFailure = checkR2Credential(input.writer, { role: "staging-write", bucket: input.bucket }, input.now)
  if (writerFailure) return writerFailure
  if (input.source.accessKeyId === input.writer.accessKeyId) return "credential_reuse_rejected"
  return null
}

export function privateObjectSourceFromReader(reader: {
  retrieveVerified(baseline: ApprovedMediaBaseline): Promise<{ bytes: Uint8Array }>
}): UnattendedMediaSource {
  return {
    kind: "private-object",
    role: "executor-read",
    read: async (baseline) => (await reader.retrieveVerified(baseline)).bytes,
  }
}

function wipe(bytes: Uint8Array | null) {
  if (bytes && bytes.byteLength > 0) bytes.fill(0)
}

export async function stageApprovedMasterUnattended(input: {
  baseline: Partial<ApprovedMediaBaseline> | null | undefined
  source: unknown
  writer: UnattendedStagingWriter
}): Promise<UnattendedStageResult> {
  const refused = refuseUnattendedSource(input.source)
  if (refused) return { ok: false, code: refused }
  const valid = validateApprovedBaseline(input.baseline)
  if (!valid.ok) return { ok: false, code: valid.code }
  const baseline = valid.baseline
  if (isPublicationProhibitedMedia(baseline.objectKey, baseline.approvedSha256)) {
    return { ok: false, code: "publication_prohibited" }
  }
  const source = input.source as UnattendedMediaSource
  let bytes: Uint8Array | null = null
  let last = "source_unavailable"
  for (let attempt = 1; attempt <= R11_UNATTENDED_SOURCE_ATTEMPTS; attempt += 1) {
    try {
      bytes = await source.read(baseline)
      last = ""
      break
    } catch (error) {
      last = error instanceof R2Error ? error.code : "source_unavailable"
      bytes = null
      if (error instanceof R2Error && error.code !== "retry_exhausted") return { ok: false, code: error.code }
    }
  }
  if (!bytes) return { ok: false, code: last }
  try {
    const observed = {
      objectKey: baseline.objectKey,
      sha256: sha256Of(bytes),
      byteLength: bytes.byteLength,
      contentType: baseline.contentType,
    }
    const verdict = verifyApprovedMedia(baseline, observed)
    if (!verdict.ok) return { ok: false, code: verdict.code }
    const staged = await input.writer.stageVerified(baseline, bytes)
    if (staged.head.objectKey !== baseline.objectKey || staged.head.sha256 !== baseline.approvedSha256 || staged.head.byteLength !== baseline.byteLength) {
      return { ok: false, code: "staged_identity_mismatch" }
    }
    return {
      ok: true,
      objectKey: staged.head.objectKey,
      sha256: staged.head.sha256,
      byteLength: staged.head.byteLength,
      reused: staged.reused,
    }
  } catch (error) {
    return { ok: false, code: error instanceof R2Error ? error.code : "staging_failed" }
  } finally {
    wipe(bytes)
    bytes = null
  }
}
