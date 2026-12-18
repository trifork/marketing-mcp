import type { Brand } from "./brand";
import { tokensCss } from "./tokens-css";
import { paletteEntries, resolvedColors } from "./values";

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

/** Generated blocks: tables and lists built from brand data, shown as locked blocks in editable text. */
export function blockVars(brand: Brand): Record<string, string> {
  return {
    "colors.palette": paletteTable(brand),
    "colors.roles": rolesTable(brand),
    "colors.rules": list(brand.colors.rules),
    "typography.weights": weightsTable(brand),
    "typography.scale": typeScaleTable(brand),
    "typography.rules": list(brand.typography.rules),
    "layout.radii": radiusList(brand),
    "layout.rules": list(brand.layout.rules),
    "photos.categories": photoCategoryList(brand),
    "logos.companies": companyList(brand),
    "logos.png": list(brand.logos.png.map((c) => `${c.name}: ${c.links.join(", ")}`)),
    "slides.layouts": slideLayoutsTable(brand),
    "tokens.css": tokensCss(brand),
  };
}
