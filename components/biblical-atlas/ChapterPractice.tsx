/**
 * Group discussion and study/application sections (EV-ATLAS-02 §5).
 * The manuscript keeps personal reflection and practical application in one
 * combined "Study and application" paragraph per chapter; it is rendered
 * under its own manuscript heading rather than split into invented prompts.
 */
export default function ChapterPractice({
  discussionQuestions,
  applications,
}: {
  discussionQuestions: string[]
  applications: string[]
}) {
  return (
    <>
      {discussionQuestions.length > 0 ? (
        <section className="atlas-section" aria-labelledby="atlas-discussion-heading">
          <h2 id="atlas-discussion-heading">Group discussion</h2>
          <ol className="atlas-discussion">
            {discussionQuestions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </section>
      ) : null}
      {applications.length > 0 ? (
        <section className="atlas-section" aria-labelledby="atlas-application-heading">
          <h2 id="atlas-application-heading">Study and application</h2>
          {applications.map((application) => (
            <p key={application} className="atlas-body">
              {application}
            </p>
          ))}
        </section>
      ) : null}
    </>
  )
}
