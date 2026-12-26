# EV-OPS-OAUTH-02B | Offline only

This supersedes any earlier instruction suggesting a digest and environment flag authorise a live upload. No live grant, recording, upload, submission, production change or merge is approved.

OAUTH-02C updates the publishing destination to The Automation Architect (`UCmbd1bGgHpnV7RNXd6qG5hg`). Echoes & Visions remains the OAuth application name. Live execution stays disabled while `directorPolicy()` returns null.

## Director identity

Live mode refuses to run before OAuth credential access while directorPolicy returns null. The record cannot choose its own trust anchor. A separate reviewed change would have to pin the independently authenticated Director Ed25519 public key (SPKI PEM) and one absolute, persistent reservation directory. Never place a signing key in the repository, operator checkout or CI. The unit tests use disposable in-memory keys.

The signed message is the UTF-8 output of signaturePayload applied to computeApprovalDigest(record). The domain string ends with a newline followed by the lowercase digest without a trailing newline. Store a detached standard base64 signature in directorSignature. The digest binds the existing approval fields including ID, channel, media hash, privacy, schedule and expiry. Mock approvals cannot authorise live operation.

## One attempt

All live checkouts must share the same protected local directory on one designated operator machine. Exclusive file creation reserves an approval ID before provider calls. Mock reservations use the isolated working directory. A failed reservation stops the attempt. Markers survive errors and are never released automatically. Never remove them to retry. Keep the existing audit ledger and reconcile unclear outcomes in Studio. This is not a distributed lock across independent machines or copies of the directory. Do not enable multi-host operation.

## Offline evidence

Run the two OAuth Vitest files under tests/editorial and the existing offline rehearsal with the approved sample. No real API access is required. A separate local stress check with 32 Node processes sharing one ID and directory produced one reservation and 31 refusals.
