const transientCodes = new Set(["ESOCKET", "ETIMEOUT", "ECONNRESET", "ECONNCLOSED"]);
/** Azure SQL transient errors, as in Microsoft's SqlClient retry list. */
const transientNumbers = new Set([4221, 10928, 10929, 40197, 40501, 40613, 49918, 49919, 49920]);
/** Login errors that tedious reports without their number: 40613 (database resuming) and SQL Server still starting. */
const transientLoginMessage = /is not currently available|script upgrade mode/i;

type DbError = {
  code?: unknown;
  number?: unknown;
  isTransient?: unknown;
  message?: unknown;
  originalError?: unknown;
  cause?: unknown;
};

/** Whether an mssql/tedious error, or an error it wraps, is worth retrying. */
export function isTransientDbError(error: unknown, depth = 0): boolean {
  if (!error || typeof error !== "object" || depth > 5) return false;
  const e = error as DbError;
  if (typeof e.code === "string" && transientCodes.has(e.code)) return true;
  if (typeof e.number === "number" && transientNumbers.has(e.number)) return true;
  if (e.code === "ELOGIN" && (e.isTransient === true || transientLoginMessage.test(String(e.message)))) return true;
  return isTransientDbError(e.originalError, depth + 1) || isTransientDbError(e.cause, depth + 1);
}
