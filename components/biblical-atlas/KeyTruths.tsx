/**
 * Key theological truths panel (EV-ATLAS-02 §5). The master manuscript has no
 * discrete key-truths lists, so chapters carry none and this renders nothing
 * until editorial supplies them — content is never derived automatically
 * (that would misrepresent extraction as doctrine; EV-BIBLE-AUTHORITY-001).
 */
export default function KeyTruths({ truths }: { truths: string[] }) {
  if (truths.length === 0) return null
  return (
    <section className="atlas-section atlas-key-truths" aria-labelledby="atlas-key-truths-heading">
      <h2 id="atlas-key-truths-heading">Key theological truths</h2>
      <ul>
        {truths.map((truth) => (
          <li key={truth}>{truth}</li>
        ))}
      </ul>
    </section>
  )
}
