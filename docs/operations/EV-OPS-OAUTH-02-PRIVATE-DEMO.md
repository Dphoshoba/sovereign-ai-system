# EV-OPS-OAUTH-02 — Private desktop demonstration path

This note is the repository operating contract for the isolated Google OAuth demonstration. It does **not** authorise a live OAuth grant, a live upload, verification submission, production change, or publication automation.

Production publication automation remains **NO-GO**.

OAUTH-02A authorises an isolated offline rehearsal only.

OAUTH-02C pins the publishing destination. The OAuth application name remains **Echoes & Visions**. The YouTube channel is **The Automation Architect**, handle **@AutomationArchitectLab**, channel ID **UCmbd1bGgHpnV7RNXd6qG5hg**. Exact channel ID matching is required. See `docs/operations/EV-OPS-OAUTH-02C.md`.

## What this path is for

Google needs a later screen recording of the desktop operator workflow:

1. Public homepage and privacy section, showing that readers do not connect Google.
2. Desktop authorisation through `node scripts/youtube-auth.js`.
3. Channel identification through `node scripts/youtube-auth.js --verify`.
4. A human approval record for the approved sample.
5. One private, unscheduled upload through the application, only after separate Director authorisation.
6. Studio confirmation that the video is private and unscheduled.
7. Privacy, revocation, and deletion instructions.

This milestone prepares the path and stops at Director acceptance readiness.

## Hard boundaries

- Do not change the public website release, Google Cloud client, audience, consent screen, billing, or OAuth scopes.
- Do not place, print, rotate, or delete production credentials or token files from this note.
- Do not run the YouTube media worker, claim jobs, or change a production schedule.
- Do not use `src/lib/youtube/upload.local.ts` for the demonstration. That path loads a stored `YouTubePost` and can send `publishAt` when `scheduledFor` is set.
- Do not use a mocked provider response as proof of a live upload.
- Do not film credentials, callback codes, token files, private email, password entry, or notifications.
- Do not pass `--dry-run` and `--execute-live` together. That combination is refused before credential access or provider calls.

## Why a separate upload path exists

`scripts/youtube-auth.js` already requests:

- `https://www.googleapis.com/auth/youtube.upload`
- `https://www.googleapis.com/auth/youtube.readonly`

and identifies the signed-in channel with `channels.list` and `mine: true`.

`--verify` reports both granted scopes, the channel title, handle, and public channel id. It compares those values to The Automation Architect / `@AutomationArchitectLab` / `UCmbd1bGgHpnV7RNXd6qG5hg` and fails closed on mismatch. Echoes & Visions remains the OAuth application name, not the publishing channel title.

The production local uploader remains unchanged.

## Isolated directory structure

Use a separate desktop user profile and a clean checkout. Required layout after later authorised placement:

```text
<isolated-checkout>/
  .ev-oauth-02-isolated
  demo-media/EV-private-test.mp4
  credentials/youtube-oauth.json     # placed later; never print
  credentials/youtube-token.json     # written later by youtube-auth.js; never print
  docs/operations/EV-OPS-OAUTH-02-approval-record.template.json
  scripts/youtube-auth.js
  scripts/youtube-oauth-02-prepare-isolated.ts
  scripts/youtube-oauth-02-private-upload.ts
  scripts/youtube-oauth-02-offline-rehearsal.ts
```

Keep production secrets, production token files, workers, and queues out of this tree.

## Operator commands

Confirm isolation and the sample hash:

```bash
npx tsx scripts/youtube-oauth-02-prepare-isolated.ts --prepare \
  --file /absolute/path/EV-private-test.mp4
npx tsx scripts/youtube-oauth-02-prepare-isolated.ts --inspect \
  --file /absolute/path/EV-private-test.mp4
```

Dry-run, unsigned template allowed:

```bash
npx tsx scripts/youtube-oauth-02-private-upload.ts --dry-run \
  --file /absolute/path/EV-private-test.mp4 \
  --approval-record docs/operations/EV-OPS-OAUTH-02-approval-record.template.json
```

Offline mocked rehearsal, signed approval required:

```bash
npx tsx scripts/youtube-oauth-02-offline-rehearsal.ts \
  --file /absolute/path/EV-private-test.mp4
```

Channel identification after a later authorised consent:

```bash
node scripts/youtube-auth.js --verify \
  --expected-channel-title "The Automation Architect" \
  --expected-channel-handle "@AutomationArchitectLab" \
  --expected-channel-id UCmbd1bGgHpnV7RNXd6qG5hg
```

A live upload remains unauthorised in this milestone.

## Approval enforcement

A signed approval must bind:

- unique `approvalId`
- Director `approvedBy` and `approvedAt`
- `expiresAt`
- intended channel title `The Automation Architect` and exact id `UCmbd1bGgHpnV7RNXd6qG5hg`
- media SHA-256 `364839f1fea5cfd1d8891e30d40b8e65ad180a2ab557ff4d8c1be98ecce249bd`
- `approvalDigest` of the canonical bound fields

The demonstration path consumes an approval once. An ambiguous provider outcome is recorded and automatic retry is refused. Reconcile in Studio before any later decision.

The unsigned template is `docs/operations/EV-OPS-OAUTH-02-approval-record.template.json`. The hash alone does not grant approval.

## Safe credential placement, later and separately authorised

This note does not authorise placement.

When a later Director decision authorises placement:

1. Work only in the isolated checkout on the isolated desktop profile.
2. Confirm `credentials/` is absent or empty of production files.
3. Copy the assigned Desktop client file to `credentials/youtube-oauth.json` using the operating system's file manager or a local copy command. Do not open, print, paste, or screenshot the file contents.
4. Do not copy a production token file into this checkout.
5. Run `node scripts/youtube-auth.js` so the isolated checkout writes its own `credentials/youtube-token.json`.
6. Hide the terminal before any token path or callback output can be captured.
7. Never revoke the production grant.

## Recording sequence

Do not film until a later Director recording authorisation. Use English. Window capture. Keep Google consent steps visible.

1. Homepage and privacy section.
2. Isolated desktop app, then browser sign-in from `node scripts/youtube-auth.js`.
3. Test-account warning, full English consent screen, expanded permissions.
4. Safe `--verify` output and channel comparison.
5. Signed approval record, sample title, file, intended channel, private visibility, no schedule.
6. Only after separate authorisation, one real application upload and returned video id.
7. Studio match: Private, no schedule.
8. Privacy, revocation, and deletion instructions.

If the warning or consent flow is missing, pause. If an upload result is unclear, reconcile against Studio before considering a retry.

## Recording stop

Do not film a live upload under OAUTH-02A. Mocked rehearsal is not proof of a live upload.
