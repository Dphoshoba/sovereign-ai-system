import type { Metadata } from "next"
import Link from "next/link"
import LegalDoc, {
  LegalP,
  LegalSection,
  LegalUl,
} from "../../components/public/LegalDoc"

export const metadata: Metadata = {
  title: "Terms of Service | Echoes & Visions",
  description:
    "Terms for using the Echoes & Visions website, newsletter, and related publishing services.",
}

export default function TermsPage() {
  return (
    <LegalDoc title="Terms of Service" updated="25 December 2026">
      <LegalSection title="Agreement">
        <LegalP>
          By using{" "}
          <a href="https://www.echoesandvisions.com" style={{ color: "#e7c27d" }}>
            www.echoesandvisions.com
          </a>{" "}
          and related Echoes &amp; Visions application endpoints, you agree to these
          terms. If you do not agree, do not use the site or subscribe to the
          newsletter.
        </LegalP>
      </LegalSection>

      <LegalSection title="What the service is">
        <LegalP>
          Echoes &amp; Visions publishes editorial content (including articles and
          related media) and may send a newsletter to people who subscribe. An
          authorised operator may also connect social platforms—including Meta
          Threads, Facebook Pages, and YouTube—so approved content can be
          distributed through those channels. Public visitors are not granted
          operator access to the publishing console.
        </LegalP>
      </LegalSection>

      <LegalSection title="Accounts and operator access">
        <LegalP>
          Operator accounts, OAuth connections, and publishing tools are restricted
          to authorised users. You must not attempt to access non-public
          administrative routes, credentials, or another party&apos;s social
          connection tokens.
        </LegalP>
      </LegalSection>

      <LegalSection title="Newsletter">
        <LegalP>
          If you subscribe, you consent to receive Echoes &amp; Visions email
          communications at the address you provide. You can unsubscribe at any
          time using the link in those emails. See our{" "}
          <Link href="/privacy" style={{ color: "#e7c27d" }}>
            Privacy Policy
          </Link>{" "}
          for how subscription data is stored.
        </LegalP>
      </LegalSection>

      <LegalSection title="Social integrations">
        <LegalP>
          Social OAuth connections are established by operators under Meta, Google,
          or other provider terms that apply to those platforms. When you connect a
          Threads account to this application as an operator, you authorise the
          scopes requested at connect time (currently identity / basic profile and
          content publish for Threads). Disconnecting the app in Meta, or a Meta
          data-deletion request for a matching user id, causes us to clear stored
          Threads tokens for that connection as described in the{" "}
          <Link href="/data-deletion" style={{ color: "#e7c27d" }}>
            Data deletion instructions
          </Link>
          .
        </LegalP>
      </LegalSection>

      <LegalSection title="YouTube Terms of Service">
        <LegalP>
          Echoes &amp; Visions uses YouTube API Services to publish
          operator-approved videos and to confirm the connected YouTube channel.
          By using this YouTube API client, you agree to be bound by the{" "}
          <a href="https://www.youtube.com/t/terms" style={{ color: "#e7c27d" }}>
            YouTube Terms of Service
          </a>
          .
        </LegalP>
      </LegalSection>

      <LegalSection title="Content">
        <LegalUl>
          <li>
            Site content (articles, branding, downloads, and media) is owned by
            Echoes &amp; Visions or its licensors unless otherwise stated.
          </li>
          <li>
            You may read and share links for personal, non-commercial use. You may
            not scrape, republish wholesale, or misuse automated access in a way
            that harms the service or other users.
          </li>
          <li>
            Content on third-party platforms (Threads, Facebook, YouTube, email
            inboxes) remains subject to those platforms&apos; rules.
          </li>
        </LegalUl>
      </LegalSection>

      <LegalSection title="Acceptable use">
        <LegalP>
          Do not use the site to break the law, probe for vulnerabilities outside a
          coordinated disclosure, spam the newsletter endpoints, or interfere with
          publishing, authentication, or rate-limiting controls.
        </LegalP>
      </LegalSection>

      <LegalSection title="Disclaimers">
        <LegalP>
          The site and newsletter are provided as available. Editorial and teaching
          content is informational; it is not professional legal, financial, or
          medical advice. We do not warrant uninterrupted availability of social
          publishing, which also depends on third-party APIs and operator approval
          gates.
        </LegalP>
      </LegalSection>

      <LegalSection title="Limitation of liability">
        <LegalP>
          To the fullest extent permitted by law, Echoes &amp; Visions is not liable
          for indirect, incidental, or consequential damages arising from use of
          the site, newsletter, or social distribution features.
        </LegalP>
      </LegalSection>

      <LegalSection title="Changes">
        <LegalP>
          We may update these terms by posting a revised version on this page with
          an updated date. Continued use after posting constitutes acceptance of
          the revised terms.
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
            <Link href="/data-deletion" style={{ color: "#e7c27d" }}>
              User Data Deletion Instructions
            </Link>
          </li>
        </LegalUl>
      </LegalSection>
    </LegalDoc>
  )
}
