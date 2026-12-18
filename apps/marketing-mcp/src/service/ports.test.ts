import { describe, expect, it } from "bun:test";
import { DbUnavailableError, isDbUnavailable } from "@/service/ports";

describe("isDbUnavailable", () => {
  it("recognises a DbUnavailableError", () => {
    expect(isDbUnavailable(new DbUnavailableError("Database unavailable"))).toBe(true);
  });

  it("recognises one from another bundle's copy of the class", () => {
    const brand: unique symbol = Symbol.for("marketing-mcp.DbUnavailableError") as never;
    class ForeignDbUnavailableError extends Error {
      readonly [brand] = true;
    }
    const foreign = new ForeignDbUnavailableError("Database unavailable");
    expect(foreign instanceof DbUnavailableError).toBe(false);
    expect(isDbUnavailable(foreign)).toBe(true);
  });

  it("rejects other values", () => {
    expect(isDbUnavailable(new Error("Database unavailable"))).toBe(false);
    expect(isDbUnavailable(Object.assign(new Error("x"), { name: "DbUnavailableError" }))).toBe(false);
    expect(isDbUnavailable(undefined)).toBe(false);
    expect(isDbUnavailable("DbUnavailableError")).toBe(false);
  });
});
