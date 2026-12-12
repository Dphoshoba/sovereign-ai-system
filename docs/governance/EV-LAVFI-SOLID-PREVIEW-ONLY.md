# EV multimedia — lavfi solid navy is preview only

**Permanent correction (2026-12-13).**

## Rule

FFmpeg `lavfi` solid-color video plates (including navy `color=c=0x0b1f33`) used with burned captions and muxed TTS are **preview / incomplete** renders only.

They are **never** a final creative package and must **not** be treated as production-ready YouTube long-form or Shorts media.

Technical validity (H.264/AAC, VO duration match, SHA recorded) is necessary but **not sufficient**. Creative packages require stock documentary plates, teaching cards, or authorised illustration stills.

## Guard

Ops script `ops/ev-ops-04/tmp-pop-tts-resume-render.mjs`:

- Refuses to run unless `POP_ALLOW_LAVFI_SOLID_PREVIEW=1`.
- When allowed, writes `*-lavfi-preview.*` filenames only (not final `*-narrated.*` names).
- Evidence must mark `creativeFinal: false`.

Prefer `ops/ev-ops-04/tmp-pop-cinematic-v3-render.mjs` (or stock cinematic-v2) for creative packages.

## Related store evidence

Echoes & Visions agent store: `docs/ev-ops-05/price-of-purpose/lavfi-solid-preview-only-correction.md` and PoP multimedia root-cause / Phase 2 expenditure notes.
