/**
 * In-chapter contents navigation (EV-ATLAS-02 §5). Anchor links to every
 * section rendered on the chapter page; keyboard accessible.
 */
export default function ChapterContents({ headings }: { headings: string[] }) {
  if (headings.length === 0) return null
  return (
    <nav className="atlas-contents" aria-label="Chapter contents">
      <h2 className="atlas-contents-title">In this chapter</h2>
      <ol className="atlas-contents-list">
        {headings.map((heading, index) => (
          <li key={heading}>
            <a className="atlas-focus" href={`#atlas-section-${index}`}>
              {heading}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
