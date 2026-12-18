import { blockVars } from "./blocks";
import type { Brand, PhotoCategory } from "./brand";
import { paletteEntries, resolvedColors, slideChrome, socialFormatsTable } from "./values";

const px = (value: number) => `${value}px`;

const samplePhotos: Record<string, PhotoCategory> = {
  office: "work-environment",
  building: "buildings",
  people: "management",
};

function titleSizesTable({ layout: { social } }: Brand): string {
  return `| Length | ${social.formats.map((f) => f.name).join(" | ")} |
| ------ | ${social.formats.map(() => "---").join(" | ")} |
${[...social.titleLengths, undefined]
  .map((max, i) => {
    const length = max === undefined ? `> ${social.titleLengths.at(-1)}` : `≤ ${max}`;
    return `| ${length} | ${social.formats.map((f) => f.titleSizes[i]).join(" | ")} |`;
  })
  .join("\n")}`;
}

function textSizesTable({ layout: { social } }: Brand): string {
  return `| Format | Body | Metadata (Medium) |
| ------ | ---- | ----------------- |
${social.formats.map((f) => `| ${f.name} | ${f.bodySize} px | ${f.metaSize} px |`).join("\n")}`;
}

/** Every `{{key}}` a template can use, derived from the brand. */
export function templateVars(brand: Brand): Record<string, string> {
  const { typography, layout } = brand;
  const { slide } = layout;
  return {
    ...Object.fromEntries(paletteEntries(brand.colors).map(([name, step, value]) => [`color.${name}.${step}`, value])),
    "color.white": brand.colors.white,
    ...Object.fromEntries(
      resolvedColors(brand).roles.flatMap((r) => [
        [`role.${r.name}`, r.value],
        [`role.${r.name}.color`, r.color],
      ]),
    ),
    "font.family": typography.family,
    "font.stack": typography.stack,
    "font.url": typography.googleFontsUrl,
    ...Object.fromEntries(
      typography.scale.flatMap((s) => [
        [`type.${s.role}.font`, `${s.weight} ${px(s.size)}/${s.lineHeight} ${typography.stack}`],
        [`type.${s.role}.tracking`, s.letterSpacing],
        [`type.${s.role}.size`, String(s.size)],
      ]),
    ),
    "slide.width": px(slide.width),
    "slide.width.value": String(slide.width),
    "slide.height": px(slide.height),
    "slide.canvas": `${slide.width} × ${slide.height}`,
    "slide.margin": px(slide.margin),
    "slide.margin.value": String(slide.margin),
    "slide.columns": String(slide.columns),
    "slide.gutter.value": String(slide.gutter),
    "slide.titleGap.value": String(slide.titleGap),
    "slide.logoHeight": px(slide.logoHeight),
    "slide.chrome.label": slideChrome(brand).label,
    "slide.chrome.pageNumber": slideChrome(brand).pageNumber,
    "slide.chrome.logo": slideChrome(brand).logo,
    "slide.closing": slide.closing,
    "spacing.unit": String(layout.spacing.unit),
    "spacing.scale": layout.spacing.scale.join(", "),
    ...Object.fromEntries(
      Object.entries(layout.radius).flatMap(([name, r]) => [
        [`radius.${name}`, px(r.value)],
        [`radius.${name}.value`, String(r.value)],
      ]),
    ),
    "logo.positive": brand.logos.trifork.positive,
    "logo.negative": brand.logos.trifork.negative,
    ...Object.fromEntries(
      Object.entries(samplePhotos).map(([name, category]) => [
        `photo.${name}`,
        brand.photos[category].photos[0]?.web ?? "",
      ]),
    ),
    "social.formats": socialFormatsTable(brand),
    "social.title-sizes": titleSizesTable(brand),
    "social.text-sizes": textSizesTable(brand),
    ...blockVars(brand),
  };
}

/** Replaces every `{{key}}` with a brand value; throws on unknown keys so templates can't ship unresolved. */
export function renderTemplate(template: string, brand: Brand): string {
  const vars = templateVars(brand);
  return template.replaceAll(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key: string) => {
    const value = vars[key];
    if (value === undefined) throw new Error(`Unknown template placeholder: {{${key}}}`);
    return value;
  });
}
