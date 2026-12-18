import { brandSchema, type Brand } from "@/domain/brand";
import { literalWarnings, templates, type Issue } from "@/domain/brand-text";
import { templateVars } from "@/domain/template";
import { resolveColor } from "@/domain/values";
import { tools } from "@/tools/registry";
import { renderAllTools, type RenderedTool } from "@/tools/render-all";

export type { Issue };

export type Validation =
  | { ok: true; brand: Brand; rendered: RenderedTool[]; warnings: Issue[] }
  | { ok: false; errors: Issue[]; warnings: Issue[] };

const placeholder = /\{\{\s*([\w.-]+)\s*\}\}/g;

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
