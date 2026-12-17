import Link from "next/link"

/**
 * Responsive atlas navigation (EV-ATLAS-01 §9). Semantic <nav>, keyboard
 * accessible, visible focus rings via .atlas-focus in atlas.css.
 */
export default function AtlasNav() {
  return (
    <nav className="atlas-nav" aria-label="Biblical Atlas">
      <Link href="/biblical-atlas" className="atlas-focus atlas-nav-brand">
        Echoes &amp; Visions · Biblical Atlas
      </Link>
      <div className="atlas-nav-links">
        <Link href="/biblical-atlas#atlas-chapters-heading" className="atlas-focus atlas-nav-link">
          Chapters
        </Link>
        <Link href="/biblical-atlas/timeline" className="atlas-focus atlas-nav-link">
          Timeline
        </Link>
        <Link href="/biblical-atlas/genealogies" className="atlas-focus atlas-nav-link">
          Genealogies
        </Link>
        <Link href="/biblical-atlas/covenants" className="atlas-focus atlas-nav-link">
          Covenants
        </Link>
        <Link href="/biblical-atlas/explore" className="atlas-focus atlas-nav-link">
          Explore
        </Link>
        <Link href="/biblical-atlas/gallery" className="atlas-focus atlas-nav-link">
          Gallery
        </Link>
        <Link href="/biblical-atlas/resources" className="atlas-focus atlas-nav-link">
          Resources
        </Link>
        <span className="atlas-nav-phase">Phase 05 · Protected preview</span>
      </div>
    </nav>
  )
}
