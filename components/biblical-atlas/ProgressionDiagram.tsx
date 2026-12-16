import type { AtlasProgression } from "../../lib/biblical-atlas/types"

/**
 * Biblical progression diagram (EV-ATLAS-02 §5): the manuscript's arrow
 * milestone sequences rendered as an accessible ordered list — semantic
 * markup, not an image, so the progression is readable by screen readers
 * and never depends on unverified artwork lettering.
 */
export default function ProgressionDiagram({ progression }: { progression: AtlasProgression }) {
  return (
    <figure className="atlas-progression">
      <figcaption className="atlas-progression-title">{progression.title}</figcaption>
      <ol className="atlas-progression-steps" aria-label={progression.title}>
        {progression.steps.map((step, index) => (
          <li key={step}>
            {index > 0 ? (
              <span className="atlas-progression-arrow" aria-hidden="true">
                →
              </span>
            ) : null}
            <span className="atlas-progression-step">{step}</span>
          </li>
        ))}
      </ol>
    </figure>
  )
}
