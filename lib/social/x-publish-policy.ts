/** Authorised X account: David O George (@GmDavidoshoba). */
export const AUTHORISED_X_ACCOUNT_ID = "2330006420";

export const CANONICAL_ARTICLE_ORIGIN = "https://www.echoesandvisions.com";

export const X_WEIGHTED_URL_LENGTH = 23;

export const X_MAX_WEIGHTED_LENGTH = 280;

export function canonicalArticleUrl(slug: string): string {
  return `${CANONICAL_ARTICLE_ORIGIN}/blog/${slug}`;
}

const CANONICAL_ARTICLE_HOSTS = new Set([
  "www.echoesandvisions.com",
  "echoesandvisions.com",
]);

/**
 * Legacy category article URLs such as `/blog/ai-tools/{slug}` or `/{category}/{slug}`.
 * Canonical public identity is only `/blog/{slug}` with no category segment.
 */
export function isLegacyCategoryArticleUrl(url: string, slug: string): boolean {
  try {
    const parsed = new URL(url);
    if (!CANONICAL_ARTICLE_HOSTS.has(parsed.hostname.toLowerCase())) return false;
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length === 3 && parts[0] === "blog" && parts[2] === slug) {
      return true;
    }
    if (parts.length === 2 && parts[0] !== "blog" && parts[1] === slug) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function extractHttpUrls(content: string): string[] {
  return [...content.matchAll(/https?:\/\/[^\s<>"']+/gi)].map((match) =>
    match[0].replace(/[),.;!?]+$/g, ""),
  );
}

export function xWeightedLength(content: string): number {
  return extractHttpUrls(content).reduce(
    (weight, url) => weight + X_WEIGHTED_URL_LENGTH - url.length,
    content.length,
  );
}

export function checkArticleLink(
  content: string,
  slug: string,
):
  | { ok: true }
  | { ok: false; code: "missing_canonical_url" | "incorrect_article_link" } {
  const canonical = canonicalArticleUrl(slug);
  const urls = extractHttpUrls(content);
  const hasCanonical = urls.some((url) => url === canonical);
  const incorrect = urls.some((url) => {
    try {
      if (isLegacyCategoryArticleUrl(url, slug)) return true;
      return new URL(url).pathname.startsWith("/blog/") && url !== canonical;
    } catch {
      return false;
    }
  });
  if (incorrect) return { ok: false, code: "incorrect_article_link" };
  if (!hasCanonical) return { ok: false, code: "missing_canonical_url" };
  return { ok: true };
}

export function checkXLength(
  content: string,
): { ok: true } | { ok: false; code: "invalid_length" } {
  const weight = xWeightedLength(content);
  if (weight < 1 || weight > X_MAX_WEIGHTED_LENGTH) {
    return { ok: false, code: "invalid_length" };
  }
  return { ok: true };
}

export function accountMatchesAuthorisedPublisher(id: unknown): boolean {
  return String(id) === AUTHORISED_X_ACCOUNT_ID;
}
