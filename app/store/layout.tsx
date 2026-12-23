import type { Metadata } from "next"
import Link from "next/link"
import "./store.css"

/**
 * M11-04 storefront PROTOTYPE — editor-only, noindex, synthetic products,
 * isolated local database. Never public, never live payments
 * (EV-ATLAS-M11 §M11-04). Pages gate via storeGate().
 */
export const metadata: Metadata = {
  title: {
    default: "Storefront Prototype (M11-04)",
    template: "%s — Storefront Prototype",
  },
  robots: { index: false, follow: false },
}

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="store-shell">
      <nav className="store-nav" aria-label="Storefront prototype">
        <Link href="/store">Catalogue</Link>
        <Link href="/store/library">Library</Link>
        <Link href="/store/admin">Admin</Link>
        <Link href="/admin">Back to admin</Link>
      </nav>
      <div className="store-prototype-banner" role="status">
        <strong>PROTOTYPE — synthetic test products only.</strong> No live
        payments, no real publications, isolated local database. Editor-only
        and non-indexable until separately authorised (EV-ATLAS-M11 §M11-04).
      </div>
      {children}
    </div>
  )
}
