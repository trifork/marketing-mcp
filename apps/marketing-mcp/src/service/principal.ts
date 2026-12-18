import { z } from "zod";

/** The signed-in editor, from Easy Auth's X-MS-CLIENT-PRINCIPAL header. */
export type User = { id: string; name: string };

const principalSchema = z.object({
  name_typ: z.string().optional(),
  claims: z.array(z.object({ typ: z.string(), val: z.string() })),
});

const idClaims = ["http://schemas.microsoft.com/identity/claims/objectidentifier", "oid"];
const nameClaims = ["name", "preferred_username", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"];

/**
 * Decodes an Easy Auth principal (base64 JSON with `claims: [{ typ, val }]` and `name_typ`) into the user.
 * Returns undefined for a missing, malformed or id-less principal.
 */
export function parsePrincipal(header: string | undefined): User | undefined {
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
  return { id, name: claim([nameType, ...nameClaims]) ?? id };
}
