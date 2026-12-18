import type { config as MssqlConfig } from "mssql";

type Env = Record<string, string | undefined>;

function required(env: Env, name: string): string {
  const value = env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

/**
 * SQL Server connection from env vars. DB_AUTH=sql (local, compose) uses DB_USER and DB_PASSWORD;
 * DB_AUTH=managed-identity (Azure) uses Entra with the user-assigned identity in AZURE_CLIENT_ID.
 * The pool keeps no idle connections, so the Azure SQL free tier can auto-pause.
 */
export function connectionConfig(env: Env = process.env): MssqlConfig {
  const base: MssqlConfig = {
    server: required(env, "DB_SERVER"),
    port: Number(env.DB_PORT ?? 1433),
    database: required(env, "DB_NAME"),
    connectionTimeout: 15_000,
    requestTimeout: 30_000,
    options: { encrypt: true, trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE === "true" },
    pool: { min: 0, max: 1, idleTimeoutMillis: 1_000 },
  };
  const auth = env.DB_AUTH ?? "sql";
  if (auth === "sql") return { ...base, user: required(env, "DB_USER"), password: required(env, "DB_PASSWORD") };
  if (auth === "managed-identity") {
    return {
      ...base,
      authentication: {
        type: "azure-active-directory-default",
        options: { clientId: required(env, "AZURE_CLIENT_ID") },
      },
    };
  }
  throw new Error(`Unknown DB_AUTH: ${auth} (use "sql" or "managed-identity")`);
}
