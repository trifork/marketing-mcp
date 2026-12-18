import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import { renderTool, tools } from "./registry";

const brand = createTestBrand();

/** No arguments, plus every enum value of each argument. */
function argumentSets(name: string): Record<string, string>[] {
  const tool = tools.find((t) => t.name === name);
  const shape = tool?.inputSchema?.(brand).shape ?? {};
  return [
    {},
    ...Object.entries(shape).flatMap(([key, schema]) =>
      (schema.unwrap().options as string[]).map((value) => ({ [key]: value })),
    ),
  ];
}

describe("tools", () => {
  it("have unique snake_case names", () => {
    const names = tools.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/);
  });
});

describe("renderTool", () => {
  it.each(tools.map((t) => t.name))("renders %s for every argument set with every placeholder resolved", (name) => {
    for (const args of argumentSets(name)) {
      const { text } = renderTool(name, brand, args);
      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toMatch(/\{\{.*?\}\}/);
    }
  });

  it("derives argument enums from the brand", () => {
    expect(argumentSets("get_trifork_logos")).toEqual([{}, { company: "test-co" }]);
    expect(renderTool("get_trifork_logos", brand, { company: "test-co" }).text).toContain("<svg>test co</svg>");
  });

  it("renders brand values into the output", () => {
    const { text } = renderTool("get_trifork_slide_template", brand, { layout: "cover" });
    expect(text).toContain('<div class="slide">cover <svg>test positive</svg></div>');
    expect(text).toContain(".slide { width: 1000px; }");
    expect(text).toContain("https://example.com/fonts.css");
  });

  it("returns structured content for data tools", () => {
    expect(renderTool("get_trifork_layout", brand).structuredContent).toEqual(brand.layout);
    expect(renderTool("get_trifork_colors", brand).structuredContent).toMatchObject({
      roles: expect.arrayContaining([expect.objectContaining({ name: "text", value: "rgba(17, 17, 17, 0.5)" })]),
    });
  });

  it("throws on an unknown placeholder in brand content", () => {
    const broken = {
      ...brand,
      content: { ...brand.content, components: [{ kind: "markdown" as const, markdown: "{{no.such.key}}" }] },
    };
    expect(() => renderTool("get_trifork_components", broken)).toThrow("Unknown template placeholder: {{no.such.key}}");
  });

  it("rejects arguments outside the brand-derived enum", () => {
    expect(() => renderTool("get_trifork_imagery", brand, { category: "stock" })).toThrow();
  });

  it("throws on an unknown tool", () => {
    expect(() => renderTool("no_such_tool", brand)).toThrow("Unknown tool: no_such_tool");
  });
});
