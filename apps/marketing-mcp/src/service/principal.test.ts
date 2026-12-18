import { describe, expect, it } from "bun:test";
import { editorAccess, parsePrincipal, type Principal } from "@/service/principal";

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
    expect(parsePrincipal(encode(principal))).toEqual({
      id: "0f1e2d3c",
      name: "Ærlige Åse",
      groups: [],
      groupOverage: false,
    });
  });

  it("falls back to other name claims, then to the id", () => {
    const claims = principal.claims.filter((c) => !c.typ.endsWith("/name"));
    expect(parsePrincipal(encode({ ...principal, claims }))?.name).toBe("aase@trifork.com");
    expect(parsePrincipal(encode({ claims: [{ typ: "oid", val: "abc" }] }))).toEqual({
      id: "abc",
      name: "abc",
      groups: [],
      groupOverage: false,
    });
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

const editors = "f643a48c-5277-420a-80c7-728d0d95e72b";
const withClaims = (...claims: { typ: string; val: string }[]) =>
  parsePrincipal(encode({ ...principal, claims: [...principal.claims, ...claims] })) as Principal;

describe("parsePrincipal groups", () => {
  it("reads every groups claim", () => {
    const p = withClaims({ typ: "groups", val: "a" }, { typ: "groups", val: editors });
    expect(p.groups).toEqual(["a", editors]);
    expect(p.groupOverage).toBe(false);
  });

  it("flags a group overage", () => {
    expect(withClaims({ typ: "_claim_names", val: '{"groups":"src1"}' }).groupOverage).toBe(true);
    expect(withClaims({ typ: "hasgroups", val: "true" }).groupOverage).toBe(true);
  });
});

describe("editorAccess", () => {
  it("allows a member of the editors group", () => {
    expect(editorAccess(withClaims({ typ: "groups", val: editors }), editors)).toEqual({ ok: true });
  });

  it("denies a non-member", () => {
    const access = editorAccess(withClaims({ typ: "groups", val: "other" }), editors);
    expect(access.ok).toBe(false);
  });

  it("denies a group overage with its own reason", () => {
    const access = editorAccess(withClaims({ typ: "hasgroups", val: "true" }), editors);
    expect(access).toEqual({ ok: false, reason: expect.stringContaining("too many Entra groups") });
  });

  it("fails closed without a configured group", () => {
    const member = withClaims({ typ: "groups", val: editors });
    expect(editorAccess(member, undefined).ok).toBe(false);
    expect(editorAccess(member, "").ok).toBe(false);
  });
});
