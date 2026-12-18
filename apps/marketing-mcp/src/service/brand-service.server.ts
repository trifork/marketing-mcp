import { upgradeBrand } from "@/upgrades/upgrade-brand";
import type { BrandCache } from "@/service/brand-cache.server";
import { validateBrand, type Validation } from "@/service/brand-rules";
import type { AuditSink, BrandRepository } from "@/service/ports";

type Deps = { repository: BrandRepository; cache: BrandCache; audit: AuditSink; now?: () => Date };

export type BrandService = ReturnType<typeof createBrandService>;

/** Business rules around the brand, independent of the framework and the database. */
export function createBrandService({ repository, cache, audit, now = () => new Date() }: Deps) {
  return {
    validate: validateBrand,

    /** Validates, persists (last write wins) and then swaps the cache. If persisting fails, the cache is unchanged. */
    async save(input: unknown, user: string): Promise<Validation> {
      const result = validateBrand(input);
      if (!result.ok) return result;
      await repository.save(result.brand, user);
      cache.swap(result.brand, result.rendered);
      return result;
    },

    /** Upgrades, validates and caches the stored brand. An upgraded brand is written back once, by user "system". */
    async load(stored: unknown): Promise<Validation & { ok: true }> {
      const upgrade = upgradeBrand(stored);
      const result = validateBrand(upgrade.brand);
      if (!result.ok) {
        throw new Error(`Stored brand is invalid: ${result.errors.map((e) => `${e.path}: ${e.message}`).join("; ")}`);
      }
      if (upgrade.changed) {
        await repository.save(result.brand, "system");
        audit.log({
          user: "system",
          at: now().toISOString(),
          action: "brand.upgraded",
          details: { fromSchemaVersion: upgrade.from, toSchemaVersion: upgrade.to },
        });
      }
      cache.swap(result.brand, result.rendered);
      return result;
    },
  };
}
