import type { Brand } from "@/domain/brand";
import { checkLinks, type LinkReport } from "@/health/links.server";
import { upgradeBrand } from "@/upgrades/upgrade-brand";
import { diff } from "@/service/audit-diff";
import type { BrandCache } from "@/service/brand-cache.server";
import { validateBrand, type Issue, type Validation } from "@/service/brand-rules";
import { changedBrandLinks } from "@/service/changed-links";
import type { AuditSink, BrandRepository } from "@/service/ports";
import type { User } from "@/service/principal";

type Deps = {
  repository: BrandRepository;
  cache: BrandCache;
  audit: AuditSink;
  now?: () => Date;
  /** Checks the brand.trifork.com URLs a save added or changed; time-bounded, so a save never hangs on it. */
  checkLinks?: (urls: string[]) => Promise<LinkReport>;
};

export type SaveResult =
  { ok: true; brand: Brand; warnings: Issue[] } | { ok: false; errors: Issue[]; warnings: Issue[] };

const checkChangedLinks = (urls: string[]) => checkLinks(urls, { timeoutMs: 5_000, totalTimeoutMs: 10_000 });

export type BrandService = ReturnType<typeof createBrandService>;

/** Business rules around the brand, independent of the framework and the database. */
export function createBrandService({
  repository,
  cache,
  audit,
  now = () => new Date(),
  checkLinks = checkChangedLinks,
}: Deps) {
  return {
    validate: validateBrand,

    /** The live brand, or undefined until boot has loaded it. */
    get: (): Brand | undefined => cache.get()?.brand,

    /**
     * Validates, persists (last write wins), swaps the cache and logs one `brand.saved` audit event with the changes.
     * If persisting fails, the cache is unchanged and nothing is logged. Broken links the save added are warnings.
     */
    async save(input: unknown, user: User): Promise<SaveResult> {
      const result = validateBrand(input);
      if (!result.ok) return result;
      const old = cache.get()?.brand;
      await repository.save(result.brand, user.id);
      cache.swap(result.brand, result.rendered);
      audit.log({
        user: user.id,
        at: now().toISOString(),
        action: "brand.saved",
        details: { userName: user.name, changes: diff(old, result.brand) },
      });

      const links = changedBrandLinks(old, result.brand);
      const { broken } = await checkLinks(links.map((l) => l.url));
      const linkWarnings = broken.map(({ url, status, error }) => ({
        path: links.find((l) => l.url === url)?.path ?? "",
        message: `Broken link ${url} (${status ? `HTTP ${status}` : (error ?? "unreachable")})`,
      }));
      return { ok: true, brand: result.brand, warnings: [...result.warnings, ...linkWarnings] };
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
