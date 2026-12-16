/**
 * EV-ATLAS-01 — Atlas visual identity tokens and contrast checking.
 *
 * Every text pair used by atlas UI must come from ATLAS_TEXT_PAIRS and pass
 * WCAG AA (asserted in tests/biblical-atlas/atlas-foundation.test.ts).
 * Gold is an accent on navy only — never text on cream (≈2:1, fails AA).
 */

export const ATLAS_COLORS = {
  royalNavy: "#0B1930",
  gold: "#D4AF37",
  cream: "#FFF8E7",
  darkText: "#111827",
  lightText: "#FFFFFF",
} as const

export type AtlasTextPair = {
  name: string
  foreground: string
  background: string
}

/** The only approved foreground/background pairings for atlas text. */
export const ATLAS_TEXT_PAIRS: readonly AtlasTextPair[] = [
  { name: "dark-panel-body", foreground: ATLAS_COLORS.cream, background: ATLAS_COLORS.royalNavy },
  { name: "dark-panel-light", foreground: ATLAS_COLORS.lightText, background: ATLAS_COLORS.royalNavy },
  { name: "dark-panel-accent", foreground: ATLAS_COLORS.gold, background: ATLAS_COLORS.royalNavy },
  { name: "light-panel-body", foreground: ATLAS_COLORS.darkText, background: ATLAS_COLORS.cream },
]

export const WCAG_AA_NORMAL_TEXT = 4.5
export const WCAG_AA_LARGE_TEXT = 3

function channelLuminance(byte: number): number {
  const srgb = byte / 255
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

/** WCAG 2.x relative luminance from a #RRGGBB hex colour. */
export function relativeLuminance(hex: string): number {
  const value = hex.replace("#", "")
  if (!/^[0-9a-fA-F]{6}$/.test(value)) {
    throw new Error(`relativeLuminance expects #RRGGBB, received "${hex}"`)
  }
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  )
}

/** WCAG contrast ratio (1–21) between two #RRGGBB hex colours. */
export function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA)
  const lb = relativeLuminance(hexB)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return (lighter + 0.05) / (darker + 0.05)
}
