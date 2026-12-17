# Biblical Atlas — Resource Delivery Architecture (EV-ATLAS-05 §13)

**Documented, not provisioned.** No external storage was created and no production infrastructure touched; this is the proposal for the release phase, per spec.

## Current (development) architecture

```text
content/biblical-atlas/resources/   ← draft bytes (25 MB, git-tracked, NOT under public/)
content/biblical-atlas/artwork/     ← 11 plates + 11 generated thumbnails (NOT under public/)
        │
        ├── /api/biblical-atlas/artwork/[file]   allowlist: ATLAS_ARTWORK_INVENTORY ∪ thumbnails
        └── /api/biblical-atlas/resources/[id]   allowlist: generated RESOURCE_FILES ids
                    │
        Supabase auth → canPublishAsEditor → else uniform 404
        Headers: Content-Type (validated vs registered format), Content-Disposition
        (safe registry filename), Cache-Control: private no-store, X-Robots-Tag: noindex
```

Security invariants (test-enforced in `atlas-gallery-resources.test.ts`, unit level via the pure `resolveResourceDownload` helper):

1. **Allowlist-only resolution** — user input is an id key into generated facts; it never forms a path. Unknown/manipulated ids → same 404 as unauthenticated (existence not disclosed).
2. **Defence in depth** — resolved path must normalise inside the resources root; extension must equal the registered format; download filename must match `^[\w .()-]+$`.
3. **No static exposure** — nothing draft lives in `public/`; no sitemap/metadata references; layout noindex covers the pages.
4. **Performance** — gallery listings load ≤84 KB thumbnails (`loading="lazy"`, width/height set — no CLS); full-resolution plates load only inside the lightbox dialog; documents are never embedded in page payloads (registry metadata only: sizes/checksums are numbers).

## Known ceilings (ponytail notes)

- Files are read per-request with no range support: fine for editor review; insufficient for video/large-document streaming (relevant when the documentary deliverable exists).
- Git-tracked binaries (~39 MB with artwork) suit an editorial workflow; they do not suit frequent large revisions.
- Node-server filesystem reads break on serverless deploys (same note as the artwork route).

## Proposed production architecture (release phase, separate authorisation)

1. **Storage:** move draft binaries to Supabase Storage (already in the stack — no new vendor) in a **non-public bucket** `atlas-resources`; keep the typed registry as the single allowlist (id → storage path + sha256 + bytes). The 35 MB Expanded Review and other provenance-only documents stay out of the repo and out of the bucket (external archive, checksums recorded in `resource-inventory.md`).
2. **Delivery:** the existing route becomes a broker — same auth check, then either (a) proxy-stream from storage with `Range` passthrough, or (b) issue short-lived (≤60 s) signed URLs bound to the exact object. Option (b) for files >5 MB and all future video; (a) for small documents. Signed URLs never appear in HTML source — they are minted per authenticated click.
3. **Integrity:** checksum re-verification on upload and on a scheduled audit (compare bucket objects against the registry facts; drift = fail-closed takedown).
4. **Images:** plates/thumbnails to the same private bucket; the artwork route signs or proxies identically. If public publication is ever approved, ONLY then move approved renditions to a public bucket/CDN — approval flips storage location, never the reverse.
5. **Rollback:** storage move is additive; the file-based route stays functional until the bucket path is verified, then a one-line resolver switch. Rollback = switch back.

## What would change in code

`resolveResourceDownload` keeps its contract (id → {stream/path, contentType, filename}); only the byte-source swaps from `readFile` to storage fetch/signed URL. Registries, tests, guards and pages are unaffected — the resolver seam is the whole migration surface.
