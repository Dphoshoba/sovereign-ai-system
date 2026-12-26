# EV-OPS-OAUTH-02C | Offline only

Director-confirmed identities:

- OAuth application: **Echoes & Visions**
- YouTube channel: **The Automation Architect**
- Handle: **@AutomationArchitectLab**
- Channel ID: **UCmbd1bGgHpnV7RNXd6qG5hg**

This milestone updates the isolated demonstration path so those values are enforced. It does **not** authorise a live OAuth grant, recording, upload, verification submission, production change, merge, credential change, or signing-key generation on an agent VM.

OAUTH-02B remains in force: `directorPolicy()` returns `null`, so live upload stays refused.

## Channel matching

The demonstration upload path and `node scripts/youtube-auth.js --verify` fail closed unless:

1. The channel ID is exactly `UCmbd1bGgHpnV7RNXd6qG5hg`.
2. The display title, after collapsing repeated spaces, is `The Automation Architect`.
3. When a custom URL is present, the handle is `@AutomationArchitectLab`.

`--verify` uses those expected values by default. A title match with a different ID is rejected.

The attached 02C kit sample hash remains `364839f1fea5cfd1d8891e30d40b8e65ad180a2ab557ff4d8c1be98ecce249bd`.

## Isolated operator environment

Use a separate desktop profile and a clean checkout. This agent VM is not the operator machine.

Required layout after later authorised placement:

```text
<isolated-checkout>/
  .ev-oauth-02-isolated
  demo-media/EV-private-test.mp4
  credentials/                 # empty until later authorised placement
```

Keep production tokens, workers, queues, and the production database URL out of that tree.

## Director signing-key setup

Perform this only on a separately controlled Director device. Do not generate a private key on the agent VM, in CI, in the repository, or in the operator checkout.

For an existing Ed25519 key, export only the public key as SPKI PEM. If creating a new key, use a new private folder outside the checkout, cloud sync, and any extracted kit. Never overwrite an existing key. Keep the private key and passphrase offline. The first command prompts for a passphrase.

```bash
openssl genpkey -algorithm ED25519 -aes-256-cbc -out director-private.pem
openssl pkey -in director-private.pem -pubout -out director-public.pem
node scripts/youtube-oauth-02-public-check.js director-public.pem
```

Copy only `director-public.pem` for review. Confirm the SHA-256 fingerprint independently with the Director before any later reviewed pin. Never send the private key, passphrase, OAuth files, callback URLs, or tokens. No key from a kit or chat message is trusted automatically.

## Persistent approval reservation directory

Choose one controlled operator desktop and one persistent absolute local directory outside every checkout. Only the intended operator may write there. All live checkouts on that machine must share it. Do not use temporary, synced, or network storage.

## 02E update — offline pin only

The reviewed public key and Windows reservation path are paired in REVIEWED_DIRECTOR. The SPKI DER SHA-256 is `8d4245a21883575f8de2659a00437e51352b053b07e311b20c21228bc36b7f65`. The pinned folder is `C:\Users\David\AppData\Local\EchoesVisions-OAuth02D\Reservations`. Never redirect it through an approval, environment variable or command-line argument.

The Windows operator reported these values. The public key matches the fingerprint. This does not prove private-key possession or local folder permissions. Before any activation, verify an offline challenge distinct from an upload approval and inspect the existing folder on the designated PC. Confirm the channel in Studio. Keep the private key outside the checkout and CI.

A valid signature alone cannot enable uploads. The active policy still returns null. No desktop credential placement, OAuth grant, recording, live upload, submission, production promotion or merge is authorised by this update. Mock runs use temporary files only.

Markers survive errors and are never released automatically. Never remove them to retry. This is not a distributed lock across machines.

## Offline evidence

```bash
npx vitest run tests/editorial/ev-ops-oauth-02-demo.test.ts tests/editorial/ev-ops-oauth-02b.test.ts
npx tsx scripts/youtube-oauth-02-offline-rehearsal.ts --file /absolute/path/EV-private-test.mp4
```

No real API access is required. A mocked rehearsal is not proof of a live upload.

## Remaining human actions

1. Independently confirm the channel title, handle, and ID in YouTube Studio.
2. Create or export the Director public key on a Director-controlled device and confirm the fingerprint.
3. Choose the persistent reservation directory on the operator desktop.
4. Later, separately authorise credential placement, live consent, and one private unscheduled upload.
5. Do not merge this PR until Director review.
