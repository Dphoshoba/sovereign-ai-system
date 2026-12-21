import type { ScriptureReferenceData } from "../../lib/biblical-atlas/types"

/**
 * Reusable Scripture reference (EV-ATLAS-01 §9). Reference text plus explicit
 * translation identity — never colour alone, always readable text.
 */
export default function ScriptureReference({
  reference,
  translation,
}: ScriptureReferenceData) {
  return (
    <cite className="atlas-scripture" title={`${reference} (${translation})`}>
      {reference} <span className="atlas-scripture-translation">({translation})</span>
    </cite>
  )
}
