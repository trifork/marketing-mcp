import { describe, expect, it } from "bun:test";
import { colors, layout, typography } from "@/brand";
import { renderSpecimen } from "./specimens";

describe("renderSpecimen", () => {
  it("renders a swatch per palette step and role, with light text on dark colours", () => {
    const html = renderSpecimen(colors);
    const steps = Object.values(colors.scales).flatMap((steps) => Object.keys(steps)).length;
    expect(html.match(/class="specimen-swatch/g)).toHaveLength(steps + 1 + colors.roles.length);
    expect(html).toContain(`<div class="specimen-swatch is-dark" style="background: ${colors.scales.ink["950"]}">`);
    expect(html).toContain(
      `<div class="specimen-swatch is-dark is-translucent" style="background: linear-gradient(${colors.roles.find((r) => r.name === "overlay-slide")?.value}`,
    );
    expect(html).toContain(`<div class="specimen-swatch" style="background: ${colors.white}">`);
  });

  it("sets every type role with its design-token class", () => {
    const html = renderSpecimen(typography);
    for (const s of typography.scale) expect(html).toContain(`<div class="tf-${s.role}">`);
  });

  it("draws the slide margin relative to the slide width on every side", () => {
    // Percentage padding resolves against the containing block's width, vertical padding included.
    expect(renderSpecimen(layout)).toContain(`padding: ${(layout.slide.margin / layout.slide.width) * 100}%"`);
  });

  it("draws every radius and social format", () => {
    const html = renderSpecimen(layout);
    for (const name of Object.keys(layout.radius)) expect(html).toContain(`var(--tf-r-${name})`);
    for (const f of layout.social.formats) expect(html).toContain(`aspect-ratio: ${f.width} / ${f.height}`);
  });

  it("renders nothing for output that matches no brand schema", () => {
    expect(renderSpecimen(undefined)).toBe("");
    expect(renderSpecimen({ unrelated: true })).toBe("");
  });
});
