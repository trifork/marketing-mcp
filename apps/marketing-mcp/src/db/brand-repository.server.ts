import path from "node:path";
import { eq } from "drizzle-orm";
import { drizzle, type NodeMsSqlDatabase } from "drizzle-orm/node-mssql";
import { migrate } from "drizzle-orm/node-mssql/migrator";
import mssql from "mssql";
import { brandTable } from "@/db/schema.server";
import { isTransientDbError } from "@/db/transient-error.server";
import { DbUnavailableError, type BrandRepository } from "@/service/ports";

const brandId = 1;

/**
 * The only module that talks to the database. Each call opens a connection and closes it afterwards,
 * so nothing stays connected between calls and the Azure SQL free tier can auto-pause.
 * Migrations are read from `drizzle/` in the working directory (the Docker image copies it next to .output).
 */
export function createBrandRepository(
  config: mssql.config,
  migrationsFolder = path.resolve("drizzle"),
): BrandRepository {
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
      withDb(async (db) => {
        await migrate(db, { migrationsFolder });
      }),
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
