import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader, setResponseStatus } from "@tanstack/react-start/server";
import { z } from "zod";
import { readyBrandService } from "@/server/runtime.server";
import { DbUnavailableError } from "@/service/ports";
import { editorAccess, parsePrincipal, type User } from "@/service/principal";

/** Local dev has no Easy Auth in front; the production build drops this user entirely. */
const devUser = (): User | undefined => (import.meta.env.DEV ? { id: "dev-fake-user", name: "Dev User" } : undefined);

/** A signed-in member of the editors group (ADMIN_EDITORS_GROUP_ID), or the dev user. Sets 401/403 otherwise. */
function editor(): User {
  const principal = parsePrincipal(getRequestHeader("x-ms-client-principal"));
  if (!principal) {
    const dev = devUser();
    if (dev) return dev;
    setResponseStatus(401);
    throw new Error("Not signed in.");
  }
  const access = editorAccess(principal, process.env.ADMIN_EDITORS_GROUP_ID);
  if (!access.ok) {
    setResponseStatus(403);
    throw new Error(`Not authorized. ${access.reason}`);
  }
  return { id: principal.id, name: principal.name };
}

/**
 * Puts the signed-in editor (from Easy Auth's X-MS-CLIENT-PRINCIPAL) and the brand service on the context. Answers 401
 * without a valid principal, 403 for a user outside the editors group, and 503 until the brand is loaded or when a save gave up on an unavailable
 * database. Other failures become a generic 500; the details are logged on the server only.
 */
export const auth = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const user = editor();
  const service = readyBrandService();
  if (!service) {
    setResponseStatus(503);
    throw new Error("The brand is still loading. Try again shortly.");
  }
  try {
    return await next({ context: { user, service } });
  } catch (error) {
    const invalid = error instanceof z.ZodError;
    const unavailable = error instanceof DbUnavailableError;
    if (!invalid) console.error("Server function failed:", error);
    setResponseStatus(invalid ? 400 : unavailable ? 503 : 500);
    // No `cause`: the thrown error is serialised to the client, so it must not carry internals.
    // eslint-disable-next-line preserve-caught-error
    throw new Error(
      invalid
        ? "Invalid request."
        : unavailable
          ? "The database is waking up or unavailable. Nothing was saved; try again in a minute."
          : "The request failed. Try again later.",
    );
  }
});
