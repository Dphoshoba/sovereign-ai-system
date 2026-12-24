---
cursor:
  subagentId: "bc-f9122052-a56a-5c24-a9a5-3bae0beaad0f"
---

# EV-OPS-08E-R5 — Configuration reconciliation

**Australia/Adelaide:** Thursday 24 December 2026  
**R4 candidate:** `94d0b5990eef0a858110140986e2cda80f315787`  
**Approved digest:** `e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441` · 2654 files  
**Actual Vercel build digest:** `1e498bc2e3156f4924c0c77ddf9cee03eb9df971962b85a1c6af7daef5bda265` · 2654 files  
**Nothing was deployed or redeployed in this engineering session.**  
**Production project `kqptdgbttfuqkzxzbazw` was not inspected.**

## Accepted Director evidence

Accept and preserve. Do not repeat.

| Item | Recorded result |
| --- | --- |
| R4 candidate | `94d0b5990eef0a858110140986e2cda80f315787` |
| Approved digest | `e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441` |
| Actual Vercel build digest | `1e498bc2e3156f4924c0c77ddf9cee03eb9df971962b85a1c6af7daef5bda265` |
| Approved files | 2654 |
| Actual files | 2654 |
| Authenticated diagnostic | `[release-manifest] modified vercel.json` |
| Added or removed paths | None reported |
| Integrity safeguard | The mismatched application did not become READY |
| Previous deployment authorisation | Consumed |

The approved digest is not replaced with `1e498bc2…`.

## M1 — Transformation finding

**Exact transformation: NOT_ESTABLISHED.**

Confirmed observations:

- The Director diagnostic names only modified root `vercel.json`. File count stayed 2654. No added or removed paths were reported.
- The committed R4 inventory records raw `vercel.json` SHA-256 `aa42decb050d83c68e5df4a61b2b3ea84935b558c7f69a00d1487540429a4696` and size 194. The authorised checkout still matches those bytes: LF, trailing newline, two authorised cron entries.
- Nested `app/api/ai/scheduler/run-and-execute/vercel.json` is a different hashed path and was not named in the diagnostic.
- The held evidence does not include the Vercel build bytes, size, or SHA-256 of the modified `vercel.json`. The digest is not invertible to those bytes.

Authoritative checks performed without deploying:

| Check | Result |
| --- | --- |
| Local `tar`/`gzip`, Python tar, and `git archive` roundtrip of committed `vercel.json` | Bytes identical. SHA-256 remained `aa42decb…` |
| Vercel CLI 69.8.0 native binary, `createTgzFiles` | Packs listed paths with `tar-fs` and gzip. No content rewrite in that function |
| Vercel CLI 69.8.0 `compileVercelConfig` | If root `vercel.json` exists and no TOML or TS config exists, returns that path with `wasCompiled` false. TOML/TS compilation writes `.vercel/vercel.json`, not root `vercel.json` |
| Vercel CLI 69.8.0 `normalizeConfig` | Rewrites route/rewrite/redirect/header shape in memory. Committed `vercel.json` has only `crons` |
| Default `framework`/`installCommand` `vercel.json` string in the CLI binary | Belongs to the `vc-dev-tunnel` fixture, not project deploy rewriting |
| Official `vercel.json` docs | `$schema` is optional and added by the author. Crons remain declarative `path` and `schedule` |
| Official cron docs | Cron jobs call the production deployment. This programme did not change schedules |
| Official build-cache docs | Restored cache is builder output, `node_modules`, framework cache, and `.vercel/cache`. Source `vercel.json` is not listed as a cached source file |
| `.vercelignore` | Does not exclude `vercel.json` |

Classification:

- Formatting-only change: **not confirmed**. Common restyles did not reproduce `1e498bc2…`.
- Configuration augmentation, including `$schema` or framework settings: **not confirmed**. Those fixtures did not reproduce the observed digest.
- Cron transformation: **not confirmed**. Reordered crons and key-swapped cron objects did not reproduce the observed digest.
- Actual semantic change: **not confirmed and not excluded**. The observed bytes were not retained.

## M2 — Fingerprint reproduction

The committed R4 inventory recomputes exactly to the approved digest `e997e2b101423caaf5754c5ba2c5b853d3ba73d5ce6b96170113c4ecba7bd441` / 2654.

**Observed digest `1e498bc2e3156f4924c0c77ddf9cee03eb9df971962b85a1c6af7daef5bda265` was not reproduced.**

Controlled substitutions of root `vercel.json` against the committed inventory produced no match. Tested classes included identical bytes, missing trailing newline, CRLF, compact JSON, pretty JSON, tabs, sorted keys, UTF-8 BOM, `$schema` insertion, reversed cron order, swapped cron keys, added framework/install/build/output/ignore/regions properties, empty object, schema-only object, schedules-key rewrite, PowerShell `ConvertTo-Json`, UTF-16, and escaped slashes. Earlier first-pass fixtures also failed to match. Exact reproduction remains unavailable because the Vercel build bytes were not held.

Hypotheses that remain unproven:

- A Vercel-only rewrite of root `vercel.json` after upload and before the release-manifest step
- A build-cache restore that is not described by the current public cache inventory
- Another byte change whose contents were not recorded

No verified transformation is authorised to pass the byte-level gate.

## Consequence for the next Preview decision

A later controlled Preview of the same hashed `vercel.json` can fail closed again if the Vercel build tree still presents different `vercel.json` bytes. R5 keeps that fail-closed result and adds sanitised diagnostics so the next failure can record expected and observed size and SHA-256, JSON parse success, semantic equality, property paths, and cron integrity. That evidence is required before any transformation can be accepted.
