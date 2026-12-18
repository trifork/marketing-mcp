import type { Brand, PhotoCategory } from "./brand";
import { paletteEntries, resolvedColors, socialFormatsTable } from "./values";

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
    ...Object.fromEntries(resolvedColors(brand).roles.map((r) => [`role.${r.name}`, r.value])),
    "font.stack": typography.stack,
    "font.url": typography.googleFontsUrl,
    ...Object.fromEntries(
      typography.scale.flatMap((s) => [
        [`type.${s.role}.font`, `${s.weight} ${px(s.size)}/${s.lineHeight} ${typography.stack}`],
        [`type.${s.role}.tracking`, s.letterSpacing],
      ]),
    ),
    "slide.width": px(slide.width),
    "slide.height": px(slide.height),
    "slide.canvas": `${slide.width} × ${slide.height}`,
    "slide.margin": px(slide.margin),
    "slide.logoHeight": px(slide.logoHeight),
    ...Object.fromEntries(Object.entries(layout.radius).map(([name, r]) => [`radius.${name}`, px(r.value)])),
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
