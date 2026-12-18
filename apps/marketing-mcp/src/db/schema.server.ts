import { datetime2, int, mssqlTable, nvarchar } from "drizzle-orm/mssql-core";

/** One row (id 1) holds the whole brand as JSON. */
export const brandTable = mssqlTable("brand", {
  id: int().primaryKey(),
  data: nvarchar({ length: "max", mode: "json" }).notNull(),
  updatedAt: datetime2("updated_at").notNull(),
  updatedBy: nvarchar("updated_by", { length: 256 }).notNull(),
});
