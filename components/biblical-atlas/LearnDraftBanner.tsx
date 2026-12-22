/**
 * Shared draft banner for the /learn tree (M11). While gated, every page is
 * an editor-only preview of a future public surface; the banner states the
 * exact gate condition so no viewer mistakes it for a published page.
 */
export default function LearnDraftBanner() {
  return (
    <div className="learn-draft-banner atlas-draft-banner" role="status">
      <strong>Draft public surface — not publicly available.</strong> Protected
      editor-only preview until launch authorisation (
      <code>publicationEligible:&nbsp;false</code> · <code>ATLAS_PUBLIC_LAUNCH</code>{" "}
      off · non-indexable). Prepared under EV-ATLAS-M11; public launch,
      commercial distribution and M10-B remain on HOLD.
    </div>
  )
}
