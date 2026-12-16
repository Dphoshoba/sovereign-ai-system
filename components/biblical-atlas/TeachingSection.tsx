import type { AtlasTeachingSection } from "../../lib/biblical-atlas/types"
import ScriptureReference from "./ScriptureReference"

/** One teaching section: heading, manuscript body, optional further reading. */
export default function TeachingSection({
  section,
  index,
}: {
  section: AtlasTeachingSection
  index: number
}) {
  return (
    <section
      className="atlas-section"
      id={`atlas-section-${index}`}
      aria-labelledby={`atlas-section-${index}-heading`}
    >
      <h2 id={`atlas-section-${index}-heading`}>{section.heading}</h2>
      <p className="atlas-body">{section.body}</p>
      {section.furtherReading && section.furtherReading.length > 0 ? (
        <p className="atlas-further-reading">
          Further reading:{" "}
          {section.furtherReading.map((ref, i) => (
            <span key={`${ref.reference}-${i}`}>
              {i > 0 ? "; " : ""}
              <ScriptureReference reference={ref.reference} translation={ref.translation} />
            </span>
          ))}
        </p>
      ) : null}
    </section>
  )
}
