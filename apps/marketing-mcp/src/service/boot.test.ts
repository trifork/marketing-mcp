import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import { bootBrand } from "@/service/boot";
import { retryWhileUnavailable, type RetryOptions } from "@/service/retry";
import { createBrandCache } from "@/service/brand-cache";
import { createBrandService } from "@/service/brand-service";
import { FakeLinkChecker } from "@/service/fake-link-checker";
import { InMemoryBrandRepository } from "@/service/in-memory-repository";
import { DbUnavailableError } from "@/service/ports";

/** A fake clock: sleeping advances time instead of waiting. */
function fakeTime(): RetryOptions & { sleeps: number[] } {
  let time = 0;
  const sleeps: number[] = [];
  return {
    sleeps,
    now: () => time,
    sleep: async (ms) => {
      sleeps.push(ms);
      time += ms;
    },
  };
}

const unavailable = () => new DbUnavailableError("Database unavailable");

describe("retryWhileUnavailable", () => {
  it("retries an unavailable database with exponential backoff until it answers", async () => {
    const time = fakeTime();
    let calls = 0;
    const result = await retryWhileUnavailable(async () => {
      if (++calls < 6) throw unavailable();
      return "ok";
    }, time);
    expect(result).toBe("ok");
    expect(time.sleeps).toEqual([1_000, 2_000, 4_000, 8_000, 15_000]);
  });

  it("does not retry other errors", async () => {
    const time = fakeTime();
    let calls = 0;
    const run = retryWhileUnavailable(async () => {
      calls++;
      throw new Error("Login failed");
    }, time);
    await expect(run).rejects.toThrow("Login failed");
    expect(calls).toBe(1);
    expect(time.sleeps).toEqual([]);
  });

  it("gives up with the last error when the window has passed", async () => {
    const time = fakeTime();
    await expect(
      retryWhileUnavailable(async () => {
        throw unavailable();
      }, time),
    ).rejects.toBeInstanceOf(DbUnavailableError);
    expect(time.sleeps.reduce((a, b) => a + b, 0)).toBe(120_000);
  });
});

describe("bootBrand", () => {
  const setup = (stored: unknown) => {
    const repository = new InMemoryBrandRepository(stored);
    const linkChecker = new FakeLinkChecker();
    const cache = createBrandCache(linkChecker);
    const service = createBrandService({ repository, cache, audit: { log: () => {} }, linkChecker });
    return { repository, cache, service };
  };

  it("migrates, loads and caches the brand, retrying while the database resumes", async () => {
    const { repository, cache, service } = setup(createTestBrand());
    repository.failures.push(unavailable(), unavailable());

    await bootBrand(repository, service, fakeTime());

    expect(repository.migrations).toBe(1);
    expect(cache.get()?.brand).toEqual(createTestBrand());
  });

  it("fails when there is no brand row, without retrying", async () => {
    const { repository, cache, service } = setup(undefined);
    const time = fakeTime();
    await expect(bootBrand(repository, service, time)).rejects.toThrow("no brand row");
    expect(time.sleeps).toEqual([]);
    expect(cache.get()).toBeUndefined();
  });
});
