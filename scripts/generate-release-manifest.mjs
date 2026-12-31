#!/usr/bin/env node
/**
 * Build-generated release manifest from actual source inputs.
 * Does not read secrets. Does not treat supplied GitHub metadata as verification.
 *
 * Immutable source identity is the digest of the authorised hashed inputs.
 * Generated build artifacts such as gamma/research/index.json, Prisma Client,
 * and this manifest itself are outside that digest.
 *
 * Release builds must fail closed when the computed digest does not match the
 * committed manifest. A matching file count is not source proof.
 */
import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  evaluatePreviewConfigurationException,
  formatConfigDiagnostic,
  formatPreviewExceptionProvenance,
  inspectCheckoutVercelConfig,
  readVercelJsonBytes,
} from "./release-config-provenance.mjs"

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const OUTPUT = path.join(repoRoot, "src/lib/release/release-manifest.json")
const INVENTORY_OUTPUT = path.join(repoRoot, "release-source-inventory.json")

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

export const GENERATED_BUILD_ARTIFACTS = [
  "src/lib/release/release-manifest.json",
  "release-source-inventory.json",
  "gamma/research/index.json",
]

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

export function buildReleaseSourceInventory(root = repoRoot) {
  const files = listReleaseSourceFiles(root)
  const hash = createHash("sha256")
  const inventoryFiles = []
  for (const relative of files) {
    const bytes = readFileSync(path.join(root, relative))
    const fileDigest = createHash("sha256").update(bytes).digest("hex")
    inventoryFiles.push({
      path: relative,
      sha256: fileDigest,
      size: bytes.length,
    })
    hash.update(`${relative}\n${fileDigest}\n`)
  }
  return {
    schemaVersion: 1,
    kind: "release-source-inventory",
    sourceDigest: hash.digest("hex"),
    sourceFileCount: files.length,
    generatedArtifacts: GENERATED_BUILD_ARTIFACTS,
    files: inventoryFiles,
  }
}

export function computeReleaseSourceDigest(root = repoRoot) {
  const inventory = buildReleaseSourceInventory(root)
  return {
    sourceDigest: inventory.sourceDigest,
    sourceFileCount: inventory.sourceFileCount,
    files: inventory.files.map((file) => file.path),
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

export function compareReleaseSourceInventories(expected, actual) {
  const expectedFiles = new Map((expected?.files || []).map((file) => [file.path, file]))
  const actualFiles = new Map((actual?.files || []).map((file) => [file.path, file]))
  const added = [...actualFiles.keys()].filter((file) => !expectedFiles.has(file)).sort()
  const removed = [...expectedFiles.keys()].filter((file) => !actualFiles.has(file)).sort()
  const modified = [...actualFiles.keys()]
    .filter((file) => expectedFiles.has(file) && expectedFiles.get(file).sha256 !== actualFiles.get(file).sha256)
    .sort()
  return { added, removed, modified }
}

function readJsonIfPresent(filePath) {
  if (!existsSync(filePath)) return null
  return JSON.parse(readFileSync(filePath, "utf8"))
}

function argFlag(name) {
  return process.argv.includes(name)
}

function argValue(name) {
  const idx = process.argv.indexOf(name)
  if (idx < 0 || idx + 1 >= process.argv.length) return null
  return process.argv[idx + 1]
}

function printPathDiff(diff) {
  for (const file of diff.added) console.error(`[release-manifest] added ${file}`)
  for (const file of diff.removed) console.error(`[release-manifest] removed ${file}`)
  for (const file of diff.modified) console.error(`[release-manifest] modified ${file}`)
}

function expectedVercelInventoryFile(inventory) {
  return (inventory?.files || []).find((file) => file.path === "vercel.json") || null
}

function writeConfigDiagnostic(root, diagnostic) {
  const outputPath = path.join(root, "release-config-diagnostic.json")
  writeFileSync(outputPath, `${JSON.stringify(diagnostic, null, 2)}\n`)
}

function emitConfigDiagnostic(root, inventory) {
  const inspection = inspectCheckoutVercelConfig(root, expectedVercelInventoryFile(inventory))
  console.error(formatConfigDiagnostic(inspection.diagnostic))
  writeConfigDiagnostic(root, inspection.diagnostic)
  return inspection
}

function enforceAuthorisedConfiguration(root, inventory) {
  const inspection = inspectCheckoutVercelConfig(root, expectedVercelInventoryFile(inventory))
  if (!inspection.enforce) return inspection
  if (!inspection.present || !inspection.validation.ok || !inspection.byteMatch) {
    console.error("[release-config] authorised vercel.json contract failed")
    console.error(formatConfigDiagnostic(inspection.diagnostic))
    writeConfigDiagnostic(root, inspection.diagnostic)
    process.exit(1)
  }
  return inspection
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const root = argValue("--root") ? path.resolve(argValue("--root")) : repoRoot
  const output = argValue("--output")
    ? path.resolve(argValue("--output"))
    : path.join(root, "src/lib/release/release-manifest.json")
  const inventoryOutput = argValue("--inventory-output")
    ? path.resolve(argValue("--inventory-output"))
    : path.join(root, "release-source-inventory.json")
  const requireCommittedMatch = argFlag("--require-committed-match")
  const inventory = buildReleaseSourceInventory(root)
  const manifest = {
    schemaVersion: 1,
    kind: "build-generated-release-manifest",
    sourceDigest: inventory.sourceDigest,
    sourceFileCount: inventory.sourceFileCount,
    generatedBy: "scripts/generate-release-manifest.mjs",
  }

  if (requireCommittedMatch) {
    const committed = readJsonIfPresent(output)
    if (!committed || committed.kind !== "build-generated-release-manifest") {
      console.error("[release-manifest] committed manifest is missing or invalid")
      process.exit(1)
    }
    if (
      committed.sourceDigest !== manifest.sourceDigest ||
      Number(committed.sourceFileCount) !== manifest.sourceFileCount ||
      Number(committed.schemaVersion) !== 1
    ) {
      console.error(
        `[release-manifest] committed digest ${committed.sourceDigest} files=${committed.sourceFileCount} does not match computed digest ${manifest.sourceDigest} files=${manifest.sourceFileCount}`,
      )
      const committedInventory = readJsonIfPresent(inventoryOutput)
      if (committedInventory?.files) {
        const diff = compareReleaseSourceInventories(committedInventory, inventory)
        printPathDiff(diff)
        if (diff.modified.includes("vercel.json") || diff.removed.includes("vercel.json") || diff.added.includes("vercel.json")) {
          emitConfigDiagnostic(root, committedInventory)
        }
        const exception = evaluatePreviewConfigurationException({
          observedBytes: readVercelJsonBytes(root),
          committedInventory,
          computedInventory: inventory,
          env: process.env,
        })
        if (
          exception.accepted &&
          diff.added.length === 0 &&
          diff.removed.length === 0 &&
          diff.modified.length === 1 &&
          diff.modified[0] === "vercel.json" &&
          Number(committed.sourceFileCount) === manifest.sourceFileCount
        ) {
          console.error(formatPreviewExceptionProvenance(exception))
          console.log(
            `[release-manifest] preserved approved sourceDigest=${committed.sourceDigest} files=${committed.sourceFileCount}`,
          )
          process.exit(0)
        }
      } else {
        console.error("[release-manifest] committed inventory is absent; file-level diff unavailable")
        emitConfigDiagnostic(root, null)
      }
      process.exit(1)
    }
    const committedInventory = readJsonIfPresent(inventoryOutput)
    enforceAuthorisedConfiguration(root, committedInventory)
  }

  writeFileSync(output, `${JSON.stringify(manifest, null, 2)}\n`)
  writeFileSync(inventoryOutput, `${JSON.stringify(inventory, null, 2)}\n`)
  console.log(
    `[release-manifest] wrote sourceDigest=${manifest.sourceDigest} files=${manifest.sourceFileCount}`,
  )
}
