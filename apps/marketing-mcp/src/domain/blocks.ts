import type { Brand } from "./brand";
import { tokensCss } from "./tokens-css";
import { paletteEntries, resolvedColors, socialFormatsTable } from "./values";

const cell = (value: string | undefined) => (value ? `\`${value}\`` : "—");
const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

function paletteTable(brand: Brand): string {
  const colors = resolvedColors(brand);
  const steps = [...new Set(paletteEntries(colors).map(([, step]) => step))].sort((a, b) => Number(b) - Number(a));
  const scales = Object.keys(colors.scales) as (keyof typeof colors.scales)[];
  return `| Step | ${scales.map((name) => name.charAt(0).toUpperCase() + name.slice(1)).join(" | ")} |
| ---- | ${scales.map((name) => "-".repeat(name.length)).join(" | ")} |
${steps.map((s) => `| ${s} | ${scales.map((name) => cell(colors.scales[name][s])).join(" | ")} |`).join("\n")}`;
}

function rolesTable(brand: Brand): string {
  return `| Role | Colour | Value | Use |
| ---- | ------ | ----- | --- |
${resolvedColors(brand)
  .roles.map((r) => `| ${r.name} | ${r.color} | \`${r.value}\` | ${r.use} |`)
  .join("\n")}`;
}

function weightsTable({ typography }: Brand): string {
  return `| Weight | Name | Use |
| ------ | ---- | --- |
${typography.weights.map((w) => `| ${w.weight} | ${w.name} | ${w.use} |`).join("\n")}`;
}

function typeScaleTable({ typography }: Brand): string {
  return `| Role | Size | Weight | Line height | Letter spacing | Use |
| ---- | ---- | ------ | ----------- | -------------- | --- |
${typography.scale.map((s) => `| ${s.role} | ${s.size} px | ${s.weight} | ${s.lineHeight} | ${s.letterSpacing} | ${s.use} |`).join("\n")}`;
}

const radiusList = ({ layout }: Brand) =>
  list(
    Object.entries(layout.radius).map(
      ([name, r]) => `${name === "pill" ? `Pill (${r.value} px)` : `${r.value} px`}: ${r.use}`,
    ),
  );

const photoCategoryList = (brand: Brand) =>
  list(Object.entries(brand.photos).map(([key, c]) => `\`${key}\`: ${c.title}, ${c.photos.length} photos`));

const companyList = (brand: Brand) =>
  Object.entries(brand.logos.companies)
    .map(([id, company]) => `\`${id}\` (${company.name})`)
    .join(", ");

const slideLayoutsTable = (brand: Brand) => `| Layout | Description |
| ------ | ----------- |
${Object.entries(brand.slides.layouts)
  .map(([name, l]) => `| \`${name}\` | ${l.description} |`)
  .join("\n")}`;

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

const blocks = {
  "colors.palette": paletteTable,
  "colors.roles": rolesTable,
  "colors.rules": (brand) => list(brand.colors.rules),
  "typography.weights": weightsTable,
  "typography.scale": typeScaleTable,
  "typography.rules": (brand) => list(brand.typography.rules),
  "layout.radii": radiusList,
  "layout.rules": (brand) => list(brand.layout.rules),
  "photos.categories": photoCategoryList,
  "logos.companies": companyList,
  "logos.png": (brand) => list(brand.logos.png.map((c) => `${c.name}: ${c.links.join(", ")}`)),
  "slides.layouts": slideLayoutsTable,
  "social.formats": socialFormatsTable,
  "social.title-sizes": titleSizesTable,
  "social.text-sizes": textSizesTable,
  "tokens.css": tokensCss,
} satisfies Record<string, (brand: Brand) => string>;

/** Keys of the generated blocks, which editable text shows as locked block cards. */
export const blockKeys: readonly string[] = Object.keys(blocks);

/** Generated blocks: tables and lists built from brand data, shown as locked blocks in editable text. */
export function blockVars(brand: Brand): Record<string, string> {
  return Object.fromEntries(Object.entries(blocks).map(([key, render]) => [key, render(brand)]));
}
