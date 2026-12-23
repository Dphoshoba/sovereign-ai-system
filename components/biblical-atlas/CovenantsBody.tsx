import ComparisonTable from "./ComparisonTable"
import CovenantDetails from "./CovenantDetails"
import ScriptureReference from "./ScriptureReference"
import {
  ATLAS_COVENANTS,
  EDEN_CONTEXT,
  NEW_COVENANT_CONTEXT,
  NEW_COVENANT_PROVISIONS,
  bibleGatewayHref,
  covenantComparisonTable,
} from "../../lib/biblical-atlas/explorer"

/**
 * Shared covenants content sections (M11-02 extraction) — used by BOTH the
 * editor preview page (/biblical-atlas/covenants) and the public learning
 * tree (/learn/covenants). Banners/nav stay per-tree; content stays single-
 * source. No internal atlas links inside these sections.
 */
export default function CovenantsBody() {
  return (
    <>
      <section className="atlas-section" aria-labelledby="covenants-eden-heading">
        <h2 id="covenants-eden-heading">{EDEN_CONTEXT.heading}</h2>
        <p className="atlas-body">{EDEN_CONTEXT.body}</p>
        <p className="atlas-entry-scriptures">
          <strong>Scripture:</strong>{" "}
          {EDEN_CONTEXT.scriptures.map((reference, i) => (
            <span key={`${reference.reference}-${i}`}>
              {i > 0 ? "; " : ""}
              <ScriptureReference
                reference={reference.reference}
                translation={reference.translation}
              />
            </span>
          ))}
        </p>
        <p className="atlas-card-status">
          Classification: {EDEN_CONTEXT.classification}
        </p>
      </section>
      <section className="atlas-section" aria-labelledby="covenants-compare-heading">
        <h2 id="covenants-compare-heading">Covenant comparison</h2>
        <ComparisonTable table={covenantComparisonTable()} />
      </section>
      <section className="atlas-section" aria-labelledby="covenants-details-heading">
        <h2 id="covenants-details-heading">Covenant details</h2>
        <ol className="atlas-entry-list">
          {ATLAS_COVENANTS.map((covenant) => (
            <CovenantDetails key={covenant.id} covenant={covenant} />
          ))}
        </ol>
      </section>
      <section className="atlas-section" aria-labelledby="covenants-provisions-heading">
        <h2 id="covenants-provisions-heading">{NEW_COVENANT_PROVISIONS.title}</h2>
        <ol className="atlas-provision-list">
          {NEW_COVENANT_PROVISIONS.items.map((item) => (
            <li key={item.label} className="atlas-provision">
              <details className="atlas-entry-card">
                <summary className="atlas-focus atlas-entry-summary">
                  <span className="atlas-entry-title">{item.label}</span>
                  <span className="atlas-badge" data-kind="classification">
                    {NEW_COVENANT_PROVISIONS.classification}
                  </span>
                </summary>
                <div className="atlas-entry-body">
                  <p>
                    <a
                      className="atlas-focus"
                      href={bibleGatewayHref(item.reference)}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <ScriptureReference
                        reference={item.reference.reference}
                        translation={item.reference.translation}
                      />
                    </a>
                  </p>
                  {item.note ? <p className="atlas-body">{item.note}</p> : null}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </section>
      <section className="atlas-section" aria-labelledby="covenants-context-heading">
        <h2 id="covenants-context-heading">{NEW_COVENANT_CONTEXT.heading}</h2>
        {NEW_COVENANT_CONTEXT.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="atlas-body">
            {paragraph}
          </p>
        ))}
        <p className="atlas-entry-scriptures">
          <strong>Scripture:</strong>{" "}
          {NEW_COVENANT_CONTEXT.scriptures.map((reference, i) => (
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
      </section>
    </>
  )
}
