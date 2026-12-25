import type { Metadata } from "next"
import Link from "next/link"
import LegalDoc, {
  LegalP,
  LegalSection,
  LegalUl,
} from "../../components/public/LegalDoc"

export const metadata: Metadata = {
  title: "User Data Deletion Instructions | Echoes & Visions",
  description:
    "How to request deletion of Echoes & Visions data related to Threads/Meta connections, YouTube/Google operator credentials, and newsletter subscriptions.",
}

export default function DataDeletionPage() {
  return (
    <LegalDoc title="User Data Deletion Instructions" updated="25 December 2026">
      <LegalSection title="Purpose">
        <LegalP>
          This page explains how to request deletion of personal data associated
          with Echoes &amp; Visions, including Meta Threads connections and
          YouTube / Google operator credentials used by our publishing
          integration. It is the human-readable instructions URL for Meta app
          settings. It is separate from Meta&apos;s automated callback endpoints
          listed below.
        </LegalP>
      </LegalSection>

      <LegalSection title="What we store for Threads / Meta">
        <LegalP>
          When an operator connects Threads, we may store OAuth access tokens and
          identity fields for that connection (Meta user id, username, expiry,
          scopes). We use that material only to operate the connected publishing
          integration.
        </LegalP>
      </LegalSection>

      <LegalSection title="Automated Meta data deletion (Threads)">
        <LegalP>
          Meta can call our data-deletion callback with a signed request when a
          user asks Meta to delete their data for this app. When that callback is
          deployed and configured:
        </LegalP>
        <LegalUl>
          <li>
            We verify Meta&apos;s <code>signed_request</code> (HMAC) using the
            Threads app secret.
          </li>
          <li>
            If the Meta <code>user_id</code> matches our stored Threads
            connection, we clear the stored access token and related identity
            fields and mark the integration disconnected (
            <code>providerStatus: revoked</code>).
          </li>
          <li>
            If there is no matching stored connection, we record that nothing was
            retained for that user id.
          </li>
          <li>
            We return a confirmation code and a status URL. You can open the status
            URL Meta provides to see the recorded outcome.
          </li>
        </LegalUl>
        <LegalP>
          Uninstalling / deauthorising the app in Meta similarly clears matching
          stored Threads tokens via our deauthorize callback.
        </LegalP>
        <LegalP>
          <strong>Callback paths (Production origin once deployed):</strong>
        </LegalP>
        <LegalUl>
          <li>
            Deauthorize:{" "}
            <code style={{ overflowWrap: "break-word" }}>
              POST https://www.echoesandvisions.com/api/social/oauth/threads/deauthorize
            </code>
          </li>
          <li>
            Data deletion:{" "}
            <code style={{ overflowWrap: "break-word" }}>
              POST https://www.echoesandvisions.com/api/social/oauth/threads/data-deletion
            </code>
          </li>
          <li>
            Status check:{" "}
            <code style={{ overflowWrap: "break-word" }}>
              GET https://www.echoesandvisions.com/api/social/oauth/threads/data-deletion/status?code=YOUR_CODE
            </code>
          </li>
        </LegalUl>
      </LegalSection>

      <LegalSection title="What the Meta deletion flow does not delete">
        <LegalUl>
          <li>
            Newsletter email records (those are not Threads connection tokens).
          </li>
          <li>
            Public articles, posts already published to Threads/Facebook/YouTube,
            or content that lives on Meta&apos;s or Google&apos;s platforms after
            publish.
          </li>
          <li>
            Operator account credentials unrelated to the Meta user id in the
            callback.
          </li>
          <li>
            Facebook Page or YouTube operator credentials, unless a separate
            disconnect or deletion process is completed for those integrations.
          </li>
        </LegalUl>
      </LegalSection>

      <LegalSection title="YouTube / Google revocation and deletion">
        <LegalP>
          Echoes &amp; Visions uses YouTube API Services with the scopes{" "}
          <code>youtube.upload</code> and <code>youtube.readonly</code>.
          Revocation, a user deletion request, and retention deadlines are
          separate.
        </LegalP>
        <LegalUl>
          <li>
            To revoke access, open{" "}
            <a
              href="https://security.google.com/settings/security/permissions"
              style={{ color: "#e7c27d" }}
            >
              Google security settings
            </a>{" "}
            and remove Echoes &amp; Visions access for the connected Google
            account. Revocation does not require a second deletion request.
          </li>
          <li>
            After a Google security-settings revocation, stored YouTube API data
            related to that grant must be deleted within 30 calendar days. This
            website does not yet automatically detect that revocation or delete
            stored YouTube OAuth material, channel identifiers, or other stored
            Authorised Data. This page does not claim that those deletions
            already happen automatically.
          </li>
          <li>
            Separately, you may request deletion of stored YouTube operator data
            by emailing{" "}
            <a
              href="mailto:privacy@echoesandvisions.com"
              style={{ color: "#e7c27d" }}
            >
              privacy@echoesandvisions.com
            </a>{" "}
            and asking for that deletion. That address is the direct monitored
            contact for YouTube privacy questions and deletion requests. You do
            not need to have received a newsletter in order to use it. A direct
            user deletion request must be completed within 7 calendar days.
            That 7-day obligation is separate from the 30-day Google
            security-settings revocation obligation. This website does not yet
            automatically complete that deletion. A deletion request is not
            required for revocation, and revocation is not required for a
            deletion request.
          </li>
          <li>
            For a YouTube privacy question, email{" "}
            <a
              href="mailto:privacy@echoesandvisions.com"
              style={{ color: "#e7c27d" }}
            >
              privacy@echoesandvisions.com
            </a>{" "}
            and state that you have a YouTube privacy question.
          </li>
          <li>
            Deleting data stored by this application does not delete videos or
            other data stored on YouTube. To delete data on YouTube, use a
            YouTube application or an authorised client that can delete that
            data.
          </li>
        </LegalUl>
      </LegalSection>

      <LegalSection title="Newsletter email">
        <LegalP>
          To stop emails: use the unsubscribe link in any Echoes &amp; Visions
          newsletter. That sets your subscriber status to{" "}
          <code>unsubscribed</code> and excludes you from future sends.
        </LegalP>
        <LegalP>
          To request removal of the stored email record itself (beyond
          unsubscribe), reply to a newsletter you received and ask for deletion of
          your subscriber record. We do not claim an anonymous self-serve
          hard-delete endpoint for newsletter rows beyond the unsubscribe flow
          described here.
        </LegalP>
      </LegalSection>

      <LegalSection title="Manual / follow-up requests">
        <LegalP>
          If you need confirmation for newsletter record removal beyond
          unsubscribe, reply to an Echoes &amp; Visions newsletter email and
          include the email address to delete. YouTube privacy questions and
          YouTube deletion requests use{" "}
          <a
            href="mailto:privacy@echoesandvisions.com"
            style={{ color: "#e7c27d" }}
          >
            privacy@echoesandvisions.com
          </a>
          , as described in the YouTube section above. For Threads outcomes,
          keep the Meta confirmation code and open the status URL returned by
          the data-deletion callback.
        </LegalP>
      </LegalSection>

      <LegalSection title="Related">
        <LegalUl>
          <li>
            <Link href="/privacy" style={{ color: "#e7c27d" }}>
              Privacy Policy
            </Link>
          </li>
          <li>
            <Link href="/terms" style={{ color: "#e7c27d" }}>
              Terms of Service
            </Link>
          </li>
        </LegalUl>
      </LegalSection>
    </LegalDoc>
  )
}
