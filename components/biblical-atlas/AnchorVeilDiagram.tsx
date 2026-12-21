/**
 * Teaching diagram — the anchor of the soul WITHIN the heavenly veil
 * (EV-ATLAS-04 §7, EV-ATLAS-04A illustration; Hebrews 6:19-20).
 *
 * Semantic text diagram (no image, no colour-only meaning): the anchor
 * element is rendered inside the "within the veil" zone — the placement is
 * the teaching, so it is structural, and a test asserts the containment.
 * Symbolic only, per the plate 05 caption.
 */
export default function AnchorVeilDiagram() {
  return (
    <figure
      className="atlas-diagram atlas-veil-diagram"
      aria-label="Teaching diagram: the anchor of the soul is placed within the heavenly veil, where Jesus the Forerunner has entered (Hebrews 6:19-20). Symbolic."
    >
      <figcaption className="atlas-diagram-caption">
        The anchor of the soul — sure and stedfast — enters <em>within</em> the
        veil, where Jesus the Forerunner has entered for us (Hebrews 6:19-20).
        Symbolic teaching diagram; not to scale, not artwork.
      </figcaption>
      <div className="atlas-veil-zones">
        <div className="atlas-veil-zone atlas-veil-outside" data-zone="outside-the-veil">
          <h4 className="atlas-veil-zone-title">Outside the veil — the believer&rsquo;s hope</h4>
          <ul>
            <li>Hope as an anchor of the soul, sure and stedfast (Hebrews 6:19)</li>
            <li>Strong consolation through the promise and oath (Hebrews 6:17-18)</li>
            <li>Boldness to enter — the way is open (Hebrews 10:19-20)</li>
          </ul>
        </div>
        <div className="atlas-veil-curtain" aria-hidden="true">
          <span className="atlas-veil-curtain-label">The veil</span>
        </div>
        <div className="atlas-veil-zone atlas-veil-inside" data-zone="within-the-veil">
          <h4 className="atlas-veil-zone-title">Within the veil — the heavenly sanctuary</h4>
          <ul>
            <li data-element="anchor" className="atlas-veil-anchor">
              The anchor itself — entered within the veil (Hebrews 6:19-20)
            </li>
            <li data-element="forerunner">
              Jesus, the Forerunner, entered for us (Hebrews 6:20)
            </li>
            <li data-element="presence">
              Christ appearing in the presence of God for us (Hebrews 9:24)
            </li>
          </ul>
        </div>
      </div>
    </figure>
  )
}
