import type { Brand } from "@/domain/brand";
import { paletteEntries, resolvedColors } from "@/domain/values";

/** A problem at a field path such as `colors.roles.2.color`. */
export type Issue = { path: string; message: string };

/** Every text field that may contain `{{key}}` placeholders, by path. */
export function templates(brand: Brand): [string, string][] {
  const sections = (name: "components" | "socialPostGuidelines") =>
    brand.content[name].map((s, i): [string, string] =>
      s.kind === "markdown" ? [`content.${name}.${i}.markdown`, s.markdown] : [`content.${name}.${i}.html`, s.html],
    );
  return [
    ...Object.entries(brand.content)
      .filter((entry): entry is [string, string] => typeof entry[1] === "string")
      .map(([name, text]): [string, string] => [`content.${name}`, text]),
    ...Object.entries(brand.content.iconVariants).map(([name, text]): [string, string] => [
      `content.iconVariants.${name}`,
      text,
    ]),
    ...sections("components"),
    ...sections("socialPostGuidelines"),
    ["slides.baseCss", brand.slides.baseCss],
    ...Object.entries(brand.slides.layouts).map(([name, l]): [string, string] => [
      `slides.layouts.${name}.html`,
      l.html,
    ]),
    ...Object.entries(brand.tools).map(([name, t]): [string, string] => [`tools.${name}.description`, t.description]),
  ];
}

function brandLiterals(brand: Brand): string[] {
  const colors = resolvedColors(brand);
  return [
    ...new Set([
      ...paletteEntries(colors).map(([, , value]) => value),
      colors.white,
      ...colors.roles.map((r) => r.value),
      "rgba(",
      "opacity:",
      "999px",
      brand.typography.stack,
      brand.typography.googleFontsUrl,
    ]),
  ];
}

const found = (literals: string[], text: string) =>
  literals.filter((literal) => text.toLowerCase().includes(literal.toLowerCase()));

/** The literal brand values in one text, such as a hex colour that should be a value chip. */
export const literalsIn = (brand: Brand, text: string) => found(brandLiterals(brand), text);

/** Literal brand values in text should be value chips (placeholders), so they follow later edits. */
export function literalWarnings(brand: Brand): Issue[] {
  const literals = brandLiterals(brand);
  return templates(brand).flatMap(([path, text]) =>
    found(literals, text).map((literal) => ({
      path,
      message: `Literal brand value "${literal}"; insert it as a value instead`,
    })),
  );
}
