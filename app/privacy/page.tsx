import type { Metadata } from "next"
import Link from "next/link"
import LegalDoc, {
  LegalP,
  LegalSection,
  LegalUl,
} from "../../components/public/LegalDoc"

export const metadata: Metadata = {
  title: "Privacy Policy | Echoes & Visions",
  description:
    "How Echoes & Visions collects, uses, stores, and deletes personal data for the website, newsletter, and social integrations.",
}

export default function PrivacyPage() {
  return (
    <LegalDoc title="Privacy Policy" updated="25 December 2026">
      <LegalSection title="Who we are">
        <LegalP>
          This policy describes how Echoes &amp; Visions (&quot;we&quot;, &quot;us&quot;)
          handles personal information on{" "}
          <a href="https://www.echoesandvisions.com" style={{ color: "#e7c27d" }}>
            www.echoesandvisions.com
          </a>{" "}
          and related application endpoints used to publish and operate that site.
        </LegalP>
      </LegalSection>

      <LegalSection title="Information we collect">
        <LegalP>Depending on how you interact with us, we may store:</LegalP>
        <LegalUl>
          <li>
            <strong>Newsletter email.</strong> If you submit the public newsletter
            form, we store your email address, subscription status, source, and a
            consent marker recorded when you subscribe.
          </li>
          <li>
            <strong>Operator / account credentials.</strong> Signed-in operators of
            the publishing system have account identifiers required for
            authentication and audit. Those accounts are for operators, not for
            ordinary public readers.
          </li>
          <li>
            <strong>Social connection tokens (operator integrations).</strong> When
            an authorised operator connects a social account so Echoes &amp; Visions
            can publish on that channel, we store OAuth material for that
            connection. For Threads this may include access token, Meta user id,
            username, token expiry, and granted scopes (
            <code>threads_basic</code>, <code>threads_content_publish</code>).
            Facebook Page publishing may store user and Page tokens and selected
            Page metadata under scopes such as{" "}
            <code>pages_show_list</code>, <code>pages_manage_posts</code>, and{" "}
            <code>pages_read_engagement</code>. YouTube API Services store
            operator OAuth material for the connected YouTube channel, not as
            public reader data. The requested YouTube scopes are{" "}
            <code>youtube.upload</code> (
            <code style={{ overflowWrap: "break-word" }}>
              https://www.googleapis.com/auth/youtube.upload
            </code>
            ) and <code>youtube.readonly</code> (
            <code style={{ overflowWrap: "break-word" }}>
              https://www.googleapis.com/auth/youtube.readonly
            </code>
            ).
          </li>
          <li>
            <strong>Operational logs.</strong> We may record operational events and
            confirmation records needed to prove that a Meta deauthorize or data
            deletion request was handled (for example a confirmation code and
            status note). Those records store a hash of the Meta user id rather
            than retaining the raw user id after revocation.
          </li>
          <li>
            <strong>Technical request data.</strong> Standard hosting and security
            controls may process IP address and request metadata briefly for rate
            limiting, abuse prevention, and delivery (for example public capture
            limits on newsletter endpoints).
          </li>
        </LegalUl>
      </LegalSection>

      <LegalSection title="How we use information">
        <LegalUl>
          <li>Send newsletter messages you subscribed to.</li>
          <li>
            Operate governed publishing to connected social channels (Threads,
            Facebook Pages, YouTube) under operator approval.
          </li>
          <li>
            Honour Meta uninstall / data-deletion callbacks by clearing matching
            stored Threads OAuth tokens.
          </li>
          <li>Secure the site, prevent abuse, and maintain auditability.</li>
        </LegalUl>
        <LegalP>
          We do not sell personal information. Social publishing uses only the
          permissions granted for the connected operator integrations listed above.
        </LegalP>
      </LegalSection>

      <LegalSection title="Newsletter">
        <LegalP>
          Subscribing records your email as active. Unsubscribing (via the
          tokenised link in a newsletter email, or the unsubscribe API that link
          uses) sets the subscription status to <code>unsubscribed</code> so you
          are excluded from future sends. Unsubscribe does not by itself hard-delete
          the email row; see{" "}
          <Link href="/data-deletion" style={{ color: "#e7c27d" }}>
            Data deletion instructions
          </Link>{" "}
          if you want the stored email record removed.
        </LegalP>
      </LegalSection>

      <LegalSection title="YouTube API Services and Google user data">
        <LegalP>
          Echoes &amp; Visions uses YouTube API Services so an authorised
          operator can publish approved videos to the Echoes &amp; Visions
          YouTube channel and confirm that channel. This application accesses
          Google user data only for that operator-connected YouTube publication
          function.
        </LegalP>
        <LegalP>Depending on the connected operator grant, we may access, use, store, or share:</LegalP>
        <LegalUl>
          <li>
            OAuth access and refresh tokens, token expiry, and the granted
            scopes <code>youtube.upload</code> and <code>youtube.readonly</code>.
          </li>
          <li>
            YouTube channel identifiers and public channel title needed to
            confirm the destination channel before publication.
          </li>
          <li>
            Video metadata and upload status for operator-approved publication
            jobs.
          </li>
        </LegalUl>
        <LegalP>
          We use this Google user data only to provide, secure, and audit the
          YouTube publication features described here. We do not sell Google
          user data. We do not use Google user data for advertising. We do not
          transfer Google user data except as needed to operate YouTube API
          Services, to secure the service, or to comply with law.
        </LegalP>
        <LegalP>
          Google&apos;s handling of Google account data is described in the{" "}
          <a
            href="https://www.google.com/policies/privacy"
            style={{ color: "#e7c27d" }}
          >
            Google Privacy Policy
          </a>
          . You can revoke Echoes &amp; Visions access to your Google account at{" "}
          <a
            href="https://security.google.com/settings/security/permissions"
            style={{ color: "#e7c27d" }}
          >
            Google security settings
          </a>
          . Revoking access there does not require a second deletion request.
          After that revocation, we must stop using the revoked grant. This
          website does not yet provide an in-client YouTube revoke control, and
          it does not yet automatically detect a Google-settings revocation or
          delete stored YouTube OAuth material. This page does not claim that
          those deletions already happen automatically.
        </LegalP>
        <LegalP>
          Separately from revocation, you may request deletion of stored YouTube
          operator data related to you. Email{" "}
          <a
            href="mailto:privacy@echoesandvisions.com"
            style={{ color: "#e7c27d" }}
          >
            privacy@echoesandvisions.com
          </a>{" "}
          and state that you are requesting deletion of stored YouTube operator
          data. That address is the direct monitored contact for YouTube privacy
          questions and deletion requests. You do not need to have received a
          newsletter in order to use it. A direct user deletion request must be
          completed within 7 calendar days. This website does not yet
          automatically complete that deletion. This page does not claim that
          those deletions already happen automatically. Deleting data stored by
          this application does not delete videos or other data stored on
          YouTube. To delete data on YouTube, use a YouTube application or an
          authorised client that can delete that data. The related deletion
          instructions are also published at{" "}
          <Link href="/data-deletion" style={{ color: "#e7c27d" }}>
            /data-deletion
          </Link>
          .
        </LegalP>
        <LegalP>
          Use of information received from Google APIs adheres to the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            style={{ color: "#e7c27d" }}
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </LegalP>
      </LegalSection>

      <LegalSection title="Threads / Meta social data">
        <LegalP>
          Threads OAuth is used so Echoes &amp; Visions can identify the connected
          Threads account and publish content the operator has approved. When Meta
          sends a verified deauthorize or data-deletion <code>signed_request</code>
          for a Meta user id that matches our stored Threads connection, we clear
          that connection&apos;s access token and related identity fields and mark
          the integration disconnected. If the Meta user id does not match any
          stored connection, we do not retain that user&apos;s Threads token
          material—there is nothing further to delete for that id.
        </LegalP>
        <LegalP>
          Meta&apos;s automated data-deletion callback and the human-readable
          instructions page are documented at{" "}
          <Link href="/data-deletion" style={{ color: "#e7c27d" }}>
            /data-deletion
          </Link>
          .
        </LegalP>
      </LegalSection>

      <LegalSection title="Retention">
        <LegalP>
          Newsletter emails are retained while subscribed or until removed after an
          unsubscribe / deletion request. Revoked social tokens are cleared from
          the live integration config when a matching Meta callback succeeds.
          YouTube OAuth tokens may be stored while the operator connection
          remains authorised. Other stored YouTube Authorised Data that is not
          in a longer-retention category must be deleted or refreshed within 30
          calendar days. After a Google security-settings revocation, stored
          YouTube API data related to that grant must be deleted within 30
          calendar days. A direct user request to delete stored YouTube data
          must be completed within 7 calendar days. That 7-day deletion-request
          obligation is separate from the 30-day Google security-settings
          revocation obligation. This website does not yet automatically
          complete those YouTube deletions. Operational confirmation records for
          deletion requests may be kept so we can show status for the
          confirmation code Meta returns to the user.
        </LegalP>
      </LegalSection>

      <LegalSection title="Your choices">
        <LegalUl>
          <li>Unsubscribe from newsletter emails using the link in any message.</li>
          <li>
            Disconnect Threads via Meta&apos;s app settings (triggers our
            deauthorize callback when configured and deployed).
          </li>
          <li>
            Revoke YouTube / Google access at{" "}
            <a
              href="https://security.google.com/settings/security/permissions"
              style={{ color: "#e7c27d" }}
            >
              Google security settings
            </a>
            .
          </li>
          <li>
            Request data deletion using the instructions at{" "}
            <Link href="/data-deletion" style={{ color: "#e7c27d" }}>
              /data-deletion
            </Link>
            .
          </li>
        </LegalUl>
      </LegalSection>

      <LegalSection title="Contact">
        <LegalP>
          For privacy questions or deletion requests that are not completed by the
          automated flows above:
        </LegalP>
        <LegalUl>
          <li>
            Newsletter: use the unsubscribe link in any Echoes &amp; Visions
            newsletter email, or reply to that email and request deletion of your
            subscriber record.
          </li>
          <li>
            Threads / Meta: use Meta&apos;s in-app remove-app / data-deletion
            controls for this application (triggers our signed callbacks), or
            follow{" "}
            <Link href="/data-deletion" style={{ color: "#e7c27d" }}>
              /data-deletion
            </Link>
            .
          </li>
          <li>
            YouTube / Google privacy questions: email{" "}
            <a
              href="mailto:privacy@echoesandvisions.com"
              style={{ color: "#e7c27d" }}
            >
              privacy@echoesandvisions.com
            </a>{" "}
            and state that you have a YouTube privacy question. Revocation at
            Google security settings does not require a deletion request.
          </li>
          <li>
            YouTube / Google deletion requests: email{" "}
            <a
              href="mailto:privacy@echoesandvisions.com"
              style={{ color: "#e7c27d" }}
            >
              privacy@echoesandvisions.com
            </a>{" "}
            and request deletion of stored YouTube operator data. A direct
            deletion request must be completed within 7 calendar days. This is
            separate from revocation. After a Google security-settings
            revocation, stored YouTube API data must be deleted within 30
            calendar days.
          </li>
        </LegalUl>
      </LegalSection>

      <LegalSection title="Related">
        <LegalUl>
          <li>
            <Link href="/terms" style={{ color: "#e7c27d" }}>
              Terms of Service
            </Link>
          </li>
          <li>
            <Link href="/data-deletion" style={{ color: "#e7c27d" }}>
              User Data Deletion Instructions
            </Link>
          </li>
        </LegalUl>
      </LegalSection>
    </LegalDoc>
  )
}
