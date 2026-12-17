import AnchorVeilDiagram from "./AnchorVeilDiagram"

/**
 * EV-ATLAS-04A interactive diagram — "From heavenly Zion to the nations of
 * the earth".
 *
 * Semantic HTML zones with native <details> disclosure (keyboard accessible,
 * no JS state): heavenly Zion with Christ's throne and the anchor within the
 * veil; the rod of authority extending toward the fallen world; the Holy
 * Spirit's liberating ministry; the Ark of Salvation refuge (illustrative);
 * the nations and kings subject to Christ's sovereign authority. Every zone
 * is labelled text — nothing is conveyed by colour or position alone.
 */
export default function RodOfStrengthDiagram() {
  return (
    <figure
      className="atlas-diagram atlas-rod-diagram"
      aria-label="Teaching diagram: from heavenly Zion, where Christ is enthroned at the Father's right hand, the rod of His strength extends toward the fallen world through the Holy Spirit's liberating ministry; the nations and kings are subject to His sovereign authority until every enemy is subdued."
    >
      <figcaption className="atlas-diagram-caption">
        From heavenly Zion to the nations of the earth — Psalm 110:1-7.
        Symbolic teaching diagram; the rod&rsquo;s identification with the
        Spirit&rsquo;s ministry is a theological synthesis, not an explicit
        definition in the psalm.
      </figcaption>

      <details className="atlas-diagram-zone atlas-zone-zion" data-zone="heavenly-zion" open>
        <summary className="atlas-focus">
          Heavenly Zion — Christ enthroned at the right hand of the Father
          (Psalm 110:1; Acts 2:34-35; Hebrews 12:22-24)
        </summary>
        <div className="atlas-zone-body">
          <ul>
            <li>The LORD said unto my Lord: sit thou at my right hand (Psalm 110:1)</li>
            <li>Priest for ever after the order of Melchizedek (Psalm 110:4; Hebrews 7:25)</li>
            <li>Far above all principality and power, head over all things to the Church (Ephesians 1:20-23)</li>
          </ul>
          <AnchorVeilDiagram />
        </div>
      </details>

      <details className="atlas-diagram-zone atlas-zone-rod" data-zone="rod-of-strength" open>
        <summary className="atlas-focus">
          The rod of His strength sent forth from Zion toward the fallen world
          (Psalm 110:2 — rule in the midst of enemies)
        </summary>
        <div className="atlas-zone-body">
          <ul>
            <li>The rod of thy strength out of Zion (Psalm 110:2)</li>
            <li>Ruling the nations with a rod of iron (Revelation 19:15; Psalm 2:9)</li>
            <li>
              Present-age execution through the Holy Spirit&rsquo;s ministry —
              a theological synthesis, labelled as such (Acts 2:33; Matthew 12:28)
            </li>
          </ul>
        </div>
      </details>

      <details className="atlas-diagram-zone atlas-zone-spirit" data-zone="spirit-liberation" open>
        <summary className="atlas-focus">
          The Holy Spirit&rsquo;s liberating ministry — a divine Person, never an
          impersonal force (John 16:7-15; Acts 5:3-4)
        </summary>
        <div className="atlas-zone-body">
          <ul>
            <li>Delivered from the power of darkness into the kingdom of the Son (Colossians 1:13-14)</li>
            <li>By the Spirit of God the kingdom&rsquo;s power arrives; the strong man is bound (Matthew 12:28-29)</li>
            <li>Thy people shall be willing in the day of thy power — willing hearts, not conscripts (Psalm 110:3)</li>
            <li>The weapons of our warfare are not carnal — no commission to coerce nations (2 Corinthians 10:3-4)</li>
          </ul>
        </div>
      </details>

      <details className="atlas-diagram-zone atlas-zone-ark" data-zone="ark-refuge">
        <summary className="atlas-focus">
          Refuge in Christ — illustrated through the Ark of Salvation
          (Hebrews 6:18; illustrative analogy, not a biblical title)
        </summary>
        <div className="atlas-zone-body">
          <ul>
            <li>We have fled for refuge to lay hold upon the hope set before us (Hebrews 6:18)</li>
            <li>One appointed refuge; God shuts in those who enter by faith (Genesis 7:16; Hebrews 11:7)</li>
            <li>The anchor of that hope enters within the heavenly veil (Hebrews 6:19-20 — shown in the Zion zone above)</li>
          </ul>
        </div>
      </details>

      <details className="atlas-diagram-zone atlas-zone-nations" data-zone="nations-kings" open>
        <summary className="atlas-focus">
          The fallen world — nations and kings subject to Christ&rsquo;s sovereign
          authority; enemies progressively subdued (Psalm 110:5-6; Psalm 2;
          1 Corinthians 15:24-28)
        </summary>
        <div className="atlas-zone-body">
          <ul>
            <li>The kings of the earth set themselves — yet the Son is set King upon Zion (Psalm 2:2-6)</li>
            <li>Jesus Christ, the prince of the kings of the earth (Revelation 1:5)</li>
            <li>He must reign till all enemies are put under His feet (1 Corinthians 15:25; Psalm 110:1)</li>
            <li>The last enemy, death, is destroyed; the kingdom is delivered up to the Father (1 Corinthians 15:26-28; Revelation 20:14)</li>
          </ul>
        </div>
      </details>
    </figure>
  )
}
