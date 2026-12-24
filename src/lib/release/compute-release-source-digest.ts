/**
 * Deterministic release-source digest from authorised source inputs.
 * Must stay byte-compatible with scripts/generate-release-manifest.mjs.
 * Runtime consumption uses this statically bundled implementation.
 * It does not dynamically import the generator.
 *
 * Filesystem walks are ignored by Turbopack NFT so a packaged function
 * does not pull the whole repository into the serverless trace.
 */
import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

export const RELEASE_SOURCE_ROOT_FILES = [
  "middleware.ts",
  "package.json",
  "package-lock.json",
  "next.config.ts",
  "tsconfig.json",
  "vercel.json",
  "prisma/schema.prisma",
  "certs/supabase-root-2021.crt",
] as const

export const RELEASE_SOURCE_ROOT_DIRS = ["app", "lib", "src"] as const

const SKIP_NAMES = new Set(["release-manifest.json", "node_modules", ".next"])

function joinRoot(root: string, relative: string) {
  return path.join(/* turbopackIgnore: true */ root, relative)
}

function walk(root: string, relativeDir: string, files: string[]) {
  const abs = joinRoot(root, relativeDir)
  if (!existsSync(/* turbopackIgnore: true */ abs)) return
  for (const name of readdirSync(/* turbopackIgnore: true */ abs)) {
    if (SKIP_NAMES.has(name)) continue
    const relative = path.join(relativeDir, name)
    const full = joinRoot(root, relative)
    const stat = statSync(/* turbopackIgnore: true */ full)
    if (stat.isDirectory()) {
      walk(root, relative, files)
      continue
    }
    if (stat.isFile()) files.push(relative.split(path.sep).join("/"))
  }
}

export function listReleaseSourceFiles(root: string): string[] {
  const files: string[] = []
  for (const file of RELEASE_SOURCE_ROOT_FILES) {
    if (existsSync(/* turbopackIgnore: true */ joinRoot(root, file))) files.push(file)
  }
  for (const dir of RELEASE_SOURCE_ROOT_DIRS) walk(root, dir, files)
  return [...new Set(files)].sort()
}

export function computeReleaseSourceDigest(root: string) {
  const files = listReleaseSourceFiles(root)
  const hash = createHash("sha256")
  for (const relative of files) {
    const bytes = readFileSync(/* turbopackIgnore: true */ joinRoot(root, relative))
    const fileDigest = createHash("sha256").update(bytes).digest("hex")
    hash.update(`${relative}\n${fileDigest}\n`)
  }
  return {
    sourceDigest: hash.digest("hex"),
    sourceFileCount: files.length,
    files,
  }
}

/**
 * Positive evidence that the authorised hashed source tree is complete enough
 * to recompute. A serverless function package can contain app/, src/, and the
 * generator while omitting lib/ and most root files. That incomplete tree
 * must not be treated as the authorised checkout.
 */
export function releaseSourceTreeComplete(root: string): boolean {
  for (const file of RELEASE_SOURCE_ROOT_FILES) {
    if (!existsSync(/* turbopackIgnore: true */ joinRoot(root, file))) return false
  }
  for (const dir of RELEASE_SOURCE_ROOT_DIRS) {
    const abs = joinRoot(root, dir)
    if (!existsSync(/* turbopackIgnore: true */ abs)) return false
    if (!statSync(/* turbopackIgnore: true */ abs).isDirectory()) return false
  }
  return true
}
