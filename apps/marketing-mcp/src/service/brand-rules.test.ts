import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import type { Brand } from "@/domain/brand";
import { validateBrand } from "@/service/brand-rules";

const edit = (change: (brand: Brand) => void) => {
  const brand = createTestBrand();
  change(brand);
  return validateBrand(brand);
};

const errors = (result: ReturnType<typeof validateBrand>) => (result.ok ? [] : result.errors);

describe("validateBrand", () => {
  it("accepts the test brand with no warnings and renders every tool", () => {
    const result = validateBrand(createTestBrand());
    expect(result.ok).toBe(true);
    expect(result.warnings).toEqual([]);
    if (result.ok) expect(result.rendered.map((t) => t.name)).toEqual(Object.keys(createTestBrand().tools));
  });

  it("rejects a wrong shape with the field path", () => {
    const result = edit((brand) => {
      (brand.colors as { white: string }).white = "white";
    });
    expect(result.ok).toBe(false);
    expect(errors(result).map((e) => e.path)).toEqual(["colors.white"]);
  });

  it("rejects a role that refers to a missing palette step", () => {
    const result = edit((brand) => {
      brand.colors.roles[1]!.color = "orange 999";
    });
    expect(errors(result)).toEqual([{ path: "colors.roles.1.color", message: '"orange 999" is not a palette colour' }]);
  });

  it("rejects a social format without one title size per title length plus one", () => {
    const result = edit((brand) => {
      brand.layout.social.formats[0]!.titleSizes = [20];
    });
    expect(errors(result).map((e) => e.path)).toEqual(["layout.social"]);
  });

  it("rejects an unknown placeholder, with the path of the text that has it", () => {
    const result = edit((brand) => {
      brand.content.components[0] = { kind: "markdown", markdown: "Use {{role.nope}}." };
      brand.slides.layouts.cover.html = "<div>{{slide.depth}}</div>";
    });
    expect(errors(result)).toEqual([
      { path: "content.components.0.markdown", message: "Unknown placeholder {{role.nope}}" },
      { path: "slides.layouts.cover.html", message: "Unknown placeholder {{slide.depth}}" },
    ]);
  });

  it.each(["", "   "])("rejects an empty tool description: %p", (description) => {
    const result = edit((brand) => {
      brand.tools.get_trifork_colors!.description = description;
    });
    expect(errors(result).map((e) => e.path)).toEqual(["tools.get_trifork_colors.description"]);
  });

  it("rejects a brand without text for a tool", () => {
    const result = edit((brand) => {
      delete brand.tools.get_trifork_icons;
    });
    expect(errors(result)).toEqual([
      { path: "tools.get_trifork_icons", message: "Tool needs a title and description" },
    ]);
  });

  it("warns, without blocking, about literal brand values in text", () => {
    const result = edit((brand) => {
      brand.content.toneOfVoice = "# Tone\n\nOur blue is #0000aa, our font 'Testsans', sans-serif.";
      brand.slides.baseCss = ".slide { color: rgba(0, 0, 0, 0.5); }";
    });
    expect(result.ok).toBe(true);
    expect(result.warnings.map((w) => `${w.path}: ${w.message}`)).toEqual([
      'content.toneOfVoice: Literal brand value "#0000AA"; insert it as a value instead',
      "content.toneOfVoice: Literal brand value \"'Testsans', sans-serif\"; insert it as a value instead",
      'slides.baseCss: Literal brand value "rgba("; insert it as a value instead',
    ]);
  });
});
