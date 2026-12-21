/**
 * Pure resource-download resolver (EV-ATLAS-05 §9). The endpoint adds auth;
 * this module owns the allowlist/path/content-type invariants so they are
 * unit-testable without Supabase:
 * - ids resolve ONLY through the generated registry (exact match — user
 *   input never touches the filesystem),
 * - resolved paths must stay inside the resources root (defence in depth),
 * - extension must match the registered format (content-type validation),
 * - download filename is the registry basename (flat, ASCII, no headers).
 */
import { join, normalize, sep } from "node:path"
import {
  ATLAS_INTERACTIVE_TOOLS,
  ATLAS_TEACHING_RESOURCES,
  EPILOGUE_RESOURCE_COLLECTION,
  REGENERATED_V1_RESOURCES,
} from "../../content/biblical-atlas/resources"
import { RESOURCE_FILES } from "../../content/biblical-atlas/resource-files"
import { REGENERATED_FILES } from "../../content/biblical-atlas/regenerated-files"
import type { AtlasResourceFileFacts } from "./types"

const CONTENT_TYPES: Record<string, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  zip: "application/zip",
  json: "application/json",
  md: "text/markdown; charset=utf-8",
}

/** Single allowlist chain: URL resource id → registry entry → generated file facts. */
const REGISTRY_BY_ID = new Map(
  [
    ...ATLAS_TEACHING_RESOURCES,
    ...ATLAS_INTERACTIVE_TOOLS,
    ...EPILOGUE_RESOURCE_COLLECTION.resources,
    ...REGENERATED_V1_RESOURCES,
  ].map((resource) => [resource.id, resource]),
)

export type ResourceDownload = {
  absolutePath: string
  contentType: string
  downloadFilename: string
}

function resolveFromFacts(
  facts: AtlasResourceFileFacts | undefined,
  root: string,
): ResourceDownload | null {
  if (!facts) return null
  const normalizedRoot = normalize(root)
  const absolutePath = normalize(join(normalizedRoot, facts.path))
  if (!absolutePath.startsWith(normalizedRoot + sep)) return null // traversal guard (defence in depth)

  const extension = facts.path.slice(facts.path.lastIndexOf(".") + 1).toLowerCase()
  if (extension !== facts.format) return null
  const contentType = CONTENT_TYPES[extension]
  if (!contentType) return null

  const downloadFilename = facts.path.slice(facts.path.lastIndexOf("/") + 1)
  if (!/^[\w .()-]+$/.test(downloadFilename)) return null // safe-filename guard

  return { absolutePath, contentType, downloadFilename }
}

/**
 * Two fixed delivery roots, both repo-internal and allowlist-bound: the imported
 * originals (content/biblical-atlas/resources) and the reconciled regenerated
 * collection v1 (docs/biblical-atlas/regenerated-collection/v1). User input never
 * touches the filesystem — ids resolve only through the generated registries.
 */
export function resolveResourceDownload(
  id: string,
  resourcesRoot: string,
  regeneratedRoot: string,
): ResourceDownload | null {
  const resource = REGISTRY_BY_ID.get(id)
  if (!resource?.fileId) return null
  return (
    resolveFromFacts(RESOURCE_FILES[resource.fileId], resourcesRoot) ??
    resolveFromFacts(REGENERATED_FILES[resource.fileId], regeneratedRoot)
  )
}
