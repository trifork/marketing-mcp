import { describe, expect, it } from "bun:test";
import { isTransientDbError } from "@/db/transient-error.server";

const loginError = (message: string, isTransient?: boolean) =>
  Object.assign(new Error(message), { code: "ELOGIN", isTransient });

describe("isTransientDbError", () => {
  it.each([
    ["a refused or dropped connection", Object.assign(new Error("connect ECONNREFUSED"), { code: "ESOCKET" })],
    ["a connection timeout", Object.assign(new Error("timeout"), { code: "ETIMEOUT" })],
    ["Azure SQL resuming (40613) on a request", Object.assign(new Error("not available"), { number: 40613 })],
    ["Azure SQL resuming at login", loginError("Database 'marketing' on server 'x' is not currently available.")],
    ["SQL Server still starting", loginError("Login failed for user 'sa'. Reason: Server is in script upgrade mode.")],
    ["a login error tedious marks transient", loginError("Login failed.", true)],
    ["a wrapped transient error", { code: "ELOGIN", originalError: { number: 40501 } }],
  ])("retries %s", (_, error) => {
    expect(isTransientDbError(error)).toBe(true);
  });

  it.each([
    ["a wrong password", loginError("Login failed for user 'sa'.")],
    ["a SQL error", Object.assign(new Error("Invalid object name"), { number: 208 })],
    ["a plain error", new Error("boom")],
    ["a non-error", "boom"],
  ])("does not retry %s", (_, error) => {
    expect(isTransientDbError(error)).toBe(false);
  });
});
