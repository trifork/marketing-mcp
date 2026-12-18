import type { Brand } from "./brand";

type Colors = Brand["colors"];

/** Every palette colour as [scale, step, hex]. */
export const paletteEntries = (colors: Colors) =>
  Object.entries(colors.scales).flatMap(([name, steps]) =>
    Object.entries(steps).map(([step, value]) => [name, step, value] as const),
  );

/** Resolves a role colour such as "orange 500", "white" or "ink 950 90%" to CSS. */
export function resolveColor(colors: Colors, color: string): string {
  const [, base = "", alpha] = /^(.+?)(?: (\d+)%)?$/.exec(color) ?? [];
  const [name, step] = base.split(" ");
  const value =
    name === "white"
      ? colors.white
      : name === "black"
        ? "#000000"
        : paletteEntries(colors).find(([n, s]) => n === name && s === step)?.[2];
  if (!value) throw new Error(`Unknown colour: ${color}`);
  if (alpha === undefined) return value;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha) / 100})`;
}

/** The colours with every role's CSS value. */
export const resolvedColors = (brand: Brand) => ({
  ...brand.colors,
  roles: brand.colors.roles.map((r) => ({ ...r, value: resolveColor(brand.colors, r.color) })),
});

function findRole(brand: Brand, name: string) {
  const found = brand.colors.roles.find((r) => r.name === name);
  if (!found) throw new Error(`Unknown colour role: ${name}`);
  return { ...found, value: resolveColor(brand.colors, found.color) };
}

export const role = (brand: Brand, name: string) => findRole(brand, name).value;

/** A role as prose, e.g. "blue 100 `#D5E5ED`". */
export const roleColor = (brand: Brand, name: string) => {
  const r = findRole(brand, name);
  return `${r.color} \`${r.value}\``;
};

export const typeRole = (brand: Brand, name: string) => {
  const found = brand.typography.scale.find((s) => s.role === name);
  if (!found) throw new Error(`Unknown type role: ${name}`);
  return found;
};

export const slideChrome = ({ layout: { slide } }: Brand) => ({
  label: `${slide.label}, at the ${slide.margin} px margin.`,
  pageNumber: `${slide.pageNumber}, at the ${slide.margin} px margin.`,
  logo: `${slide.logo}, at the ${slide.margin} px margin, about ${slide.logoHeight} px high.`,
});

export const socialFormatsTable = ({ layout: { social } }: Brand) => `| Format | Ratio | Size | Padding | Use |
| ------ | ----- | ---- | ------- | --- |
${social.formats.map((f) => `| ${f.name} | ${f.ratio} | ${f.width} × ${f.height} px | ${f.padding} px | ${f.use} |`).join("\n")}`;

/** MCP tool icons for an official Trifork icon: ink on light themes, white on dark themes. */
export function toolIcons(brand: Brand, name: string) {
  const find = (variant: keyof Brand["icons"]) => {
    const found = brand.icons[variant].find((icon) => icon.name === name);
    if (!found) throw new Error(`Unknown Trifork icon: ${name}`);
    return found.url;
  };
  return [
    { src: find("dark"), mimeType: "image/svg+xml", theme: "light" as const },
    { src: find("light"), mimeType: "image/svg+xml", theme: "dark" as const },
  ];
}
