import type { BrandRepository } from "@/service/ports";
import { retryWhileUnavailable, type RetryOptions } from "@/service/retry";
import type { BrandService } from "@/service/brand-service";

/** Boot: migrate → load → upgrade → validate → render → fill the cache. Never falls back to anything but the database. */
export async function bootBrand(repository: BrandRepository, service: BrandService, retry: RetryOptions = {}) {
  const deadline = (retry.now ?? Date.now)() + (retry.windowMs ?? 120_000);
  const remaining = () => ({ ...retry, windowMs: deadline - (retry.now ?? Date.now)() });
  const stored = await retryWhileUnavailable(async () => {
    await repository.migrate();
    return repository.get();
  }, remaining());
  if (stored === undefined) throw new Error("The database has no brand row; the seed migration did not run");
  return retryWhileUnavailable(() => service.load(stored), remaining());
}
