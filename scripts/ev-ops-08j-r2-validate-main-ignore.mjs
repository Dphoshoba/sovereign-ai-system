#!/usr/bin/env node
/**
 * EV-OPS-08J-R2 read-only validation of the proposed two-file main change.
 * Does not modify main. Evaluates the current main ignore script and the
 * proposed allowlist addition against previous-SHA, missing-SHA, and
 * unexpected-diff cases.
 */
import { execFileSync, execSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const fixture = path.join(
  repoRoot,
  "tests/fixtures/ev-ops-08j-r2/vercel-ignore-build.main.mjs",
)
const MAIN_REVISION = "91f98df3850d7c87d8a3f2aa7e3e15045c3ec390"
const MAIN_SCRIPT_SHA256 =
  "68524a36052c2f5edc232f58daffa00a29a942498bfcbcafca0f87e96e8e0704"
const WORKFLOW = ".github/workflows/ev-ops-youtube-auth-verify.yml"
const IGNORE = "scripts/vercel-ignore-build.mjs"

function sha256(text) {
  return createHash("sha256").update(text).digest("hex")
}

function proposedScript(mainScript) {
  const needle =
    '  "docs/operations/EV_OPS_02_CLOUD_MONITORING_AND_ALERTS.md",\n])'
  if (!mainScript.includes(needle)) {
    throw new Error("main ignore allowlist anchor missing")
  }
  return mainScript.replace(
    needle,
    '  "docs/operations/EV_OPS_02_CLOUD_MONITORING_AND_ALERTS.md",\n  ".github/workflows/ev-ops-youtube-auth-verify.yml",\n])',
  )
}

function git(cwd, args) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim()
}

function makeRepo(scriptText) {
  const dir = mkdtempSync(path.join(tmpdir(), "ev-ops-08j-r2-ignore-"))
  git(dir, ["init"])
  git(dir, ["config", "user.email", "ev-ops-08j-r2@example.invalid"])
  git(dir, ["config", "user.name", "EV-OPS-08J-R2"])
  mkdirSync(path.join(dir, "scripts"), { recursive: true })
  writeFileSync(path.join(dir, IGNORE), scriptText)
  writeFileSync(path.join(dir, "README.md"), "base\n")
  git(dir, ["add", "."])
  git(dir, ["commit", "-m", "base"])
  return dir
}

function commitFiles(dir, files) {
  for (const [rel, contents] of Object.entries(files)) {
    const full = path.join(dir, rel)
    mkdirSync(path.dirname(full), { recursive: true })
    writeFileSync(full, contents)
  }
  git(dir, ["add", "."])
  git(dir, ["commit", "-m", "change"])
  return git(dir, ["rev-parse", "HEAD"])
}

function runIgnore(dir, env) {
  try {
    const stdout = execSync("node scripts/vercel-ignore-build.mjs", {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, ...env },
    })
    return { code: 0, stdout }
  } catch (error) {
    return {
      code: typeof error.status === "number" ? error.status : 1,
      stdout: String(error.stdout || ""),
    }
  }
}

function expectCase(name, actual, expectedCode, failures) {
  if (actual.code !== expectedCode) {
    failures.push(
      `${name}: expected exit ${expectedCode}, got ${actual.code}: ${actual.stdout.trim()}`,
    )
  }
}

const mainScript = readFileSync(fixture, "utf8")
const failures = []
if (sha256(mainScript) !== MAIN_SCRIPT_SHA256) {
  failures.push("fixture hash does not match recorded main ignore script")
}

const patched = proposedScript(mainScript)
const workflowBody = "name: disabled registration stub\n"

function withRepo(scriptText, mutate, check) {
  const dir = makeRepo(scriptText)
  try {
    const base = git(dir, ["rev-parse", "HEAD"])
    const head = mutate(dir)
    check(dir, base, head)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// Current main script, previous SHA present, workflow file only: must build.
withRepo(
  mainScript,
  (dir) => commitFiles(dir, { [WORKFLOW]: workflowBody }),
  (dir, base, head) => {
    expectCase(
      "current-main previous-SHA workflow-only",
      runIgnore(dir, {
        VERCEL_GIT_PREVIOUS_SHA: base,
        VERCEL_GIT_COMMIT_SHA: head,
        VERCEL_GIT_COMMIT_REF: "main",
      }),
      1,
      failures,
    )
  },
)

// Proposed script, previous SHA present, two-file change: must skip.
withRepo(
  mainScript,
  (dir) =>
    commitFiles(dir, {
      [WORKFLOW]: workflowBody,
      [IGNORE]: patched,
    }),
  (dir, base, head) => {
    expectCase(
      "proposed previous-SHA two-file",
      runIgnore(dir, {
        VERCEL_GIT_PREVIOUS_SHA: base,
        VERCEL_GIT_COMMIT_SHA: head,
        VERCEL_GIT_COMMIT_REF: "main",
      }),
      0,
      failures,
    )
  },
)

// Proposed script, previous SHA present, unexpected application diff: must build.
withRepo(
  mainScript,
  (dir) =>
    commitFiles(dir, {
      [WORKFLOW]: workflowBody,
      [IGNORE]: patched,
      "app/unexpected.js": "export {}\n",
    }),
  (dir, base, head) => {
    expectCase(
      "proposed previous-SHA unexpected-diff",
      runIgnore(dir, {
        VERCEL_GIT_PREVIOUS_SHA: base,
        VERCEL_GIT_COMMIT_SHA: head,
        VERCEL_GIT_COMMIT_REF: "main",
      }),
      1,
      failures,
    )
  },
)

// Proposed script, missing previous SHA, tip is the two allowed files: skip.
withRepo(
  mainScript,
  (dir) =>
    commitFiles(dir, {
      [WORKFLOW]: workflowBody,
      [IGNORE]: patched,
    }),
  (dir, _base, head) => {
    expectCase(
      "proposed missing-SHA two-file tip",
      runIgnore(dir, {
        VERCEL_GIT_COMMIT_SHA: head,
        VERCEL_GIT_COMMIT_REF: "main",
      }),
      0,
      failures,
    )
  },
)

// Proposed script, missing previous SHA, unexpected tip file: must build.
withRepo(
  mainScript,
  (dir) =>
    commitFiles(dir, {
      [WORKFLOW]: workflowBody,
      [IGNORE]: patched,
      "app/unexpected.js": "export {}\n",
    }),
  (dir, _base, head) => {
    expectCase(
      "proposed missing-SHA unexpected tip",
      runIgnore(dir, {
        VERCEL_GIT_COMMIT_SHA: head,
        VERCEL_GIT_COMMIT_REF: "main",
      }),
      1,
      failures,
    )
  },
)

// Current main script, missing previous SHA, workflow-only tip: must build.
withRepo(
  mainScript,
  (dir) => commitFiles(dir, { [WORKFLOW]: workflowBody }),
  (dir, _base, head) => {
    expectCase(
      "current-main missing-SHA workflow-only",
      runIgnore(dir, {
        VERCEL_GIT_COMMIT_SHA: head,
        VERCEL_GIT_COMMIT_REF: "main",
      }),
      1,
      failures,
    )
  },
)

// Invalid previous SHA is treated as missing. Proposed two-file tip may skip.
withRepo(
  mainScript,
  (dir) =>
    commitFiles(dir, {
      [WORKFLOW]: workflowBody,
      [IGNORE]: patched,
    }),
  (dir, _base, head) => {
    expectCase(
      "proposed invalid previous-SHA two-file tip",
      runIgnore(dir, {
        VERCEL_GIT_PREVIOUS_SHA: "not-a-sha",
        VERCEL_GIT_COMMIT_SHA: head,
        VERCEL_GIT_COMMIT_REF: "main",
      }),
      0,
      failures,
    )
  },
)

const report = {
  mainRevision: MAIN_REVISION,
  mainIgnoreSha256: MAIN_SCRIPT_SHA256,
  proposedAllowlist: WORKFLOW,
  appliedToMain: false,
  cases: 7,
  failures,
  verdict: failures.length === 0 ? "PASS" : "FAIL",
}
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
if (failures.length) process.exitCode = 1
