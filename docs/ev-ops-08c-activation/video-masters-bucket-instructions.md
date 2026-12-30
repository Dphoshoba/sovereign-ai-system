# Private Supabase `video-masters` — creation instructions (NOT created)

**Project:** Preview `emmzoeeaznhpwevqprkn` only. Never Production `kqptdgbttfuqkzxzbazw`.  
**Status:** Instructions only. `bucketCreated: false`. Await Director GO.

1. Confirm Preview project identity.
2. Create private bucket `video-masters` (`public = false`).
3. Set bucket file size limit to **268435456** bytes (256 MiB).
4. Allow MIME: `video/mp4`, `video/quicktime`, `video/webm`, `image/jpeg`, `image/png`, `image/webp`, `application/octet-stream`.
5. No public ACL / public CDN for masters.
6. Keys: `youtube-masters/{articleId}/{long|shorts|thumb}.bin` (or `.mp4` with matching content-type).
7. Do not reuse `article-images`.
8. Bind Preview service-role via App Secrets only — never paste into chat.
9. Retention: keep until Director GO after Report B; no auto-delete on ambiguous YouTube.

R2 provisioning remains **deferred**.
