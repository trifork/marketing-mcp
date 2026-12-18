import { definePlugin } from "nitro";
import { createBrandRepository } from "@/db/brand-repository.server";
import { connectionConfig } from "@/db/connection.server";
import { httpLinkChecker } from "@/links/http-link-checker.server";
import { brandCache, setBrandService } from "@/server/runtime.server";
import { bootBrand } from "@/service/boot";
import { createBrandService } from "@/service/brand-service";
import { consoleAuditSink, type DbUnavailableError } from "@/service/ports";
import { telemetryAuditSink } from "@/server/telemetry.server";

// Loads the brand from the database in the background; /mcp and /health answer 503 until it is cached.
// If the database stays unavailable for about 2 minutes, the process exits non-zero and Container Apps restarts it.
export default definePlugin(() => {
  // TanStack Start prerenders the /admin shell by running the built server during `vite build`; it needs no brand.
  if (process.env.TSS_PRERENDERING === "true") return;

  void (async () => {
    const repository = createBrandRepository(connectionConfig());
    const audit = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING ? telemetryAuditSink : consoleAuditSink;
    const onRetry = (error: DbUnavailableError, delayMs: number) =>
      console.warn(`Database unavailable, retrying in ${delayMs} ms: ${String((error.cause as Error)?.message)}`);
    const service = createBrandService({
      repository,
      cache: brandCache,
      audit,
      linkChecker: httpLinkChecker,
      saveRetry: { onRetry },
    });
    setBrandService(service);
    const { warnings } = await bootBrand(repository, service, { onRetry });
    console.log(`Brand loaded (${warnings.length} warnings)`);
  })().catch((error: unknown) => {
    console.error("Boot failed:", error);
    process.exit(1);
  });
});
