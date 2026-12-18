/** One changed leaf value. Long strings appear as a summary, never in full. */
export type Change = { path: string; from: unknown; to: unknown };

const maxLoggedLength = 120;

/** FNV-1a, 32 bit: enough to tell two versions of a long string apart in the audit log. */
function hash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, "0");
}

function summarise(value: unknown): unknown {
  const text = typeof value === "object" && value !== null ? JSON.stringify(value) : value;
  if (typeof text !== "string" || (text === value && text.length <= maxLoggedLength)) return value;
  return { length: text.length, hash: hash(text) };
}

const isContainer = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** Every leaf path whose value differs between old and new, with old → new (undefined = absent). */
export function diff(old: unknown, next: unknown, path = ""): Change[] {
  if (Object.is(old, next)) return [];
  if (isContainer(old) && isContainer(next) && Array.isArray(old) === Array.isArray(next)) {
    const keys = [...new Set([...Object.keys(old), ...Object.keys(next)])];
    return keys.flatMap((key) => diff(old[key], next[key], path ? `${path}.${key}` : key));
  }
  return [{ path, from: summarise(old), to: summarise(next) }];
}
