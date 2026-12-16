/**
 * EV-ATLAS-01 — Registry validation.
 *
 * Hand-rolled validators (repository convention; see lib/publishing and
 * lib/research guards). Returns human-readable problem lists; empty = valid.
 */

import type { AtlasChapter, AtlasResource } from "./types"

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/
const ARTWORK_STATES = new Set([
  "unavailable",
  "imported",
  "pending-review",
  "corrections-required",
  "verified",
  "approved",
])

export const EXPECTED_CHAPTER_COUNT = 10

function validateResource(resource: AtlasResource, chapterLabel: string): string[] {
  const problems: string[] = []
  if (!resource.id.trim()) problems.push(`${chapterLabel}: resource id is empty.`)
  if (!resource.title.trim()) problems.push(`${chapterLabel}: resource title is empty.`)
  if (resource.status === "available" && !resource.href) {
    problems.push(`${chapterLabel}: resource "${resource.id}" is available but has no href.`)
  }
  if (resource.status === "unavailable" && resource.href) {
    problems.push(`${chapterLabel}: unavailable resource "${resource.id}" must not carry an href.`)
  }
  if (resource.status === "unavailable" && !resource.note?.trim()) {
    problems.push(`${chapterLabel}: unavailable resource "${resource.id}" needs an explanatory note.`)
  }
  return problems
}

/** Validate a single chapter record. Empty array = valid. */
export function validateAtlasChapter(chapter: AtlasChapter): string[] {
  const label = `Chapter "${chapter.slug || chapter.id || "?"}"`
  const problems: string[] = []

  if (!chapter.id.trim()) problems.push(`${label}: id is empty.`)
  if (!chapter.slug.trim()) problems.push(`${label}: slug is empty.`)
  else if (!SLUG_PATTERN.test(chapter.slug)) {
    problems.push(`${label}: slug "${chapter.slug}" is not lower-case kebab.`)
  }
  if (!Number.isInteger(chapter.sequence) || chapter.sequence < 1) {
    problems.push(`${label}: sequence must be a positive integer.`)
  }
  if (!chapter.title.trim()) problems.push(`${label}: title is empty.`)
  if (!SEMVER_PATTERN.test(chapter.contentVersion)) {
    problems.push(`${label}: contentVersion "${chapter.contentVersion}" is not semver.`)
  }
  if (!chapter.provenance.trim()) problems.push(`${label}: provenance is empty.`)

  for (const scripture of chapter.foundationalScriptures) {
    if (!scripture.reference.trim() || !scripture.translation.trim()) {
      problems.push(`${label}: every scripture reference needs a reference and a translation.`)
    }
  }
  for (const illustration of chapter.illustrations) {
    if (!illustration.alt.trim()) {
      problems.push(`${label}: illustration "${illustration.src}" is missing alt text.`)
    }
    if (!ARTWORK_STATES.has(illustration.artworkState)) {
      problems.push(
        `${label}: illustration "${illustration.src}" has unknown artwork state "${illustration.artworkState}".`,
      )
    }
    if (!illustration.src.trim()) {
      problems.push(`${label}: illustration is missing a source path.`)
    }
  }
  for (const resource of chapter.resources) {
    problems.push(...validateResource(resource, label))
  }

  const editorial = chapter.review.editorial
  if (editorial.status === "approved" && (!editorial.approvedBy || !editorial.approvedAt)) {
    problems.push(`${label}: editorial approval must record approver identity and timestamp.`)
  }
  for (const [name, record] of [
    ["scripture", chapter.review.scripture],
    ["artwork", chapter.review.artwork],
  ] as const) {
    if (record.status === "verified" && (!record.verifiedBy || !record.verifiedAt)) {
      problems.push(`${label}: ${name} verification must record verifier identity and timestamp.`)
    }
  }
  return problems
}

/** Validate the whole registry: count, uniqueness, sequence, cross-references. */
export function validateAtlasRegistry(chapters: readonly AtlasChapter[]): string[] {
  const problems: string[] = []

  if (chapters.length !== EXPECTED_CHAPTER_COUNT) {
    problems.push(`Registry must contain exactly ${EXPECTED_CHAPTER_COUNT} chapters (found ${chapters.length}).`)
  }

  const ids = new Set<string>()
  const slugs = new Set<string>()
  const sequences = new Set<number>()
  for (const chapter of chapters) {
    problems.push(...validateAtlasChapter(chapter))
    if (ids.has(chapter.id)) problems.push(`Duplicate chapter id "${chapter.id}".`)
    if (slugs.has(chapter.slug)) problems.push(`Duplicate chapter slug "${chapter.slug}".`)
    if (sequences.has(chapter.sequence)) problems.push(`Duplicate chapter sequence ${chapter.sequence}.`)
    ids.add(chapter.id)
    slugs.add(chapter.slug)
    sequences.add(chapter.sequence)
  }

  for (let expected = 1; expected <= chapters.length; expected += 1) {
    if (!sequences.has(expected)) problems.push(`Registry is missing sequence ${expected}.`)
  }

  for (const chapter of chapters) {
    for (const related of chapter.relatedChapterIds) {
      if (!ids.has(related)) {
        problems.push(`Chapter "${chapter.slug}" references unknown related chapter "${related}".`)
      }
    }
  }

  return problems
}
