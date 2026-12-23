import Link from "next/link"

/**
 * M11-02 public learning navigation — same semantics as AtlasNav (semantic
 * <nav>, keyboard accessible, visible focus rings) with the /learn route base
 * and explicit pathways out to the wider Echoes & Visions website.
 */
export default function LearnNav() {
  return (
    <nav className="atlas-nav" aria-label="Biblical Atlas learning">
      <Link href="/learn" className="atlas-focus atlas-nav-brand">
        Echoes &amp; Visions · Learn
      </Link>
      <div className="atlas-nav-links">
        <Link href="/learn#learn-chapters-heading" className="atlas-focus atlas-nav-link">
          Chapters
        </Link>
        <Link href="/learn/timeline" className="atlas-focus atlas-nav-link">
          Timeline
        </Link>
        <Link href="/learn/genealogies" className="atlas-focus atlas-nav-link">
          Genealogies
        </Link>
        <Link href="/learn/covenants" className="atlas-focus atlas-nav-link">
          Covenants
        </Link>
        <Link href="/learn/explore" className="atlas-focus atlas-nav-link">
          Explore
        </Link>
        <Link href="/learn/gallery" className="atlas-focus atlas-nav-link">
          Gallery
        </Link>
        <Link href="/learn/search" className="atlas-focus atlas-nav-link">
          Scripture search
        </Link>
        <Link href="/learn/pathways" className="atlas-focus atlas-nav-link">
          Pathways
        </Link>
        <Link href="/" className="atlas-focus atlas-nav-link learn-nav-site">
          Echoes &amp; Visions home
        </Link>
      </div>
    </nav>
  )
}
