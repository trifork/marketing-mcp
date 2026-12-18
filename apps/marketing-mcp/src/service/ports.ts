import type { Brand } from "@/domain/brand";

/** Persistence of the single brand row. Implemented with Drizzle in src/db; in memory in tests. */
export interface BrandRepository {
  /** Applies pending migrations, including the seed. */
  migrate(): Promise<void>;
  /** The stored brand JSON, before upgrades and validation; undefined if there is no row. */
  get(): Promise<unknown>;
  /** Overwrites the stored brand (last write wins). */
  save(brand: Brand, user: string): Promise<void>;
}

const dbUnavailable = Symbol.for("marketing-mcp.DbUnavailableError");

/** The database is unreachable or resuming (e.g. Azure SQL error 40613); worth retrying. Check with isDbUnavailable. */
export class DbUnavailableError extends Error {
  override name = "DbUnavailableError";
  readonly [dbUnavailable] = true;
}

/**
 * Whether `error` is a DbUnavailableError. Use this instead of `instanceof`: the Nitro plugins and Start's server
 * functions are separate bundles with their own copy of the class, so the brand is a global symbol.
 */
export function isDbUnavailable(error: unknown): error is DbUnavailableError {
  return typeof error === "object" && error !== null && (error as Record<symbol, unknown>)[dbUnavailable] === true;
}

export type BrokenLink = { url: string; status?: number; error?: string };
export type LinkReport = { checked: number; broken: BrokenLink[] };

/** Checks that URLs answer. Implemented over HTTP in src/links; faked in tests. */
export interface LinkChecker {
  /** Checks the URLs once, with a short time bound, so a save never hangs on it. */
  check(urls: string[]): Promise<LinkReport>;
  /** A check of the URLs whose report is cached and shared between concurrent callers, for /health/links. */
  cached(urls: string[]): () => Promise<LinkReport>;
}

export type AuditEvent = { user: string; at: string; action: string; details: Record<string, unknown> };

export interface AuditSink {
  log(event: AuditEvent): void;
}

/** Writes audit events to stdout as JSON; used when Application Insights isn't configured (local dev). */
export const consoleAuditSink: AuditSink = {
  log: (event) => console.log(JSON.stringify({ audit: event })),
};
