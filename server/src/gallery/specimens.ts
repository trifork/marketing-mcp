import type { z } from "zod";
import { layoutSchema, resolvedColorsSchema, typographySchema } from "@/domain/brand";
import { escapeHtml } from "./escape-html";

type Colors = z.infer<typeof resolvedColorsSchema>;
type Typography = z.infer<typeof typographySchema>;
type Layout = z.infer<typeof layoutSchema>;

function channels(color: string): [number, number, number, number] | undefined {
  const hex = /^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/i.exec(color);
  if (hex) return [...(hex.slice(1).map((c) => parseInt(c, 16)) as [number, number, number]), 1];
  const rgba = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(color);
  return rgba ? (rgba.slice(1).map(Number) as [number, number, number, number]) : undefined;
}

/** Whether a swatch needs light text; translucent colours are judged over the near-white page. */
function isDark(color: string): boolean {
  const c = channels(color);
  if (!c) return false;
  const [r, g, b, alpha] = c;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return alpha * luminance + (1 - alpha) * 255 < 150;
}

/** Translucent colours sit over a light/dark split, so ones meant for dark backgrounds stay visible. */
function swatch(color: string, label: string, detail: string): string {
  const translucent = (channels(color)?.[3] ?? 1) < 1;
  const background = translucent
    ? `linear-gradient(${color}, ${color}), linear-gradient(to right, var(--tf-slide-light) 50%, var(--tf-slide-dark) 50%)`
    : color;
  return `<div class="specimen-swatch${isDark(color) ? " is-dark" : ""}${translucent ? " is-translucent" : ""}" style="background: ${escapeHtml(background)}"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(detail)}</span></div>`;
}

function colorsSpecimen(colors: Colors): string {
  const scales = Object.entries(colors.scales).map(
    ([name, steps]) =>
      `<h3 class="tf-body">${escapeHtml(name)}</h3><div class="specimen-scale">${Object.entries(steps)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([step, value]) => swatch(value, step, value))
        .join("")}</div>`,
  );
  const roles = colors.roles.map((r) => swatch(r.value, r.name, `${r.color} · ${r.value}`));
  return `<h2 class="tf-h3">Palette</h2>${scales.join("")}${swatch(colors.white, "white", colors.white)}
<h2 class="tf-h3">Roles</h2><div class="specimen-roles">${roles.join("")}</div>`;
}

function typographySpecimen(typography: Typography): string {
  const weights = typography.weights.map(
    (w) =>
      `<div class="tf-h3" style="font-weight: ${w.weight}">${escapeHtml(`${typography.family} ${w.name} ${w.weight}`)}</div>`,
  );
  const scale = typography.scale.map(
    (s) =>
      `<div class="specimen-type"><div class="tf-caption">${escapeHtml(`${s.role} · ${s.size} px`)}</div><div class="tf-${escapeHtml(s.role)}">${escapeHtml(s.use)}</div></div>`,
  );
  return `<h2 class="tf-h3">Weights</h2>${weights.join("")}<h2 class="tf-h3">Type scale</h2>${scale.join("")}`;
}

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

function layoutSpecimen(layout: Layout): string {
  const { slide } = layout;
  const spacing = layout.spacing.scale.map(
    (value) =>
      `<div class="specimen-space"><span class="tf-caption">${value} px</span><div style="width: ${value}px"></div></div>`,
  );
  const radii = Object.entries(layout.radius).map(
    ([name, r]) =>
      `<div class="specimen-radius" style="border-radius: var(--tf-r-${name})"><span class="tf-caption">${escapeHtml(name)} · ${r.value} px</span></div>`,
  );
  const columns = Array.from({ length: slide.columns }, () => "<div></div>").join("");
  const slideGrid = `<div class="specimen-slide" style="aspect-ratio: ${slide.width} / ${slide.height}; padding: ${percent(slide.margin, slide.width)}">
<div style="grid-template-columns: repeat(${slide.columns}, 1fr); column-gap: ${percent(slide.gutter, slide.width - 2 * slide.margin)}">${columns}</div></div>
<p class="tf-caption">${slide.width} × ${slide.height} px, ${slide.margin} px margin, ${slide.columns} columns, ${slide.gutter} px gutters</p>`;
  const formats = layout.social.formats.map(
    (f) =>
      `<figure class="specimen-format"><div style="aspect-ratio: ${f.width} / ${f.height}; padding: ${percent(f.padding, f.width)}"><div></div></div><figcaption class="tf-caption">${escapeHtml(`${f.name} · ${f.ratio} · ${f.width} × ${f.height}`)}</figcaption></figure>`,
  );
  return `<h2 class="tf-h3">Spacing</h2>${spacing.join("")}
<h2 class="tf-h3">Corner radius</h2><div class="specimen-radii">${radii.join("")}</div>
<h2 class="tf-h3">Slide grid</h2>${slideGrid}
<h2 class="tf-h3">Social post formats</h2><div class="specimen-formats">${formats.join("")}</div>`;
}

/** Matches structured tool output against the brand schemas, so specimens need no knowledge of tool names. */
const specimen =
  <T>(schema: z.ZodType<T>, render: (data: T) => string) =>
  (structured: unknown) => {
    const parsed = schema.safeParse(structured);
    return parsed.success ? render(parsed.data) : undefined;
  };

const specimens = [
  specimen(resolvedColorsSchema, colorsSpecimen),
  specimen(typographySchema, typographySpecimen),
  specimen(layoutSchema, layoutSpecimen),
];

/** Visual specimen for structured tool output, or "" when it matches no brand schema. */
export function renderSpecimen(structured: unknown): string {
  for (const render of specimens) {
    const html = render(structured);
    if (html) return `<div class="specimen">${html}</div>`;
  }
  return "";
}

export const specimenCss = `
.specimen {
  margin-bottom: var(--tf-s-6);
  padding-bottom: var(--tf-s-5);
  border-bottom: 1px solid var(--tf-rule-light);
}
.specimen-scale {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(var(--tf-s-8), 1fr));
}
.specimen-roles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--tf-s-3);
}
.specimen-swatch {
  display: flex;
  flex-direction: column;
  gap: var(--tf-s-1);
  min-height: 96px;
  padding: var(--tf-s-3);
  color: var(--tf-text);
  font-size: var(--tf-fs-caption);
}
.specimen > .specimen-swatch,
.specimen-roles .specimen-swatch {
  border: 1px solid var(--tf-rule-light);
  border-radius: var(--tf-r-md);
}
.specimen-swatch.is-dark {
  color: var(--tf-text-on-dark);
}
.specimen-swatch.is-translucent > * {
  max-width: 50%;
}
.specimen-swatch strong {
  font-weight: 500;
}
.specimen-type {
  padding: var(--tf-s-3) 0;
  border-bottom: 1px solid var(--tf-rule-light);
}
.specimen-space {
  display: grid;
  grid-template-columns: var(--tf-s-8) 1fr;
  align-items: center;
  margin-bottom: var(--tf-s-2);
}
.specimen-space div {
  height: var(--tf-s-4);
  background: var(--tf-blue-500);
}
.specimen-radii {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tf-s-4);
}
.specimen-radius {
  display: flex;
  align-items: flex-end;
  width: 200px;
  height: var(--tf-s-9);
  padding: var(--tf-s-3);
  background: var(--tf-slide-light);
}
.specimen-slide {
  background: var(--tf-slide-light);
  border-radius: var(--tf-r-lg);
  overflow: hidden;
}
.specimen-slide > div {
  display: grid;
  height: 100%;
}
.specimen-slide > div > div,
.specimen-format > div > div {
  background: var(--tf-card-light);
  outline: 1px solid var(--tf-rule-light);
}
.specimen-formats {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--tf-s-5);
}
.specimen-format {
  margin: 0;
}
.specimen-format > div {
  height: 240px;
  background: var(--tf-slide-dark);
}
.specimen-format > div > div {
  height: 100%;
  background: var(--tf-card-dark);
  outline-color: var(--tf-rule-dark);
}
`;
