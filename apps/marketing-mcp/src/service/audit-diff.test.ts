import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import { diff } from "@/service/audit-diff";

describe("diff", () => {
  it("returns nothing for equal values", () => {
    expect(diff(createTestBrand(), createTestBrand())).toEqual([]);
  });

  it("names nested and array paths with old → new", () => {
    const old = createTestBrand();
    const next = createTestBrand();
    next.typography.family = "Othersans";
    next.colors.roles[0]!.color = "test 100";

    expect(diff(old, next)).toEqual([
      { path: `colors.roles.0.color`, from: old.colors.roles[0]!.color, to: "test 100" },
      { path: "typography.family", from: old.typography.family, to: "Othersans" },
    ]);
  });

  it("reports added and removed array items and keys", () => {
    expect(diff({ list: [1, 2], a: 1 }, { list: [1], b: 2 })).toEqual([
      { path: "list.1", from: 2, to: undefined },
      { path: "a", from: 1, to: undefined },
      { path: "b", from: undefined, to: 2 },
    ]);
  });

  it("summarises long strings and replaced objects instead of logging them", () => {
    const svg = `<svg>${"x".repeat(500)}</svg>`;
    const [change] = diff({ logo: "<svg/>" }, { logo: svg });
    expect(change).toEqual({ path: "logo", from: "<svg/>", to: { length: svg.length, hash: expect.any(String) } });
    expect(JSON.stringify(change)).not.toContain("xxxx");

    const { from, to } = diff({ v: { big: svg } }, { v: "short" })[0]!;
    expect(from).toEqual({ length: JSON.stringify({ big: svg }).length, hash: expect.any(String) });
    expect(to).toBe("short");
  });

  it("gives different summaries for different long strings", () => {
    const change = diff({ css: "a".repeat(200) }, { css: "b".repeat(200) })[0]!;
    expect(change.from).not.toEqual(change.to);
  });
});
