import { readFileSync } from "node:fs";
import { z } from "zod";
import colorsJson from "./colors.json";
import icons from "./icons.json";
import layoutJson from "./layout.json";
import photos from "./photos.json";
import typographyJson from "./typography.json";

const hex = z.string().regex(/^#[0-9A-F]{6}$/);
const scale = z.record(z.string(), hex);
const roleSchema = z.object({ name: z.string(), color: z.string(), use: z.string() });

export const colorsSchema = z.object({
  scales: z.object({ blue: scale, orange: scale, ink: scale }),
  white: hex,
  roles: z.array(roleSchema.extend({ value: z.string() })),
  rules: z.array(z.string()),
});

export const typographySchema = z.object({
  family: z.string(),
  stack: z.string(),
  googleFontsUrl: z.url(),
  weights: z.array(z.object({ weight: z.number(), name: z.string(), use: z.string() })),
  scale: z.array(
    z.object({
      role: z.string(),
      size: z.number(),
      weight: z.number(),
      lineHeight: z.number(),
      letterSpacing: z.string(),
      color: z.string().optional(),
      transform: z.literal("uppercase").optional(),
      use: z.string(),
    }),
  ),
  rules: z.array(z.string()),
});

const radius = z.object({ value: z.number(), use: z.string() });

export const layoutSchema = z.object({
  spacing: z.object({ unit: z.number(), scale: z.array(z.number()) }),
  radius: z.object({ sm: radius, md: radius, lg: radius, xl: radius, pill: radius }),
  slide: z.object({
    width: z.number(),
    height: z.number(),
    margin: z.number(),
    columns: z.number(),
    gutter: z.number(),
    titleGap: z.number(),
    label: z.string(),
    pageNumber: z.string(),
    logo: z.string(),
    logoHeight: z.number(),
    closing: z.string(),
  }),
  social: z
    .object({
      titleLengths: z.array(z.number()),
      formats: z.array(
        z.object({
          name: z.string(),
          ratio: z.string(),
          width: z.number(),
          height: z.number(),
          padding: z.number(),
          titleSizes: z.array(z.number()),
          bodySize: z.number(),
          metaSize: z.number(),
          use: z.string(),
        }),
      ),
    })
    .refine(
      (social) => social.formats.every((f) => f.titleSizes.length === social.titleLengths.length + 1),
      "Each social format needs one title size per title length, plus one for longer titles.",
    ),
  rules: z.array(z.string()),
});

const rawColors = colorsSchema.extend({ roles: z.array(roleSchema) }).parse(colorsJson);

/** Every palette colour as [scale, step, hex]. */
export const paletteEntries = Object.entries(rawColors.scales).flatMap(([name, steps]) =>
  Object.entries(steps).map(([step, value]) => [name, step, value] as const),
);

/** Resolves a role colour such as "orange 500", "white" or "ink 950 90%" to CSS. */
function resolveColor(color: string): string {
  const [, base = "", alpha] = /^(.+?)(?: (\d+)%)?$/.exec(color) ?? [];
  const [name, step] = base.split(" ");
  const value =
    name === "white"
      ? rawColors.white
      : name === "black"
        ? "#000000"
        : paletteEntries.find(([n, s]) => n === name && s === step)?.[2];
  if (!value) throw new Error(`Unknown colour: ${color}`);
  if (alpha === undefined) return value;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha) / 100})`;
}

export const colors = colorsSchema.parse({
  ...rawColors,
  roles: rawColors.roles.map((r) => ({ ...r, value: resolveColor(r.color) })),
});
export const typography = typographySchema.parse(typographyJson);
export const layout = layoutSchema.parse(layoutJson);

function readText(file: string): string {
  return readFileSync(new URL(file, import.meta.url), "utf8").trim();
}

export function readLogo(file: string): string {
  return readText(`./logos/${file}`)
    .replaceAll(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/g, "")
    .trim();
}

export const triforkLogo = {
  positive: readLogo("trifork-positive.svg"),
  negative: readLogo("trifork-negative.svg"),
};

/** MCP tool icons for an official Trifork icon: ink on light themes, white on dark themes. */
export function toolIcons(name: string) {
  const find = (variant: keyof typeof icons) => {
    const found = icons[variant].find((icon) => icon.name === name);
    if (!found) throw new Error(`Unknown Trifork icon: ${name}`);
    return found.url;
  };
  return [
    { src: find("dark"), mimeType: "image/svg+xml", theme: "light" as const },
    { src: find("light"), mimeType: "image/svg+xml", theme: "dark" as const },
  ];
}

function findRole(name: string) {
  const found = colors.roles.find((r) => r.name === name);
  if (!found) throw new Error(`Unknown colour role: ${name}`);
  return found;
}

export const role = (name: string) => findRole(name).value;

/** A role as prose, e.g. "blue 100 `#D5E5ED`". */
export const roleColor = (name: string) => {
  const r = findRole(name);
  return `${r.color} \`${r.value}\``;
};

export const typeRole = (name: string) => {
  const found = typography.scale.find((s) => s.role === name);
  if (!found) throw new Error(`Unknown type role: ${name}`);
  return found;
};

const firstPhoto = (category: keyof typeof photos) => photos[category].photos[0]?.web ?? "";

const samplePhotos = {
  office: firstPhoto("work-environment"),
  building: firstPhoto("buildings"),
  people: firstPhoto("management"),
};

const { slide, social } = layout;

export const slideChrome = {
  label: `${slide.label}, at the ${slide.margin} px margin.`,
  pageNumber: `${slide.pageNumber}, at the ${slide.margin} px margin.`,
  logo: `${slide.logo}, at the ${slide.margin} px margin, about ${slide.logoHeight} px high.`,
};

export const socialFormatsTable = `| Format | Ratio | Size | Padding | Use |
| ------ | ----- | ---- | ------- | --- |
${social.formats.map((f) => `| ${f.name} | ${f.ratio} | ${f.width} × ${f.height} px | ${f.padding} px | ${f.use} |`).join("\n")}`;

const titleSizesTable = `| Length | ${social.formats.map((f) => f.name).join(" | ")} |
| ------ | ${social.formats.map(() => "---").join(" | ")} |
${[...social.titleLengths, undefined]
  .map((max, i) => {
    const length = max === undefined ? `> ${social.titleLengths.at(-1)}` : `≤ ${max}`;
    return `| ${length} | ${social.formats.map((f) => f.titleSizes[i]).join(" | ")} |`;
  })
  .join("\n")}`;

const textSizesTable = `| Format | Body | Metadata (Medium) |
| ------ | ---- | ----------------- |
${social.formats.map((f) => `| ${f.name} | ${f.bodySize} px | ${f.metaSize} px |`).join("\n")}`;

const px = (value: number) => `${value}px`;

const templateVars: Record<string, string> = {
  ...Object.fromEntries(paletteEntries.map(([name, step, value]) => [`color.${name}.${step}`, value])),
  "color.white": colors.white,
  ...Object.fromEntries(colors.roles.map((r) => [`role.${r.name}`, r.value])),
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
  "slide.margin": px(slide.margin),
  "slide.logoHeight": px(slide.logoHeight),
  ...Object.fromEntries(Object.entries(layout.radius).map(([name, r]) => [`radius.${name}`, px(r.value)])),
  "logo.positive": triforkLogo.positive,
  "logo.negative": triforkLogo.negative,
  ...Object.fromEntries(Object.entries(samplePhotos).map(([name, url]) => [`photo.${name}`, url])),
  "social.formats": socialFormatsTable,
  "social.title-sizes": titleSizesTable,
  "social.text-sizes": textSizesTable,
};

/** Replaces every `{{key}}` with a brand value; throws on unknown keys so templates can't ship unresolved. */
export function renderTemplate(template: string): string {
  return template.replaceAll(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key: string) => {
    const value = templateVars[key];
    if (value === undefined) throw new Error(`Unknown template placeholder: {{${key}}}`);
    return value;
  });
}

export function loadTemplate(url: URL): string {
  return renderTemplate(readFileSync(url, "utf8"));
}
