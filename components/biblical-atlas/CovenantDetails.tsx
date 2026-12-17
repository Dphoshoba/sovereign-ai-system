import { bibleGatewayHref } from "../../lib/biblical-atlas/explorer"
import type { AtlasCovenant } from "../../lib/biblical-atlas/types"
import ScriptureReference from "./ScriptureReference"

/** Covenant details card (EV-ATLAS-04 §12) — native <details>, semantic dl. */
export default function CovenantDetails({ covenant }: { covenant: AtlasCovenant }) {
  return (
    <li className="atlas-entry">
      <details className="atlas-entry-card" id={`covenant-${covenant.id}`}>
        <summary className="atlas-focus atlas-entry-summary">
          <span className="atlas-entry-title">{covenant.name}</span>
          <span className="atlas-badge" data-kind="status">
            Draft · unverified
          </span>
        </summary>
        <div className="atlas-entry-body">
          <dl className="atlas-covenant-facets">
            <dt>Biblical context</dt>
            <dd>{covenant.biblicalContext}</dd>
            <dt>Covenant parties</dt>
            <dd>{covenant.parties}</dd>
            <dt>Promises</dt>
            <dd>
              <ul>
                {covenant.promises.map((promise) => (
                  <li key={promise}>{promise}</li>
                ))}
              </ul>
            </dd>
            <dt>Obligations</dt>
            <dd>{covenant.obligations}</dd>
            <dt>Mediator</dt>
            <dd>{covenant.mediator}</dd>
            <dt>Sign or memorial</dt>
            <dd>{covenant.sign}</dd>
            <dt>Sacrificial provision</dt>
            <dd>{covenant.sacrificialProvision}</dd>
            <dt>Relationship to preceding covenants</dt>
            <dd>{covenant.relationToPreceding}</dd>
            <dt>Relationship to Christ</dt>
            <dd>{covenant.relationToChrist}</dd>
          </dl>
          <p className="atlas-entry-scriptures">
            <strong>Scripture:</strong>{" "}
            {covenant.scriptures.map((reference, i) => (
              <span key={`${reference.reference}-${i}`}>
                {i > 0 ? "; " : ""}
                <a
                  className="atlas-focus"
                  href={bibleGatewayHref(reference)}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <ScriptureReference
                    reference={reference.reference}
                    translation={reference.translation}
                  />
                </a>
              </span>
            ))}
          </p>
          <p className="atlas-event-status">Draft · unverified · {covenant.provenance}</p>
        </div>
      </details>
    </li>
  )
}
