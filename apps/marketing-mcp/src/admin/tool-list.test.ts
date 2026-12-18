import { describe, expect, test } from "bun:test";
import { toolListMarkdown } from "@/admin/tool-list";
import { createTestBrand } from "@/create-test-brand";

describe("toolListMarkdown", () => {
  test("lists every tool's title and rendered description", () => {
    const brand = createTestBrand();
    brand.tools.get_trifork_colors = { title: "Colours", description: "Canvas {{slide.canvas}}." };
    const markdown = toolListMarkdown(brand);
    expect(markdown).toContain("## Colours\n\n`get_trifork_colors`\n\nCanvas 1000 × 500.");
    expect(markdown).toContain("`get_trifork_tone_of_voice`");
  });

  test("shows a description that can't render instead of failing", () => {
    const brand = createTestBrand();
    brand.tools.get_trifork_colors = { title: "Colours", description: "{{nope}}" };
    expect(toolListMarkdown(brand)).toContain("**Can't render:** Unknown template placeholder: {{nope}}");
  });
});
