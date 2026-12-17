import { readFileSync } from "node:fs";
import { z } from "zod";
import colorsJson from "./colors.json";
import icons from "./icons.json";
import layoutJson from "./layout.json";
import typographyJson from "./typography.json";

const hex = z.string().regex(/^#[0-9A-F]{6}$/);
const scale = z.record(z.string(), hex);

export const colorsSchema = z.object({
  scales: z.object({ blue: scale, orange: scale, ink: scale }),
  white: hex,
  roles: z.array(z.object({ name: z.string(), color: z.string(), value: z.string(), use: z.string() })),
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
  }),
  social: z.object({
    formats: z.array(
      z.object({
        name: z.string(),
        ratio: z.string(),
        width: z.number(),
        height: z.number(),
        padding: z.number(),
        use: z.string(),
      }),
    ),
  }),
  rules: z.array(z.string()),
});

export const colors = colorsSchema.parse(colorsJson);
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

export const role = (name: string) => {
  const found = colors.roles.find((r) => r.name === name);
  if (!found) throw new Error(`Unknown colour role: ${name}`);
  return found.value;
};

const samplePhotos = {
  office: "https://brand.trifork.com/wp-content/uploads/2022/04/MAP5479_Trifork_Aarhus_001-1707x1280.jpg",
  building: "https://brand.trifork.com/wp-content/uploads/2022/05/20220304_131817518_iOS-1920x1080.jpg",
  people:
    "https://brand.trifork.com/wp-content/uploads/2022/10/180629-Trifork-L4-Copenhagen-26688-HR-AdobeRGB-1918x1280.jpg",
};

export const socialFormatsTable = `| Format | Ratio | Size | Padding | Use |
| ------ | ----- | ---- | ------- | --- |
${layout.social.formats.map((f) => `| ${f.name} | ${f.ratio} | ${f.width} × ${f.height} px | ${f.padding} px | ${f.use} |`).join("\n")}`;

const templateVars: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(colors.scales).flatMap(([name, steps]) =>
      Object.entries(steps).map(([step, value]) => [`color.${name}.${step}`, value]),
    ),
  ),
  "color.white": colors.white,
  ...Object.fromEntries(colors.roles.map((r) => [`role.${r.name}`, r.value])),
  "font.stack": typography.stack,
  "font.url": typography.googleFontsUrl,
  "slide.margin": `${layout.slide.margin}px`,
  ...Object.fromEntries(Object.entries(layout.radius).map(([name, r]) => [`radius.${name}`, `${r.value}px`])),
  "logo.positive": triforkLogo.positive,
  "logo.negative": triforkLogo.negative,
  ...Object.fromEntries(Object.entries(samplePhotos).map(([name, url]) => [`photo.${name}`, url])),
  "social.formats": socialFormatsTable,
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
