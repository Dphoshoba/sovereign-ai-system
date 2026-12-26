# EV-OPS-OAUTH-02 — Private desktop demonstration path

This note is the repository operating contract for the isolated Google OAuth demonstration. It does **not** authorise a live OAuth grant, a live upload, verification submission, production change, or publication automation.

Production publication automation remains **NO-GO**.

## What this path is for

Google needs a later screen recording of the desktop operator workflow:

1. Public homepage and privacy section, showing that readers do not connect Google.
2. Desktop authorisation through `node scripts/youtube-auth.js`.
3. Channel identification through `node scripts/youtube-auth.js --verify`.
4. A human approval record for the approved sample.
5. One private, unscheduled upload through the application, only after separate Director authorisation.
6. Studio confirmation that the video is private and unscheduled.
7. Privacy, revocation, and deletion instructions.

This milestone prepares the path and stops at demonstration readiness.

## Hard boundaries

- Do not change the public website release, Google Cloud client, audience, consent screen, billing, or OAuth scopes.
- Do not place, print, rotate, or delete production credentials or token files from this note.
- Do not run the YouTube media worker, claim jobs, or change a production schedule.
- Do not use `src/lib/youtube/upload.local.ts` for the demonstration. That path loads a stored `YouTubePost` and can send `publishAt` when `scheduledFor` is set.
- Do not use a mocked provider response as proof of a live upload.
- Do not film credentials, callback codes, token files, private email, password entry, or notifications.

## Why a separate upload path exists

`scripts/youtube-auth.js` already requests:

- `https://www.googleapis.com/auth/youtube.upload`
- `https://www.googleapis.com/auth/youtube.readonly`

and identifies the signed-in channel with `channels.list` and `mine: true`.

`--verify` now reports both granted scopes, the channel title, and the public channel id. Optional `--expected-channel-title` and `--expected-channel-id` fail closed on mismatch.

The production local uploader remains unchanged. The demonstration uses:

```bash
npx tsx scripts/youtube-oauth-02-prepare-isolated.ts --inspect
npx tsx scripts/youtube-oauth-02-private-upload.ts --dry-run \
  --file /absolute/path/EV-private-test.mp4 \
  --approval-record docs/operations/EV-OPS-OAUTH-02-approval-record.template.json
```

The dry-run accepts only `EV-private-test.mp4` with SHA-256 `364839f1fea5cfd1d8891e30d40b8e65ad180a2ab557ff4d8c1be98ecce249bd`. It sends private visibility and omits `publishAt`. It never claims a job.

Live transfer stays blocked unless all of the following are later supplied:

- isolated checkout marker `.ev-oauth-02-isolated`
- `--execute-live`
- `EV_OAUTH_02_ALLOW_LIVE_UPLOAD=DIRECTOR_AUTHORISED`
- a signed Director approval record
- a Director-confirmed intended channel id
- isolated desktop client and token files in that checkout only

The unsigned template is `docs/operations/EV-OPS-OAUTH-02-approval-record.template.json`. The hash alone does not grant approval.

## Isolated environment

Use a separate desktop user profile and a clean checkout. Keep production secrets, token files, workers, and queues out of that environment. Confirm isolation before connecting:

```bash
npx tsx scripts/youtube-oauth-02-prepare-isolated.ts --prepare \
  --file /absolute/path/EV-private-test.mp4
```

The prepare command reports credential-file presence only. It does not read credential values. It refuses to continue if a token file is already present, if a production database URL is present, or if worker live/production-job flags are armed.

## Recording stop

Do not film a live upload until the Director separately authorises recording, channel confirmation, isolated credential placement, and the private test upload. If the Google warning or consent screens are missing, pause. Never revoke the production grant.
