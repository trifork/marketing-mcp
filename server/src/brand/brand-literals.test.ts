import { describe, expect, it } from "bun:test";
import { colors } from ".";

const brandColors = [
  ...Object.values(colors.scales).flatMap((steps) => Object.values(steps)),
  colors.white,
  ...colors.roles.map((r) => r.value),
];

const toolFiles = new Bun.Glob("**/*.{ts,md,json,html,css}");
const toolsDir = new URL("../tools", import.meta.url).pathname;

describe("tool content", () => {
  it("uses brand values instead of literal brand colours", async () => {
    const found: string[] = [];
    for (const file of toolFiles.scanSync(toolsDir)) {
      const text = (await Bun.file(`${toolsDir}/${file}`).text()).toLowerCase();
      for (const color of brandColors) if (text.includes(color.toLowerCase())) found.push(`${file}: ${color}`);
    }
    expect(found).toEqual([]);
  });
});
