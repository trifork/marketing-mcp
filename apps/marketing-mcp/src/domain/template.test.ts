import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import { renderTemplate, templateVars } from "./template";

const brand = createTestBrand();

describe("renderTemplate", () => {
  it("fills placeholders with values derived from the brand", () => {
    expect(renderTemplate("{{color.blue.500}} {{ role.text }} {{slide.canvas}} {{radius.pill}}", brand)).toBe(
      "#0000AA rgba(17, 17, 17, 0.5) 1000 × 500 5px",
    );
  });

  it("follows brand changes", () => {
    const changed = { ...brand, layout: { ...brand.layout, slide: { ...brand.layout.slide, margin: 42 } } };
    expect(renderTemplate("{{slide.margin}}", changed)).toBe("42px");
  });

  it("throws on an unknown placeholder", () => {
    expect(() => renderTemplate("a {{color.green.500}} b", brand)).toThrow(
      "Unknown template placeholder: {{color.green.500}}",
    );
  });

  it("leaves text without placeholders unchanged", () => {
    expect(renderTemplate("No {placeholders} here.", brand)).toBe("No {placeholders} here.");
  });
});

describe("templateVars", () => {
  it("derives type, photo and social keys from the brand", () => {
    const vars = templateVars(brand);
    expect(vars["type.h1.font"]).toBe("400 50px/1.1 'Testsans', sans-serif");
    expect(vars["photo.office"]).toBe("https://example.com/work-environment-web.jpg");
    expect(vars["social.title-sizes"]).toContain("| ≤ 10 | 20 |\n| > 10 | 10 |");
  });
});
