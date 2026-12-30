# EV-OPS-08C activation — Director Infrastructure Update

Primary pathway: **private Supabase `video-masters`**. R2 **deferred**.  
Preview `globalFileSizeLimit` certified **256 MB**. AiJob claim columns **absent** until migration GO.

EV-R11 later observed the Preview claim columns present. The executor role `ev_r11_executor` is now present on the isolated Preview database only. Production was not changed. See `docs/operations/EV-R11-R2-YOUTUBE.md`.

Store checklist (authoritative for humans):  
`/cursor/stores/bc-981b874d-c1e8-4d64-b551-e458f746e420/docs/ev-ops-08c-activation/activation-checklist.md`

On-branch mirrors:

- `preview-aijob-claim-migration.sql` — exact SQL, not applied  
- `video-masters-bucket-instructions.md` — create instructions, not created  

## EV-R11 follow-on

The Cloudflare R2 adapter and GitHub Actions YouTube executor are described in `docs/operations/EV-R11-R2-YOUTUBE.md`. The decisions recorded above are unchanged.
