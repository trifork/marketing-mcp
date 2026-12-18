import { createBrandCache, type BrandCache } from "@/service/brand-cache.server";

const key = Symbol.for("trifork-marketing-mcp.brand-cache");
const global = globalThis as typeof globalThis & { [key]?: BrandCache };

/**
 * The process-wide brand cache. The boot plugin fills it and the server routes read it. It lives on globalThis
 * because Nitro plugins and Start routes are separate bundles with their own copies of this module.
 */
export const brandCache: BrandCache = (global[key] ??= createBrandCache());

/** The response for /mcp, /health and /health/links until the brand is loaded. */
export const notReady = () => Response.json({ status: "starting" }, { status: 503, headers: { "Retry-After": "5" } });
