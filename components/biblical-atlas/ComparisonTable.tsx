import type { AtlasComparisonTable } from "../../lib/biblical-atlas/types"

/**
 * Accessible comparison table (EV-ATLAS-02 §5/§9). Renders nothing until a
 * chapter carries tabular data — the master manuscript contains none
 * (comparisons are prose; see import reconciliation report).
 */
export default function ComparisonTable({ table }: { table: AtlasComparisonTable }) {
  return (
    <div className="atlas-table-wrap">
      <table className="atlas-table">
        <caption>{table.title}</caption>
        <thead>
          <tr>
            {table.headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            // Static manuscript tables have no stable row ids; index keys are
            // safe because rows never reorder at runtime.
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
