# EV multimedia — lavfi solid navy is preview only

**Permanent correction (2026-12-13).**  
**Guard hardening (same day):** preview rejection runs **before paid TTS**; preview mode **cannot upload/bind**.

## Rule

FFmpeg `lavfi` solid-color video plates (including navy `color=c=0x0b1f33`) used with burned captions and muxed TTS are **preview / incomplete** renders only.

They are **never** a final creative package and must **not** be treated as production-ready YouTube long-form or Shorts media.

Technical validity (H.264/AAC, VO duration match, SHA recorded) is necessary but **not sufficient**. Creative packages require stock documentary plates, teaching cards, or authorised illustration stills.

## Guard

Ops script `ops/ev-ops-04/tmp-pop-tts-resume-render.mjs`:

1. **Before paid TTS:** refuses to run unless `POP_ALLOW_LAVFI_SOLID_PREVIEW=1` (no OpenAI speech call on the default path).
2. When allowed: writes `*-lavfi-preview.*` filenames only (not final `*-narrated.*` names).
3. **Never uploads, hosts, or binds** lavfi preview outputs as final multimedia (local evidence only).
4. Evidence must mark `creativeFinal: false`, `uploadBlocked: true`, `bindBlocked: true`.

Prefer `ops/ev-ops-04/tmp-pop-cinematic-v3-render.mjs` / speech-aligned `tmp-pop-cinematic-v5-caption-sync.mjs` for creative packages.

Publication governance (I2 bind, schedule, live distribution) remains separately authorised and is **not** invoked by this preview script.

## Related store evidence

Echoes & Visions agent store: `docs/ev-ops-05/price-of-purpose/lavfi-solid-preview-only-correction.md` and PoP multimedia root-cause / Phase 2 expenditure notes.
