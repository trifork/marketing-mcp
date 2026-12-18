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

/** The database is unreachable or resuming (e.g. Azure SQL error 40613); worth retrying. */
export class DbUnavailableError extends Error {
  override name = "DbUnavailableError";
}

export type AuditEvent = { user: string; at: string; action: string; details: Record<string, unknown> };

export interface AuditSink {
  log(event: AuditEvent): void;
}

/** Writes audit events to stdout as JSON; used when Application Insights isn't configured (local dev). */
export const consoleAuditSink: AuditSink = {
  log: (event) => console.log(JSON.stringify({ audit: event })),
};
