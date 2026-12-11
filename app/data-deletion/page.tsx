import type { Metadata } from "next"
import Link from "next/link"
import LegalDoc, {
  LegalP,
  LegalSection,
  LegalUl,
} from "../../../components/public/LegalDoc"

export const metadata: Metadata = {
  title: "User Data Deletion Instructions | Echoes & Visions",
  description:
    "How to request deletion of Echoes & Visions data related to Threads/Meta connections and newsletter subscriptions.",
}

export default function DataDeletionPage() {
  return (
    <LegalDoc title="User Data Deletion Instructions" updated="11 December 2026">
      <LegalSection title="Purpose">
        <LegalP>
          This page explains how to request deletion of personal data associated
          with Echoes &amp; Visions, including Meta Threads connections used by our
          publishing integration. It is the human-readable instructions URL for
          Meta app settings. It is separate from Meta&apos;s automated callback
          endpoints listed below.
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
            <code>
              POST https://www.echoesandvisions.com/api/social/oauth/threads/deauthorize
            </code>
          </li>
          <li>
            Data deletion:{" "}
            <code>
              POST https://www.echoesandvisions.com/api/social/oauth/threads/data-deletion
            </code>
          </li>
          <li>
            Status check:{" "}
            <code>
              GET https://www.echoesandvisions.com/api/social/oauth/threads/data-deletion/status?code=YOUR_CODE
            </code>
          </li>
        </LegalUl>
        <LegalP>
          Until an authorised Production redeploy includes these routes, Meta
          callbacks may not yet be reachable on the live host even though this
          instructions page documents the intended behaviour.
        </LegalP>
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

      <LegalSection title="Newsletter email">
        <LegalP>
          To stop emails: use the unsubscribe link in any Echoes &amp; Visions
          newsletter. That sets your subscriber status to{" "}
          <code>unsubscribed</code> and excludes you from future sends.
        </LegalP>
        <LegalP>
          To request removal of the stored email record itself (beyond
          unsubscribe), reply to a newsletter you received and ask for deletion of
          your subscriber record, or contact the site operator through the channels
          published for Echoes &amp; Visions. We do not claim an anonymous
          self-serve hard-delete endpoint for newsletter rows beyond the
          unsubscribe flow described here.
        </LegalP>
      </LegalSection>

      <LegalSection title="Manual / follow-up requests">
        <LegalP>
          If automated Meta deletion is unavailable, or you need confirmation for
          newsletter record removal, contact us by replying to an Echoes &amp;
          Visions newsletter or through the operator contact channel for the site.
          Include the email address or Meta confirmation code relevant to your
          request.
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
