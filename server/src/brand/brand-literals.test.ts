import { describe, expect, it } from "bun:test";
import { colors, paletteEntries, typography } from ".";

const brandColors = [...paletteEntries.map(([, , value]) => value), colors.white, ...colors.roles.map((r) => r.value)];

/** Literals that bypass brand values: ad-hoc tints, the pill radius, and the font stack or URL. */
const bannedLiterals = ["rgba(", "opacity:", "999px", typography.stack, typography.googleFontsUrl];

const toolFiles = new Bun.Glob("**/*.{ts,md,json,html,css}");
const toolsDir = new URL("../tools", import.meta.url).pathname;

describe("tool content", () => {
  it("uses brand values instead of literal brand colours, tints, radii and fonts", async () => {
    const found: string[] = [];
    for (const file of toolFiles.scanSync(toolsDir)) {
      const text = (await Bun.file(`${toolsDir}/${file}`).text()).toLowerCase();
      for (const literal of [...brandColors, ...bannedLiterals])
        if (text.includes(literal.toLowerCase())) found.push(`${file}: ${literal}`);
    }
    expect(found).toEqual([]);
  });
});
