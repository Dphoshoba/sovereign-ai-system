#!/usr/bin/env node
/**
 * Build-generated release manifest from actual source inputs.
 * Does not read secrets. Does not treat supplied GitHub metadata as verification.
 */
import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const OUTPUT = path.join(repoRoot, "src/lib/release/release-manifest.json")

const ROOT_FILES = [
  "middleware.ts",
  "package.json",
  "package-lock.json",
  "next.config.ts",
  "tsconfig.json",
  "vercel.json",
  "prisma/schema.prisma",
  "certs/supabase-root-2021.crt",
]

const ROOT_DIRS = ["app", "lib", "src"]

const SKIP_NAMES = new Set(["release-manifest.json", "node_modules", ".next"])

function walk(root, relativeDir, files) {
  const abs = path.join(root, relativeDir)
  if (!existsSync(abs)) return
  for (const name of readdirSync(abs)) {
    if (SKIP_NAMES.has(name)) continue
    const relative = path.join(relativeDir, name)
    const full = path.join(root, relative)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      walk(root, relative, files)
      continue
    }
    if (stat.isFile()) files.push(relative.split(path.sep).join("/"))
  }
}

export function listReleaseSourceFiles(root = repoRoot) {
  const files = []
  for (const file of ROOT_FILES) {
    if (existsSync(path.join(root, file))) files.push(file)
  }
  for (const dir of ROOT_DIRS) walk(root, dir, files)
  return [...new Set(files)].sort()
}

export function computeReleaseSourceDigest(root = repoRoot) {
  const files = listReleaseSourceFiles(root)
  const hash = createHash("sha256")
  for (const relative of files) {
    const bytes = readFileSync(path.join(root, relative))
    const fileDigest = createHash("sha256").update(bytes).digest("hex")
    hash.update(`${relative}\n${fileDigest}\n`)
  }
  return {
    sourceDigest: hash.digest("hex"),
    sourceFileCount: files.length,
    files,
  }
}

export function buildReleaseManifest(root = repoRoot) {
  const computed = computeReleaseSourceDigest(root)
  return {
    schemaVersion: 1,
    kind: "build-generated-release-manifest",
    sourceDigest: computed.sourceDigest,
    sourceFileCount: computed.sourceFileCount,
    generatedBy: "scripts/generate-release-manifest.mjs",
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const manifest = buildReleaseManifest()
  writeFileSync(OUTPUT, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(
    `[release-manifest] wrote sourceDigest=${manifest.sourceDigest} files=${manifest.sourceFileCount}`,
  )
}
