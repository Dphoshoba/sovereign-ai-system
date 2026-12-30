# EV-OPS-09 R7 • Inspection only

No deployment, scheduler or upload command is included in this inspection tool.
The R5 executor remains separate and must stay inactive. The combined patch targets
9abff4669d9bb8644ea72d8e4c22cf09166ade4c. Apply it only to a clean isolated checkout.
Do not stack it on R5. CI uses disposable services and simulated Google responses.

## Build on Linux with Node 24

    npm ci --ignore-scripts --no-audit --no-fund
    node_modules/.bin/tsc --strict --skipLibCheck --target es2022 --module commonjs --esModuleInterop --outDir build lib/youtube/cloud-executor/approved-dispatch.ts tests/ev09/*.ts

## Host requirements before a separately authorised connected inspection

Provide a dedicated non-pooled PostgreSQL endpoint on port 5432. Use a TLS-verified,
non-owner read-only login, no superuser or RLS bypass, no inherited writer role.
Verify the role can see all relevant job, post, reservation and reconciliation rows.
An incomplete RLS view cannot establish readiness. Keep all writers and timers stopped.
Compare older receipts and provider IDs before any future activation.

Mount the following files outside the checkout, read-only, accessible only to the
inspection identity. Point EV09_READ_ONLY_MOUNT at that absolute directory.
Never put these files in git, an artifact, logs or chat.

* host.json contains host, database, user, password, optional PEM ca, origin
  (HTTPS object origin without path or trailing slash), and integer maxBytes
  no higher than 268435456. No credentials in URLs.
* reviews/JOB_ID.json is the current Director-signed Envelope defined by
  lib/youtube/cloud-executor/signed-review.ts. Bind a trusted store that reflects
  revocation immediately. A copied approval or the one-off private demo is invalid.
* urls/HEX.json contains key, url and expiresAt. HEX is the lowercase SHA-256 of
  the UTF-8 object key. Supply a GET-only signed URL with at most 15 minutes left.
  It must resolve at the approved origin with the exact object path.
* oauth.json contains client_id, client_secret and refresh_token from the approved
  desktop OAuth client. No service account or demo grant. Restrict outbound access
  to the database, object origin, Google token endpoint and channel identity endpoint.

The manual entry point is node ops/ev09/check-one.cjs --inspect-only JOB_ID.
It downloads media and exchanges a refresh token when connected. It does not upload,
claim, reserve, schedule, persist access tokens or alter queue records. Never run it
in the cloud rehearsal with actual credentials. A failed check means hold.
A successful result is a point-in-time observation only.

## Remaining release gates

Verify the real secret mount, database role and schema, review revocation, storage
throughput, channel identity, operator alerts, legacy queue reconciliation and
authenticated routes in a separately approved environment. Require a fresh signed
decision per publication. Any activation requires separate final approval.
Rollback preparation by removing the inspection mount and stopping the host.
Never clear reservations or automatically retry an ambiguous provider response.

## EV-R11 follow-on

The Cloudflare R2 adapter and GitHub Actions YouTube executor are described in `docs/operations/EV-R11-R2-YOUTUBE.md`. The decisions recorded above are unchanged.
