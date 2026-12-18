import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { drizzle, type NodeMsSqlDatabase } from "drizzle-orm/node-mssql";
import { migrate } from "drizzle-orm/node-mssql/migrator";
import mssql from "mssql";
import { brandTable } from "@/db/schema.server";
import { isTransientDbError } from "@/db/transient-error.server";
import { DbUnavailableError, type BrandRepository } from "@/service/ports";

const brandId = 1;

/** The drizzle-kit migrations, bundled into the server at build time so the deployed server needs no drizzle/ folder. */
const migrationFiles: Record<string, string> = import.meta.glob("/drizzle/*/migration.sql", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** Drizzle's migrator reads a folder, so write the bundled migrations to a temporary one. */
async function withMigrationsFolder<T>(run: (folder: string) => Promise<T>): Promise<T> {
  const folder = await mkdtemp(path.join(tmpdir(), "marketing-mcp-migrations-"));
  try {
    for (const [file, sql] of Object.entries(migrationFiles)) {
      const name = path.basename(path.dirname(file));
      await mkdir(path.join(folder, name));
      await writeFile(path.join(folder, name, "migration.sql"), sql);
    }
    return await run(folder);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

/**
 * The only module that talks to the database. Each call opens a connection and closes it afterwards,
 * so nothing stays connected between calls and the Azure SQL free tier can auto-pause.
 */
export function createBrandRepository(config: mssql.config): BrandRepository {
  async function withDb<T>(run: (db: NodeMsSqlDatabase) => Promise<T>): Promise<T> {
    const pool = new mssql.ConnectionPool(config);
    try {
      await pool.connect();
      return await run(drizzle({ client: pool }));
    } catch (error) {
      if (isTransientDbError(error)) throw new DbUnavailableError("Database unavailable", { cause: error });
      throw error;
    } finally {
      await pool.close().catch(() => {});
    }
  }

  return {
    migrate: () =>
      withMigrationsFolder((migrationsFolder) =>
        withDb(async (db) => {
          if (Object.keys(migrationFiles).length === 0) throw new Error("No migrations were bundled");
          await migrate(db, { migrationsFolder });
        }),
      ),
    get: () =>
      withDb(async (db) => {
        const [row] = await db.select({ data: brandTable.data }).from(brandTable).where(eq(brandTable.id, brandId));
        return row?.data;
      }),
    save: (brand, user) =>
      withDb(async (db) => {
        const result = await db
          .update(brandTable)
          .set({ data: brand, updatedAt: new Date(), updatedBy: user })
          .where(eq(brandTable.id, brandId));
        if (result.rowsAffected[0] !== 1) throw new Error("The brand row is missing");
      }),
  };
}
