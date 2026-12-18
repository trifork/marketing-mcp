import { z } from "zod";

/** The signed-in editor, from Easy Auth's X-MS-CLIENT-PRINCIPAL header. */
export type User = { id: string; name: string };

/** The user plus the Entra group claims needed to decide whether they may edit. */
export type Principal = User & {
  /** Object IDs from the token's `groups` claims. */
  groups: string[];
  /** The user is in too many groups for the token to list them (`_claim_names` / `hasgroups` instead of `groups`). */
  groupOverage: boolean;
};

const principalSchema = z.object({
  name_typ: z.string().optional(),
  claims: z.array(z.object({ typ: z.string(), val: z.string() })),
});

const idClaims = ["http://schemas.microsoft.com/identity/claims/objectidentifier", "oid"];
const nameClaims = ["name", "preferred_username", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"];
const overageClaims = new Set(["_claim_names", "hasgroups"]);

/**
 * Decodes an Easy Auth principal (base64 JSON with `claims: [{ typ, val }]` and `name_typ`) into the user and their
 * groups. Returns undefined for a missing, malformed or id-less principal.
 */
export function parsePrincipal(header: string | undefined): Principal | undefined {
  if (!header) return undefined;
  let json: unknown;
  try {
    json = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(header), (c) => c.charCodeAt(0))));
  } catch {
    return undefined;
  }
  const parsed = principalSchema.safeParse(json);
  if (!parsed.success) return undefined;
  const { claims, name_typ: nameType } = parsed.data;

  const claim = (types: (string | undefined)[]) =>
    types.map((typ) => claims.find((c) => c.typ === typ)?.val.trim()).find((val) => !!val);
  const id = claim(idClaims);
  if (!id) return undefined;
  return {
    id,
    name: claim([nameType, ...nameClaims]) ?? id,
    groups: claims.filter((c) => c.typ === "groups").map((c) => c.val.trim()),
    groupOverage: claims.some((c) => overageClaims.has(c.typ)),
  };
}

export type EditorAccess = { ok: true } | { ok: false; reason: string };

/**
 * Only members of the editors Entra group may use /admin. Fails closed: without a configured group id, nobody is an
 * editor. The tenant is on Entra ID Free, so this check replaces enterprise-app group assignment.
 */
export function editorAccess(principal: Principal, editorsGroupId: string | undefined): EditorAccess {
  if (!editorsGroupId) return { ok: false, reason: "Admin access is not configured." };
  if (principal.groups.includes(editorsGroupId)) return { ok: true };
  if (principal.groupOverage) {
    return {
      ok: false,
      reason:
        "You are in too many Entra groups for your sign-in token to list them, so editor access can't be checked.",
    };
  }
  return { ok: false, reason: "You are not an editor. Ask to be added to the marketing-mcp-editors group." };
}
