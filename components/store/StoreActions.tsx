"use client"

import { useState } from "react"

/**
 * M11-04 prototype action buttons — posts to the local simulation endpoints
 * and shows the raw JSON result (this is an engineering prototype: the result
 * panel IS the evidence surface).
 */
export default function StoreActions({
  action,
  payload,
  label,
}: {
  action: "/api/store/checkout" | "/api/store/refund"
  payload: Record<string, string>
  label: string
}) {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  async function run() {
    setBusy(true)
    setResult(null)
    try {
      const response = await fetch(action, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await response.json().catch(() => null)
      setResult(`HTTP ${response.status}\n${JSON.stringify(json, null, 2)}`)
    } catch (error) {
      setResult(`ERROR ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="store-actions">
        <button type="button" onClick={run} disabled={busy}>
          {busy ? "Running…" : label}
        </button>
      </div>
      {result ? (
        <pre className="store-result" role="status" aria-live="polite">
          {result}
        </pre>
      ) : null}
    </div>
  )
}
