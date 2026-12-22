/**
 * M11-04 storefront prototype — SYNTHETIC product catalogue.
 *
 * Hard invariant (pinned by tests): every product is synthetic test data.
 * No real collection file, atlas resource id, artwork file or teaching
 * download is ever referenced here — the prototype must not expose protected
 * content (EV-ATLAS-M11 §M11-04).
 */

export type StoreProductSeed = {
  slug: string
  title: string
  description: string
  priceAudCents: number
  formats: string[]
  licenceProposal: string
}

export const SYNTHETIC_PRODUCTS: readonly StoreProductSeed[] = [
  {
    slug: "synthetic-teaching-ebook",
    title: "SYNTHETIC TEST PRODUCT — Teaching Ebook (placeholder)",
    description:
      "Prototype placeholder standing in for a digital teaching book SKU. Delivery payload is generated test text, not a real publication. Prices mirror the M11-03 PROPOSALS for flow testing only and are not offers.",
    priceAudCents: 2900,
    formats: ["PDF (synthetic)", "EPUB (synthetic)"],
    licenceProposal: "Personal-use licence (proposal text placeholder).",
  },
  {
    slug: "synthetic-complete-bundle",
    title: "SYNTHETIC TEST PRODUCT — Complete Bundle (placeholder)",
    description:
      "Prototype placeholder standing in for the bundle SKU. Tests multi-format entitlement and download audit paths with generated payloads.",
    priceAudCents: 9900,
    formats: ["ZIP (synthetic)"],
    licenceProposal: "Personal/teacher licence (proposal text placeholder).",
  },
  {
    slug: "synthetic-print-credit",
    title: "SYNTHETIC TEST PRODUCT — Print Credit (placeholder)",
    description:
      "Prototype placeholder standing in for a print-on-demand credit SKU. No print fulfilment exists in the prototype; the credit is a test entitlement row only.",
    priceAudCents: 12900,
    formats: ["Credit (synthetic)"],
    licenceProposal: "Single-site display licence (proposal text placeholder).",
  },
]

/** Deterministic synthetic download payload + its integrity facts. */
export function syntheticPayloadFor(productSlug: string): { bytes: Buffer; sha256: string } {
  const crypto = require("node:crypto") as typeof import("node:crypto")
  const text = [
    "SYNTHETIC TEST FILE — M11-04 storefront prototype.",
    `Product: ${productSlug}`,
    "This payload is generated test data. It contains no teaching content,",
    "no collection file and no Scripture quotation. publicationEligible:false.",
    "Soli Deo Gloria.",
  ].join("\n")
  const bytes = Buffer.from(text, "utf8")
  return { bytes, sha256: crypto.createHash("sha256").update(bytes).digest("hex") }
}
