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
        <a href="#atlas-chapters-heading" className="atlas-focus atlas-nav-link">
          Chapters
        </a>
        <a href="#atlas-resources-heading" className="atlas-focus atlas-nav-link">
          Resources
        </a>
        <span className="atlas-nav-phase">Phase 01 · Protected preview</span>
      </div>
    </nav>
  )
}
