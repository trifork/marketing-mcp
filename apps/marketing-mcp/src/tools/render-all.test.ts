import { describe, expect, it } from "bun:test";
import { z } from "zod";
import { createTestBrand } from "@/create-test-brand";
import { renderTool, tools } from "@/tools/registry";
import { argsKey, argumentSets, renderAllTools } from "@/tools/render-all";

describe("argumentSets", () => {
  it("lists no arguments, then every combination of enum values", () => {
    const schema = z.object({ a: z.enum(["x", "y"]).optional(), b: z.enum(["z"]).optional() });
    expect(argumentSets("t", schema)).toEqual([
      {},
      { b: "z" },
      { a: "x" },
      { a: "x", b: "z" },
      { a: "y" },
      { a: "y", b: "z" },
    ]);
    expect(argumentSets("t", undefined)).toEqual([{}]);
  });

  it("rejects arguments that are not optional enums", () => {
    expect(() => argumentSets("t", z.object({ q: z.string().optional() }))).toThrow('Tool t: argument "q"');
    expect(() => argumentSets("t", z.object({ q: z.enum(["a"]) }))).toThrow('Tool t: argument "q"');
  });
});

describe("argsKey", () => {
  it("ignores argument order and undefined arguments", () => {
    expect(argsKey({ b: "2", a: "1", c: undefined })).toBe(argsKey({ a: "1", b: "2" }));
  });
});

describe("renderAllTools", () => {
  it("renders every tool, with the same output as renderTool for every argument set", () => {
    const brand = createTestBrand();
    const rendered = renderAllTools(brand);
    expect(rendered.map((t) => t.name)).toEqual(tools.map((t) => t.name));
    for (const tool of rendered) {
      for (const args of argumentSets(tool.name, tool.inputSchema)) {
        expect(tool.outputs.get(argsKey(args))).toEqual(renderTool(tool.name, brand, args));
      }
    }
  });

  it("resolves the description template", () => {
    const brand = createTestBrand();
    brand.tools.get_trifork_colors!.description = "Colours for {{slide.canvas}} slides.";
    expect(renderAllTools(brand).find((t) => t.name === "get_trifork_colors")?.description).toBe(
      "Colours for 1000 × 500 slides.",
    );
  });
});
