import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import type { Brand } from "@/domain/brand";
import { createBrandCache } from "@/service/brand-cache";
import { createBrandService } from "@/service/brand-service";
import { InMemoryBrandRepository } from "@/service/in-memory-repository";
import { FakeLinkChecker } from "@/service/fake-link-checker";
import { DbUnavailableError, type AuditEvent, type BrokenLink } from "@/service/ports";

const editor = { id: "editor-id", name: "Editor" };

function setup(stored: unknown = createTestBrand(), broken: BrokenLink[] = []) {
  // A fake clock for the save retry: sleeping advances time instead of waiting.
  let time = 0;
  const sleeps: number[] = [];
  const saveRetry = {
    windowMs: 90_000,
    now: () => time,
    sleep: async (ms: number) => {
      sleeps.push(ms);
      time += ms;
    },
  };
  const repository = new InMemoryBrandRepository(stored);
  const linkChecker = new FakeLinkChecker(broken);
  const cache = createBrandCache(linkChecker);
  const events: AuditEvent[] = [];
  const service = createBrandService({
    repository,
    cache,
    audit: { log: (event) => events.push(event) },
    linkChecker,
    now: () => new Date("2026-12-18T12:00:00Z"),
    saveRetry,
  });
  return { repository, cache, events, linkChecker, service, sleeps };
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

    const result = await service.save(brand, editor);

    expect(result.ok).toBe(true);
    expect(repository.saves).toEqual([{ brand, user: "editor-id" }]);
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

    const result = await service.save(brand, editor);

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

    await expect(service.save(brand, editor)).rejects.toThrow("write failed");

    expect(cache.get()).toBe(before!);
    expect(repository.saves).toEqual([]);
  });

  it("logs exactly one brand.saved event with the changed paths", async () => {
    const { events, service } = setup();
    await service.load(createTestBrand());
    const brand = createTestBrand();
    const family = brand.typography.family;
    brand.typography.family = "Othersans";

    await service.save(brand, editor);

    expect(events).toEqual([
      {
        user: "editor-id",
        at: "2026-12-18T12:00:00.000Z",
        action: "brand.saved",
        details: { userName: "Editor", changes: [{ path: "typography.family", from: family, to: "Othersans" }] },
      },
    ]);
  });

  it("logs nothing when the save is invalid or persisting fails", async () => {
    const { repository, events, service } = setup();
    await service.load(createTestBrand());
    const invalid = createTestBrand();
    invalid.colors.roles[0]!.color = "green 500";
    await service.save(invalid, editor);
    repository.failures.push(new Error("write failed"));
    await expect(service.save(createTestBrand(), editor)).rejects.toThrow("write failed");

    expect(events).toEqual([]);
  });

  it("checks only the links the save added and returns broken ones as warnings", async () => {
    const url = "https://brand.trifork.com/new-logo.svg";
    const { linkChecker, cache, service } = setup(createTestBrand(), [{ url, status: 404 }]);
    await service.load(createTestBrand());
    const brand = createTestBrand();
    brand.content.toneOfVoice = `${brand.content.toneOfVoice}\n\nSee ${url}`;

    const result = await service.save(brand, editor);

    expect(linkChecker.checked).toEqual([[url]]);
    expect(result.ok).toBe(true);
    expect(result.warnings).toContainEqual({ path: "content.toneOfVoice", message: `Broken link ${url} (HTTP 404)` });
    expect(cache.get()?.brand.content.toneOfVoice).toContain(url);
  });
});

describe("BrandService.save while the database is unavailable", () => {
  const unavailable = () => new DbUnavailableError("Database unavailable");
  const changed = () => {
    const brand = createTestBrand();
    brand.typography.family = "Othersans";
    return brand;
  };

  it("retries until the database is back, then saves once, swaps the cache and logs one audit event", async () => {
    const { repository, cache, events, service, sleeps } = setup();
    await service.load(createTestBrand());
    repository.failures.push(unavailable(), unavailable());

    const result = await service.save(changed(), editor);

    expect(result.ok).toBe(true);
    expect(sleeps).toEqual([1_000, 2_000]);
    expect(repository.saves).toHaveLength(1);
    expect(cache.get()?.brand.typography.family).toBe("Othersans");
    expect(events.filter((e) => e.action === "brand.saved")).toHaveLength(1);
  });

  it("gives up after the window without swapping the cache or logging", async () => {
    const { repository, cache, events, service, sleeps } = setup();
    await service.load(createTestBrand());
    const before = cache.get();
    repository.failures.push(...Array.from({ length: 50 }, unavailable));

    await expect(service.save(changed(), editor)).rejects.toBeInstanceOf(DbUnavailableError);

    expect(sleeps.reduce((a, b) => a + b, 0)).toBe(90_000);
    expect(repository.saves).toEqual([]);
    expect(cache.get()).toBe(before!);
    expect(events.filter((e) => e.action === "brand.saved")).toEqual([]);
  });

  it("doesn't retry other errors", async () => {
    const { repository, service, sleeps } = setup();
    await service.load(createTestBrand());
    repository.failures.push(new Error("write failed"));

    await expect(service.save(changed(), editor)).rejects.toThrow("write failed");

    expect(sleeps).toEqual([]);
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
