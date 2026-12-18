import { brandSchema, type Brand } from "@/domain/brand";
import { templateVars } from "@/domain/template";
import { paletteEntries, resolveColor, resolvedColors } from "@/domain/values";
import { tools } from "@/tools/registry";
import { renderAllTools, type RenderedTool } from "@/tools/render-all";

/** A problem at a field path such as `colors.roles.2.color`. */
export type Issue = { path: string; message: string };

export type Validation =
  | { ok: true; brand: Brand; rendered: RenderedTool[]; warnings: Issue[] }
  | { ok: false; errors: Issue[]; warnings: Issue[] };

const placeholder = /\{\{\s*([\w.-]+)\s*\}\}/g;

/** Every text field that may contain `{{key}}` placeholders, by path. */
function templates(brand: Brand): [string, string][] {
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

function roleErrors(brand: Brand): Issue[] {
  return brand.colors.roles.flatMap((role, i) => {
    try {
      resolveColor(brand.colors, role.color);
      return [];
    } catch {
      return [{ path: `colors.roles.${i}.color`, message: `"${role.color}" is not a palette colour` }];
    }
  });
}

function toolTextErrors(brand: Brand): Issue[] {
  return tools.flatMap(({ name }) => {
    const text = brand.tools[name];
    if (!text) return [{ path: `tools.${name}`, message: "Tool needs a title and description" }];
    const blank = (["title", "description"] as const).filter((field) => !text[field].trim());
    return blank.map((field) => ({ path: `tools.${name}.${field}`, message: `Tool ${field} can't be empty` }));
  });
}

function placeholderErrors(brand: Brand): Issue[] {
  const vars = templateVars(brand);
  return templates(brand).flatMap(([path, text]) =>
    [...text.matchAll(placeholder)]
      .filter(([, key]) => vars[key!] === undefined)
      .map(([match]) => ({ path, message: `Unknown placeholder ${match}` })),
  );
}

/** Literal brand values in text should be value chips (placeholders), so they follow later edits. */
function literalWarnings(brand: Brand): Issue[] {
  const colors = resolvedColors(brand);
  const literals = [
    ...paletteEntries(colors).map(([, , value]) => value),
    colors.white,
    ...colors.roles.map((r) => r.value),
    "rgba(",
    "opacity:",
    "999px",
    brand.typography.stack,
    brand.typography.googleFontsUrl,
  ];
  return templates(brand).flatMap(([path, text]) =>
    [...new Set(literals)]
      .filter((literal) => text.toLowerCase().includes(literal.toLowerCase()))
      .map((literal) => ({ path, message: `Literal brand value "${literal}"; insert it as a value instead` })),
  );
}

/** The business rules for a brand: errors block a save, warnings don't. */
export function validateBrand(input: unknown): Validation {
  const parsed = brandSchema.safeParse(input);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
    return { ok: false, errors, warnings: [] };
  }
  const brand = parsed.data;
  const shapeErrors = [...roleErrors(brand), ...toolTextErrors(brand)];
  if (shapeErrors.length > 0) return { ok: false, errors: shapeErrors, warnings: [] };

  const warnings = literalWarnings(brand);
  const errors = placeholderErrors(brand);
  if (errors.length > 0) return { ok: false, errors, warnings };
  try {
    return { ok: true, brand, rendered: renderAllTools(brand), warnings };
  } catch (error) {
    return {
      ok: false,
      errors: [{ path: "", message: error instanceof Error ? error.message : String(error) }],
      warnings,
    };
  }
}
