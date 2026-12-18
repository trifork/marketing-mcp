import { httpLinkChecker } from "@/links/http-link-checker.server";
import { createBrandCache, type BrandCache } from "@/service/brand-cache.server";
import type { BrandService } from "@/service/brand-service.server";

type Runtime = { cache: BrandCache; service?: BrandService };

const key = Symbol.for("trifork-marketing-mcp.runtime");
const global = globalThis as typeof globalThis & { [key]?: Runtime };

/**
 * The process-wide brand cache and service. The boot plugin creates the service and fills the cache; server routes and
 * server functions read them. They live on globalThis because Nitro plugins and Start routes are separate bundles with
 * their own copies of this module.
 */
const runtime: Runtime = (global[key] ??= { cache: createBrandCache(httpLinkChecker) });

export const brandCache: BrandCache = runtime.cache;

/** Called once by the boot plugin, so server functions use the same service (and cache) as boot. */
export function setBrandService(service: BrandService) {
  runtime.service = service;
}

/** The brand service once the brand is loaded; undefined while booting. */
export const readyBrandService = (): BrandService | undefined => (runtime.cache.get() ? runtime.service : undefined);

/** The response for /mcp, /health and /health/links until the brand is loaded. */
export const notReady = () => Response.json({ status: "starting" }, { status: 503, headers: { "Retry-After": "5" } });
