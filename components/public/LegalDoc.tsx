import Link from "next/link"
import type { ReactNode } from "react"

const NAV = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/data-deletion", label: "Data deletion" },
] as const

export default function LegalDoc({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: ReactNode
}) {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0a0a0a",
        color: "#f5f5f4",
        fontFamily: 'Georgia, "Times New Roman", serif',
      }}
    >
      <header
        style={{
          borderBottom: "1px solid rgba(255,255,255,0.12)",
          padding: "1rem 1.25rem",
        }}
      >
        <div
          style={{
            maxWidth: "42rem",
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            gap: "0.75rem 1.25rem",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Link
            href="/sovereign-ai"
            style={{
              color: "#f5f5f4",
              textDecoration: "none",
              fontWeight: 700,
              fontFamily: "system-ui, sans-serif",
              letterSpacing: "0.02em",
            }}
          >
            Echoes &amp; Visions
          </Link>
          <nav
            style={{
              display: "flex",
              gap: "1rem",
              fontFamily: "system-ui, sans-serif",
              fontSize: "0.875rem",
            }}
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{ color: "rgba(245,245,244,0.75)", textDecoration: "none" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <article
        style={{
          maxWidth: "42rem",
          margin: "0 auto",
          padding: "2.5rem 1.25rem 4rem",
          lineHeight: 1.65,
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "system-ui, sans-serif",
            fontSize: "0.75rem",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "rgba(245,245,244,0.55)",
          }}
        >
          Echoes &amp; Visions
        </p>
        <h1
          style={{
            margin: "0.5rem 0 0.35rem",
            fontSize: "clamp(1.75rem, 4vw, 2.35rem)",
            lineHeight: 1.2,
            fontWeight: 700,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            margin: "0 0 2rem",
            fontFamily: "system-ui, sans-serif",
            fontSize: "0.875rem",
            color: "rgba(245,245,244,0.55)",
          }}
        >
          Last updated: {updated}
        </p>
        <div
          style={{
            fontSize: "1.05rem",
          }}
        >
          {children}
        </div>
      </article>
    </main>
  )
}

export function LegalSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section style={{ marginBottom: "1.75rem" }}>
      <h2
        style={{
          fontSize: "1.25rem",
          margin: "0 0 0.65rem",
          fontFamily: "system-ui, sans-serif",
          fontWeight: 650,
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

export function LegalP({ children }: { children: ReactNode }) {
  return <p style={{ margin: "0 0 0.85rem" }}>{children}</p>
}

export function LegalUl({ children }: { children: ReactNode }) {
  return (
    <ul style={{ margin: "0 0 0.85rem", paddingLeft: "1.25rem" }}>{children}</ul>
  )
}
