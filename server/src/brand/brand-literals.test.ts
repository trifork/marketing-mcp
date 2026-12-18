import { describe, expect, it } from "bun:test";
import { joinSections } from "@/domain/sections";
import { paletteEntries, resolvedColors } from "@/domain/values";
import { loadBrand } from "./load-brand.server";

const brand = loadBrand();
const colors = resolvedColors(brand);
const brandColors = [
  ...paletteEntries(colors).map(([, , value]) => value),
  colors.white,
  ...colors.roles.map((r) => r.value),
];

/** Literals that bypass brand values: ad-hoc tints, the pill radius, and the font stack or URL. */
const bannedLiterals = ["rgba(", "opacity:", "999px", brand.typography.stack, brand.typography.googleFontsUrl];

const templates = {
  "content.toneOfVoice": brand.content.toneOfVoice,
  "content.components": joinSections(brand.content.components),
  "content.socialPostGuidelines": joinSections(brand.content.socialPostGuidelines),
  "slides.baseCss": brand.slides.baseCss,
  ...Object.fromEntries(Object.entries(brand.slides.layouts).map(([name, l]) => [`slides.layouts.${name}`, l.html])),
};

const toolsDir = new URL("../tools", import.meta.url).pathname;

describe("brand templates and tool code", () => {
  it("use brand values instead of literal brand colours, tints, radii and fonts", async () => {
    const texts: [string, string][] = Object.entries(templates);
    for (const file of new Bun.Glob("**/*.ts").scanSync(toolsDir))
      if (!file.endsWith(".test.ts")) texts.push([file, await Bun.file(`${toolsDir}/${file}`).text()]);
    const found: string[] = [];
    for (const [name, text] of texts)
      for (const literal of [...brandColors, ...bannedLiterals])
        if (text.toLowerCase().includes(literal.toLowerCase())) found.push(`${name}: ${literal}`);
    expect(found).toEqual([]);
  });
});
