import { describe, expect, it } from "bun:test";
import { changedBrandLinks, extractBrandLinks } from "@/service/brand-links";

const a = "https://brand.trifork.com/a.png";
const b = "https://brand.trifork.com/b.png";
const base = "https://brand.trifork.com/wp-content/uploads";

describe("extractBrandLinks", () => {
  it("finds unique brand.trifork.com URLs across texts and strips trailing punctuation", () => {
    const links = extractBrandLinks([
      `See ${base}/a.png, and "${base}/b.svg".`,
      `| ${base}/a.png | https://example.com/c.png |`,
      `<img src="${base}/c.jpg" />`,
    ]);

    expect(links).toEqual([`${base}/a.png`, `${base}/b.svg`, `${base}/c.jpg`]);
  });
});

describe("changedBrandLinks", () => {
  it("returns nothing when no link changed", () => {
    const brand = { logo: a, nested: [{ text: `see ${b}.` }] };
    expect(changedBrandLinks(brand, structuredClone(brand))).toEqual([]);
  });

  it("returns only added or changed URLs, with their path", () => {
    expect(changedBrandLinks({ logo: a, list: [b] }, { logo: b, list: [b, "https://brand.trifork.com/c"] })).toEqual([
      { path: "list.1", url: "https://brand.trifork.com/c" },
    ]);
    expect(changedBrandLinks({ logo: a }, { logo: `${a}?v=2` })).toEqual([{ path: "logo", url: `${a}?v=2` }]);
  });

  it("ignores other hosts and lists a new URL once", () => {
    expect(changedBrandLinks({}, { x: "https://example.com/a", y: a, z: `${a} and again ${a}` })).toEqual([
      { path: "y", url: a },
    ]);
  });

  it("treats every link as new without an old brand", () => {
    expect(changedBrandLinks(undefined, { logo: a })).toEqual([{ path: "logo", url: a }]);
  });
});
