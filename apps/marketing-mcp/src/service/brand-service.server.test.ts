import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import type { Brand } from "@/domain/brand";
import { createBrandCache } from "@/service/brand-cache.server";
import { createBrandService } from "@/service/brand-service.server";
import { InMemoryBrandRepository } from "@/service/in-memory-repository";
import type { AuditEvent } from "@/service/ports";

function setup(stored: unknown = createTestBrand()) {
  const repository = new InMemoryBrandRepository(stored);
  const cache = createBrandCache();
  const events: AuditEvent[] = [];
  const service = createBrandService({
    repository,
    cache,
    audit: { log: (event) => events.push(event) },
    now: () => new Date("2026-12-18T12:00:00Z"),
  });
  return { repository, cache, events, service };
}

/** The test brand as it was stored before schemaVersions 2 and 3 moved the tool guidance into content. */
function v1Brand() {
  const brand: Record<string, unknown> & { content: Partial<Brand["content"]> } = createTestBrand();
  for (const field of [
    "icons",
    "imagery",
    "logos",
    "colors",
    "typography",
    "layout",
    "designTokens",
    "iconVariants",
    "imageryCategories",
    "logoList",
    "companyLogo",
    "slideTemplates",
    "slideRules",
  ] as const)
    delete brand.content[field];
  return { ...brand, schemaVersion: 1 };
}

describe("BrandService.save", () => {
  it("persists a valid brand, then swaps the cache", async () => {
    const { repository, cache, service } = setup();
    const brand = createTestBrand();
    brand.typography.family = "Othersans";

    const result = await service.save(brand, "editor@example.com");

    expect(result.ok).toBe(true);
    expect(repository.saves).toEqual([{ brand, user: "editor@example.com" }]);
    expect(cache.get()?.brand.typography.family).toBe("Othersans");
    expect(
      cache
        .get()
        ?.tools.find((t) => t.name === "get_trifork_typography")
        ?.outputs.get("[]")?.text,
    ).toContain("Othersans");
  });

  it("neither persists nor swaps an invalid brand", async () => {
    const { repository, cache, service } = setup();
    const brand = createTestBrand();
    brand.colors.roles[0]!.color = "green 500";

    const result = await service.save(brand, "editor@example.com");

    expect(result.ok).toBe(false);
    expect(repository.saves).toEqual([]);
    expect(cache.get()).toBeUndefined();
  });

  it("leaves the cache unchanged when persisting fails", async () => {
    const { repository, cache, service } = setup();
    await service.load(createTestBrand());
    const before = cache.get();
    repository.failures.push(new Error("write failed"));
    const brand = createTestBrand();
    brand.typography.family = "Othersans";

    await expect(service.save(brand, "editor@example.com")).rejects.toThrow("write failed");

    expect(cache.get()).toBe(before!);
    expect(repository.saves).toEqual([]);
  });
});

describe("BrandService.load", () => {
  it("caches a brand at the latest version without writing it back", async () => {
    const { repository, cache, events, service } = setup();

    await service.load(createTestBrand());

    expect(cache.get()?.brand).toEqual(createTestBrand());
    expect(repository.saves).toEqual([]);
    expect(events).toEqual([]);
  });

  it("writes an upgraded brand back once, with one audit event by user system", async () => {
    const { repository, cache, events, service } = setup();

    await service.load(v1Brand());

    expect(repository.saves).toHaveLength(1);
    expect(repository.saves[0]?.user).toBe("system");
    expect(repository.saves[0]?.brand.schemaVersion).toBe(3);
    expect(cache.get()?.brand.content.icons).toStartWith("# Trifork icons");
    expect(events).toEqual([
      {
        user: "system",
        at: "2026-12-18T12:00:00.000Z",
        action: "brand.upgraded",
        details: { fromSchemaVersion: 1, toSchemaVersion: 3 },
      },
    ]);

    await service.load(repository.stored);
    expect(repository.saves).toHaveLength(1);
    expect(events).toHaveLength(1);
  });

  it("refuses an invalid stored brand and caches nothing", async () => {
    const { cache, service } = setup();
    const brand = createTestBrand();
    brand.colors.roles[0]!.color = "green 500";

    await expect(service.load(brand)).rejects.toThrow("Stored brand is invalid: colors.roles.0.color");
    expect(cache.get()).toBeUndefined();
  });
});
