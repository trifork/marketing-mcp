import { describe, expect, it } from "bun:test";
import { v2ToV3 } from "@/upgrades/v2-to-v3";

type Content = Record<string, string | Record<string, string>>;

describe("v2ToV3", () => {
  const v2 = { schemaVersion: 2, colors: { white: "#FFFFFF" }, content: { toneOfVoice: "# Tone", icons: "# Icons" } };
  const content = () => (v2ToV3(v2) as unknown as { content: Content }).content;

  it("adds the remaining tool guidance as content templates and keeps the rest", () => {
    const upgraded = v2ToV3(v2);
    expect(upgraded.schemaVersion).toBe(2);
    expect(upgraded.colors).toEqual({ white: "#FFFFFF" });
    expect(Object.keys(content())).toEqual([
      "toneOfVoice",
      "icons",
      "colors",
      "typography",
      "layout",
      "designTokens",
      "iconVariants",
      "imageryCategories",
      "logoList",
      "companyLogo",
      "slideTemplates",
      "slideRules",
    ]);
    expect(content().toneOfVoice).toBe("# Tone");
    expect(content().colors).toStartWith("# Trifork colours\n");
    expect(content().slideTemplates).toStartWith("# Trifork slide templates\n");
  });

  it("uses placeholders and generated blocks instead of brand values", () => {
    const c = content();
    expect(c.colors).toContain("white `{{color.white}}`");
    expect(c.colors).toContain("{{colors.palette}}");
    expect(c.typography).toContain('href="{{font.url}}"');
    expect(c.typography).toContain("## Type scale ({{slide.canvas}} slide canvas)");
    expect(c.layout).toContain("At least {{slide.titleGap.value}} px between the title");
    expect(c.designTokens).toContain("{{tokens.css}}");
    expect(c.iconVariants).toEqual({
      dark: "Dark icons ({{role.text.color}} `{{role.text}}`), for light backgrounds.",
      light: "Light icons (white), for dark backgrounds.",
    });
    expect(c.logoList).toContain("{{logo.positive}}");
    expect(c.slideRules).toContain("Titles about {{type.h1.size}} px {{font.family}} Regular");
  });

  it("does not mutate its input", () => {
    const input = structuredClone(v2);
    v2ToV3(input);
    expect(input).toEqual(v2);
  });
});
