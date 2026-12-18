import type { Brand } from "@/domain/brand";
import { extractBrandLinks } from "@/service/brand-links";
import type { LinkChecker, LinkReport } from "@/service/ports";
import type { RenderedTool } from "@/tools/render-all";

/** Everything the server routes serve for one brand version. */
export type BrandSnapshot = {
  brand: Brand;
  tools: RenderedTool[];
  checkLinks: () => Promise<LinkReport>;
};

export type BrandCache = {
  /** The live snapshot, or undefined until the brand has been loaded at boot. */
  get(): BrandSnapshot | undefined;
  /** Replaces the live snapshot in one assignment, so a request sees either the old or the new brand. */
  swap(brand: Brand, tools: RenderedTool[]): void;
};

export function createBrandCache(linkChecker: LinkChecker): BrandCache {
  let current: BrandSnapshot | undefined;
  return {
    get: () => current,
    swap(brand, tools) {
      current = { brand, tools, checkLinks: linkChecker.cached(extractBrandLinks([JSON.stringify(brand)])) };
    },
  };
}
