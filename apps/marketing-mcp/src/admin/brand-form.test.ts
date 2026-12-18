import { describe, expect, test } from "bun:test";
import {
  chipOptions,
  fieldName,
  formatRoleColor,
  parseRoleColor,
  roleColorBases,
  unknownPlaceholders,
} from "@/admin/brand-form";
import { adminSections, proseHelp } from "@/admin/sections";
import { createTestBrand } from "@/create-test-brand";
import { blockKeys } from "@/domain/blocks";
import { templates } from "@/domain/brand-text";
import { resolveColor } from "@/domain/values";
import { tools } from "@/tools/registry";

const brand = createTestBrand();

describe("fieldName", () => {
  test("brackets array indexes but not numeric record keys", () => {
    expect(fieldName("colors.roles.2.color", brand)).toBe("colors.roles[2].color");
    expect(fieldName("layout.social.formats.0.titleSizes.1", brand)).toBe("layout.social.formats[0].titleSizes[1]");
    expect(fieldName("colors.scales.orange.500", brand)).toBe("colors.scales.orange.500");
    expect(fieldName("tools.get_trifork_colors.description", brand)).toBe("tools.get_trifork_colors.description");
  });
});

describe("value chips", () => {
  test("offer every value placeholder with its value, but no generated blocks", () => {
    const options = chipOptions(brand);
    expect(options).toContainEqual({ key: "color.blue.500", value: "#0000AA" });
    expect(options.some((o) => blockKeys.includes(o.key))).toBe(false);
  });

  test("unknown placeholders are reported once each", () => {
    expect(unknownPlaceholders(brand, "{{color.blue.500}} {{nope}} {{ nope }} {{colors.roles}}")).toEqual(["nope"]);
  });
});

describe("role colours", () => {
  test("round-trip with and without opacity", () => {
    expect(parseRoleColor("ink 950 90%")).toEqual({ base: "ink 950", alpha: 90 });
    expect(parseRoleColor("white")).toEqual({ base: "white" });
    expect(formatRoleColor({ base: "ink 950", alpha: 90 })).toBe("ink 950 90%");
    expect(formatRoleColor({ base: "orange 500" })).toBe("orange 500");
  });

  test("only offer colours that resolve", () => {
    const bases = roleColorBases(brand.colors);
    expect(bases).toEqual(["blue 500", "orange 500", "ink 900", "white", "black"]);
    for (const base of bases) expect(() => resolveColor(brand.colors, base)).not.toThrow();
  });
});

describe("admin sections", () => {
  test("only preview registered tools, and preview every tool somewhere", () => {
    const names = tools.map((t) => t.name);
    const previewed = new Set<string>(adminSections.flatMap((s) => s.tools));
    for (const name of previewed) expect(names).toContain(name);
    expect([...previewed].sort()).toEqual([...names].sort());
  });

  test("put every Markdown content field on exactly one page", () => {
    const prose = adminSections.flatMap((s) => s.prose as readonly string[]);
    const fields = templates(brand)
      .map(([path]) => path.replace(/^(content\.(?:components|socialPostGuidelines))\.\d+\.(markdown|html)$/, "$1"))
      .filter((path) => path.startsWith("content."));
    expect([...new Set(fields)].sort()).toEqual([...prose].sort());
  });

  test("explain every Markdown content field", () => {
    const prose = adminSections.flatMap((s) => s.prose as readonly string[]);
    expect(Object.keys(proseHelp).sort()).toEqual([...prose].sort());
  });
});
