import { describe, expect, it } from "bun:test";
import { parsePrincipal } from "@/service/principal";

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64");

const principal = {
  auth_typ: "aad",
  name_typ: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name",
  role_typ: "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
  claims: [
    { typ: "http://schemas.microsoft.com/identity/claims/objectidentifier", val: "0f1e2d3c" },
    { typ: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name", val: "Ærlige Åse" },
    { typ: "preferred_username", val: "aase@trifork.com" },
  ],
};

describe("parsePrincipal", () => {
  it("reads the object id and the name claim named by name_typ", () => {
    expect(parsePrincipal(encode(principal))).toEqual({ id: "0f1e2d3c", name: "Ærlige Åse" });
  });

  it("falls back to other name claims, then to the id", () => {
    const claims = principal.claims.filter((c) => !c.typ.endsWith("/name"));
    expect(parsePrincipal(encode({ ...principal, claims }))?.name).toBe("aase@trifork.com");
    expect(parsePrincipal(encode({ claims: [{ typ: "oid", val: "abc" }] }))).toEqual({ id: "abc", name: "abc" });
  });

  it("rejects a missing header", () => {
    expect(parsePrincipal(undefined)).toBeUndefined();
    expect(parsePrincipal("")).toBeUndefined();
  });

  it("rejects malformed principals", () => {
    expect(parsePrincipal("not base64!")).toBeUndefined();
    expect(parsePrincipal(Buffer.from("{not json").toString("base64"))).toBeUndefined();
    expect(parsePrincipal(encode(null))).toBeUndefined();
    expect(parsePrincipal(encode({ claims: "x" }))).toBeUndefined();
  });

  it("rejects a principal without an id claim", () => {
    expect(parsePrincipal(encode({ claims: [{ typ: "name", val: "Someone" }] }))).toBeUndefined();
    expect(parsePrincipal(encode({ claims: [{ typ: "oid", val: " " }] }))).toBeUndefined();
  });
});
