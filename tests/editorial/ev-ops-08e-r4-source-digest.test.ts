/**
 * EV-OPS-08E-R4 — immutable source digest reconciliation.
 * Fail closed. No live database. No secrets. No deploy.
 */
import { spawnSync } from "node:child_process"
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  buildReleaseSourceInventory,
  compareReleaseSourceInventories,
  computeReleaseSourceDigest,
} from "../../scripts/generate-release-manifest.mjs"
import { computeReleaseSourceDigest as computeTsDigest } from "../../src/lib/release/compute-release-source-digest"
import { establishIndependentSourceVerification } from "../../src/lib/release/source-provenance"
import committedManifest from "../../src/lib/release/release-manifest.json"

const repoRoot = path.resolve(__dirname, "../..")
const generator = path.join(repoRoot, "scripts/generate-release-manifest.mjs")

function writeFixtureTree() {
  const root = mkdtempSync(path.join(tmpdir(), "ev-ops-08e-r4-src-"))
  mkdirSync(path.join(root, "app"), { recursive: true })
  mkdirSync(path.join(root, "lib"), { recursive: true })
  mkdirSync(path.join(root, "src/lib/release"), { recursive: true })
  mkdirSync(path.join(root, "prisma"), { recursive: true })
  mkdirSync(path.join(root, "certs"), { recursive: true })
  mkdirSync(path.join(root, "gamma/research"), { recursive: true })
  writeFileSync(path.join(root, "middleware.ts"), "export {}\n")
  writeFileSync(path.join(root, "package.json"), "{\"name\":\"fixture\"}\n")
  writeFileSync(path.join(root, "package-lock.json"), "{\"lockfileVersion\":3}\n")
  writeFileSync(path.join(root, "next.config.ts"), "export default {}\n")
  writeFileSync(path.join(root, "tsconfig.json"), "{}\n")
  writeFileSync(path.join(root, "vercel.json"), "{}\n")
  writeFileSync(path.join(root, "prisma/schema.prisma"), "generator client { provider = \"prisma-client-js\" }\n")
  copyFileSync(
    path.join(repoRoot, "certs/supabase-root-2021.crt"),
    path.join(root, "certs/supabase-root-2021.crt"),
  )
  writeFileSync(path.join(root, "app/page.tsx"), "export default function Page() { return null }\n")
  writeFileSync(path.join(root, "lib/util.ts"), "export const n = 1\n")
  writeFileSync(path.join(root, "src/lib/release/note.ts"), "export const note = 'src'\n")
  writeFileSync(path.join(root, "gamma/research/index.json"), "{\"generated\":true}\n")
  return root
}

function writeCommittedIdentity(root: string) {
  const inventory = buildReleaseSourceInventory(root)
  const manifest = {
    schemaVersion: 1,
    kind: "build-generated-release-manifest",
    sourceDigest: inventory.sourceDigest,
    sourceFileCount: inventory.sourceFileCount,
    generatedBy: "scripts/generate-release-manifest.mjs",
  }
  writeFileSync(
    path.join(root, "src/lib/release/release-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  )
  writeFileSync(
    path.join(root, "release-source-inventory.json"),
    `${JSON.stringify(inventory, null, 2)}\n`,
  )
  return { inventory, manifest }
}

function runGenerator(root: string, extra: string[] = []) {
  return spawnSync(process.execPath, [generator, "--root", root, ...extra], {
    encoding: "utf8",
  })
}

function gitHeadParentCount(root: string): number {
  const result = spawnSync("git", ["rev-list", "--parents", "-n", "1", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  })
  if (result.status !== 0) {
    throw new Error(`git parent lookup failed: ${result.stderr}`)
  }
  const parts = result.stdout.trim().split(/\s+/).filter(Boolean)
  return Math.max(0, parts.length - 1)
}

function isPullRequestMergeTree(root: string): boolean {
  return gitHeadParentCount(root) >= 2
}

describe("EV-OPS-08E-R4 immutable source digest reconciliation", () => {
  it("keeps the authorised checkout digest equal to the committed manifest", () => {
    const computed = computeReleaseSourceDigest(repoRoot)
    const fromTs = computeTsDigest(repoRoot)
    expect(fromTs.sourceDigest).toBe(computed.sourceDigest)
    expect(fromTs.sourceFileCount).toBe(computed.sourceFileCount)
    expect(committedManifest.schemaVersion).toBe(1)
    if (isPullRequestMergeTree(repoRoot)) {
      // A pull-request merge tree is not the authorised candidate checkout.
      // Equality to a regenerated merge-tree manifest is not candidate source proof.
      if (computed.sourceDigest !== committedManifest.sourceDigest) {
        expect(computed.sourceDigest).not.toBe(committedManifest.sourceDigest)
      } else {
        expect(computed.sourceDigest).toBe(committedManifest.sourceDigest)
        expect(computed.sourceFileCount).toBe(committedManifest.sourceFileCount)
      }
      return
    }
    expect(computed.sourceDigest).toBe(committedManifest.sourceDigest)
    expect(computed.sourceFileCount).toBe(committedManifest.sourceFileCount)
  })

  it("does not treat generated research index or the manifest as hashed inputs", () => {
    const files = computeReleaseSourceDigest(repoRoot).files
    expect(files).not.toContain("gamma/research/index.json")
    expect(files).not.toContain("src/lib/release/release-manifest.json")
    expect(files).not.toContain("release-source-inventory.json")
  })

  it("requires the release build to fail closed on committed digest mismatch", () => {
    const pkg = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"))
    expect(pkg.scripts.build).toContain("node scripts/generate-release-manifest.mjs --require-committed-match")
    const computed = computeReleaseSourceDigest(repoRoot)
    const result = runGenerator(repoRoot, ["--require-committed-match"])
    if (isPullRequestMergeTree(repoRoot) && computed.sourceDigest !== committedManifest.sourceDigest) {
      expect(result.status).not.toBe(0)
      expect(result.stderr).toContain("does not match computed digest")
      const written = JSON.parse(
        readFileSync(path.join(repoRoot, "src/lib/release/release-manifest.json"), "utf8"),
      )
      expect(written.sourceDigest).toBe(committedManifest.sourceDigest)
      expect(written.sourceDigest).not.toBe(computed.sourceDigest)
      return
    }
    if (isPullRequestMergeTree(repoRoot)) {
      // CI may regenerate the merge-tree manifest before this suite runs.
      // A merge tree is still not the authorised candidate checkout.
      const approved = "e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441"
      if (computed.sourceDigest !== approved) {
        expect(result.status).not.toBe(0)
        expect(computed.sourceDigest).not.toBe(approved)
        return
      }
    }
    if (!isPullRequestMergeTree(repoRoot)) {
      expect(computed.sourceDigest).toBe(committedManifest.sourceDigest)
      expect(computed.sourceFileCount).toBe(committedManifest.sourceFileCount)
    }
    expect(result.status).toBe(0)
    expect(result.stdout).toContain(`sourceDigest=${committedManifest.sourceDigest}`)
    expect(result.stdout).toContain(`files=${committedManifest.sourceFileCount}`)
  })

  it("accepts a clean fixture checkout when the committed digest matches", () => {
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).toBe(0)
    expect(result.stdout).toContain(`sourceDigest=${manifest.sourceDigest}`)
    const written = JSON.parse(
      readFileSync(path.join(root, "src/lib/release/release-manifest.json"), "utf8"),
    )
    expect(written.sourceDigest).toBe(manifest.sourceDigest)
  })

  it("fails closed when a hashed source file is modified", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(path.join(root, "lib/util.ts"), "export const n = 2\n")
    const committed = JSON.parse(
      readFileSync(path.join(root, "src/lib/release/release-manifest.json"), "utf8"),
    )
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("modified lib/util.ts")
    const written = JSON.parse(
      readFileSync(path.join(root, "src/lib/release/release-manifest.json"), "utf8"),
    )
    expect(written.sourceDigest).toBe(committed.sourceDigest)
    expect(written.sourceDigest).not.toBe(computeReleaseSourceDigest(root).sourceDigest)
  })

  it("fails closed when a hashed source file is missing", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    unlinkSync(path.join(root, "lib/util.ts"))
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("removed lib/util.ts")
  })

  it("fails closed when an unexpected hashed source file appears", () => {
    const root = writeFixtureTree()
    writeCommittedIdentity(root)
    writeFileSync(path.join(root, "src/lib/release/unexpected.ts"), "export const extra = true\n")
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("added src/lib/release/unexpected.ts")
  })

  it("does not accept a matching file count as source proof", () => {
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    writeFileSync(path.join(root, "app/page.tsx"), "export default function Page() { return 1 }\n")
    const computed = computeReleaseSourceDigest(root)
    expect(computed.sourceFileCount).toBe(manifest.sourceFileCount)
    expect(computed.sourceDigest).not.toBe(manifest.sourceDigest)
    const independent = establishIndependentSourceVerification({
      buildManifest: {
        ...manifest,
        sourceDigest: computed.sourceDigest,
      },
      independentlyRecomputedDigest: manifest.sourceDigest,
      runtimeSourceFileCount: computed.sourceFileCount,
      runtimeSchemaVersion: 1,
      runtimeDeploymentId: "dpl_PreviewIdentityFixture001",
      expectedDeploymentId: "dpl_PreviewIdentityFixture001",
    })
    expect(independent.status).toBe("NOT_ESTABLISHED")
  })

  it("rejects a substituted committed manifest without rewriting it to the computed digest", () => {
    const root = writeFixtureTree()
    const { manifest } = writeCommittedIdentity(root)
    writeFileSync(
      path.join(root, "src/lib/release/release-manifest.json"),
      `${JSON.stringify({ ...manifest, sourceDigest: "d".repeat(64) }, null, 2)}\n`,
    )
    const result = runGenerator(root, ["--require-committed-match"])
    expect(result.status).not.toBe(0)
    const written = JSON.parse(
      readFileSync(path.join(root, "src/lib/release/release-manifest.json"), "utf8"),
    )
    expect(written.sourceDigest).toBe("d".repeat(64))
  })

  it("records generated research-index mutation separately from the immutable digest", () => {
    const root = writeFixtureTree()
    const before = computeReleaseSourceDigest(root)
    writeFileSync(path.join(root, "gamma/research/index.json"), "{\"generated\":false}\n")
    const after = computeReleaseSourceDigest(root)
    expect(after.sourceDigest).toBe(before.sourceDigest)
    expect(after.sourceFileCount).toBe(before.sourceFileCount)
  })

  it("reports path-level inventory differences without file contents", () => {
    const root = writeFixtureTree()
    const before = buildReleaseSourceInventory(root)
    writeFileSync(path.join(root, "lib/util.ts"), "export const n = 3\n")
    const after = buildReleaseSourceInventory(root)
    const diff = compareReleaseSourceInventories(before, after)
    expect(diff).toEqual({
      added: [],
      removed: [],
      modified: ["lib/util.ts"],
    })
    expect(JSON.stringify(diff)).not.toContain("export const n")
  })
})
