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
import { RESOURCE_FILES } from "../../content/biblical-atlas/resource-files"

const CONTENT_TYPES: Record<string, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  zip: "application/zip",
}

export type ResourceDownload = {
  absolutePath: string
  contentType: string
  downloadFilename: string
}

export function resolveResourceDownload(
  id: string,
  resourcesRoot: string,
): ResourceDownload | null {
  const facts = RESOURCE_FILES[id]
  if (!facts) return null

  const root = normalize(resourcesRoot)
  const absolutePath = normalize(join(root, facts.path))
  if (!absolutePath.startsWith(root + sep)) return null // traversal guard (defence in depth)

  const extension = facts.path.slice(facts.path.lastIndexOf(".") + 1).toLowerCase()
  if (extension !== facts.format) return null
  const contentType = CONTENT_TYPES[extension]
  if (!contentType) return null

  const downloadFilename = facts.path.slice(facts.path.lastIndexOf("/") + 1)
  if (!/^[\w .()-]+$/.test(downloadFilename)) return null // safe-filename guard

  return { absolutePath, contentType, downloadFilename }
}
