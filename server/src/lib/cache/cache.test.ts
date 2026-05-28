import { test, expect, beforeEach } from "bun:test";
import { TtlCache } from "./cache";

let cache: TtlCache<string>;

beforeEach(() => {
  cache = new TtlCache<string>(1000); // 1 second TTL
});

test("get returns undefined when cache is empty", () => {
  expect(cache.get("key")).toBeUndefined();
});

test("get returns value after set", () => {
  cache.set("key", "value");
  expect(cache.get("key")).toBe("value");
});

test("get returns undefined after TTL expires", async () => {
  const shortCache = new TtlCache<string>(50); // 50ms TTL
  shortCache.set("key", "value");
  await Bun.sleep(60);
  expect(shortCache.get("key")).toBeUndefined();
});

test("invalidate removes the cached value", () => {
  cache.set("key", "value");
  cache.invalidate("key");
  expect(cache.get("key")).toBeUndefined();
});

test("has returns true for valid entry", () => {
  cache.set("key", "value");
  expect(cache.has("key")).toBe(true);
});

test("has returns false for expired entry", async () => {
  const shortCache = new TtlCache<string>(50);
  shortCache.set("key", "value");
  await Bun.sleep(60);
  expect(shortCache.has("key")).toBe(false);
});
