const brandLinkPattern = /https:\/\/brand\.trifork\.com\/[^\s"'`<>()|\\]+/g;

export function extractBrandLinks(texts: string[]): string[] {
  const links = new Set<string>();
  for (const text of texts) {
    for (const [match] of text.matchAll(brandLinkPattern)) links.add(match.replace(/[.,;:]+$/, ""));
  }
  return [...links].sort();
}

export type BrandLink = { path: string; url: string };

function links(value: unknown, path = ""): BrandLink[] {
  if (typeof value === "string") return extractBrandLinks([value]).map((url) => ({ path, url }));
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => links(child, path ? `${path}.${key}` : key));
}

/** The brand.trifork.com URLs in next that old doesn't contain anywhere, each with the first path it appears at. */
export function changedBrandLinks(old: unknown, next: unknown): BrandLink[] {
  const known = new Set(links(old).map((l) => l.url));
  const seen = new Set<string>();
  return links(next).filter(({ url }) => !known.has(url) && !seen.has(url) && seen.add(url));
}
