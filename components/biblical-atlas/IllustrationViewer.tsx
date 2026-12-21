import type { AtlasIllustration } from "../../lib/biblical-atlas/types"

/**
 * Illustration viewer (EV-ATLAS-02 §5/§6). Plates are editorial proofs:
 * the viewer always shows the explicit artwork state and the full manuscript
 * caption (which carries editorial qualifications and takes precedence over
 * the artwork). Image sources are the authenticated artwork route — never a
 * public asset URL — while state is short of verified/approved.
 */
export default function IllustrationViewer({
  illustration,
}: {
  illustration: AtlasIllustration
}) {
  const isPublicSafe =
    illustration.artworkState === "verified" || illustration.artworkState === "approved"

  return (
    <figure className="atlas-plate">
      {illustration.src && illustration.artworkState !== "unavailable" ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          className="atlas-plate-image"
          src={illustration.src}
          alt={illustration.alt}
          loading="lazy"
          width={1200}
          height={800}
        />
      ) : (
        <p className="atlas-pending">Artwork unavailable.</p>
      )}
      <figcaption className="atlas-plate-caption">
        <span className="atlas-badge" data-state={illustration.artworkState}>
          Artwork: {illustration.artworkState}
        </span>{" "}
        {illustration.caption ?? illustration.alt}
        {!isPublicSafe ? (
          <span className="atlas-plate-warning">
            {" "}
            Editorial proof — not for public exposure until verified.
          </span>
        ) : null}
      </figcaption>
    </figure>
  )
}
