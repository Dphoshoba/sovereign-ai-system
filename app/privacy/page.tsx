import type { Metadata } from "next"
import Link from "next/link"
import LegalDoc, {
  LegalP,
  LegalSection,
  LegalUl,
} from "../../../components/public/LegalDoc"

export const metadata: Metadata = {
  title: "Privacy Policy | Echoes & Visions",
  description:
    "How Echoes & Visions collects, uses, stores, and deletes personal data for the website, newsletter, and social integrations.",
}

export default function PrivacyPage() {
  return (
    <LegalDoc title="Privacy Policy" updated="11 December 2026">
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
            <code>pages_read_engagement</code>. YouTube OAuth material used by the
            local media worker is stored as operator credentials for that worker,
            not as public reader data.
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
          Operational confirmation records for deletion requests may be kept so we
          can show status for the confirmation code Meta returns to the user.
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
