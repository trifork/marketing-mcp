import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import { createBrandCache } from "@/service/brand-cache.server";
import { FakeLinkChecker } from "@/service/fake-link-checker";

describe("BrandCache.swap", () => {
  it("gives the snapshot a cached link check over the brand's brand.trifork.com URLs", async () => {
    const url = "https://brand.trifork.com/logo.svg";
    const linkChecker = new FakeLinkChecker([{ url, status: 404 }]);
    const cache = createBrandCache(linkChecker);
    const brand = createTestBrand();
    brand.content.toneOfVoice = `See ${url} and https://example.com/other.svg`;

    cache.swap(brand, []);

    expect(linkChecker.cachedUrls).toEqual([[url]]);
    expect(await cache.get()?.checkLinks()).toEqual({ checked: 1, broken: [{ url, status: 404 }] });
  });
});
