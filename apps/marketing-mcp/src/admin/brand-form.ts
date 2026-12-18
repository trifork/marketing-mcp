import { blockKeys } from "@/domain/blocks";
import type { Brand } from "@/domain/brand";
import { templateVars } from "@/domain/template";
import { paletteEntries } from "@/domain/values";

/**
 * A service issue path such as `colors.roles.2.color` as a TanStack Form field name, `colors.roles[2].color`: array
 * indexes get brackets, record keys such as palette step `500` don't.
 */
export function fieldName(path: string, brand: Brand): string {
  let value: unknown = brand;
  return path
    .split(".")
    .map((segment, i) => {
      const name = Array.isArray(value) ? `[${segment}]` : i === 0 ? segment : `.${segment}`;
      value = value && typeof value === "object" ? (value as Record<string, unknown>)[segment] : undefined;
      return name;
    })
    .join("");
}

/** Value chips a prose editor can insert: every template key except the generated blocks, with its current value. */
export function chipOptions(brand: Brand): { key: string; value: string }[] {
  return Object.entries(templateVars(brand))
    .filter(([key]) => !blockKeys.includes(key))
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => a.key.localeCompare(b.key));
}

/** Placeholders in a text that the brand doesn't define; saving would fail on them. */
export function unknownPlaceholders(brand: Brand, text: string): string[] {
  const vars = templateVars(brand);
  return [...new Set([...text.matchAll(/\{\{\s*([\w.-]+)\s*\}\}/g)].map(([, key]) => key!))].filter(
    (key) => vars[key] === undefined,
  );
}

/** A role colour, e.g. "ink 950 90%": a palette step (or white/black) and an optional opacity. */
export type RoleColor = { base: string; alpha?: number };

export function parseRoleColor(color: string): RoleColor {
  const [, base = color, alpha] = /^(.+?)(?: (\d+)%)?$/.exec(color) ?? [];
  return alpha === undefined ? { base } : { base, alpha: Number(alpha) };
}

export const formatRoleColor = ({ base, alpha }: RoleColor) => (alpha === undefined ? base : `${base} ${alpha}%`);

/** The colours a role may point at, so a role can't name a missing palette step. */
export const roleColorBases = (colors: Brand["colors"]) => [
  ...paletteEntries(colors).map(([name, step]) => `${name} ${step}`),
  "white",
  "black",
];
