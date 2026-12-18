import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader, setResponseStatus } from "@tanstack/react-start/server";
import { z } from "zod";
import { readyBrandService } from "@/runtime.server";
import { parsePrincipal, type User } from "@/service/principal";

/** Local dev has no Easy Auth in front; the production build drops this user entirely. */
const devUser = (): User | undefined => (import.meta.env.DEV ? { id: "dev-fake-user", name: "Dev User" } : undefined);

/**
 * Puts the signed-in editor (from Easy Auth's X-MS-CLIENT-PRINCIPAL) and the brand service on the context. Answers 401
 * without a valid principal and 503 until the brand is loaded. Other failures become a generic 500; the details are
 * logged on the server only.
 */
export const auth = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const user = parsePrincipal(getRequestHeader("x-ms-client-principal")) ?? devUser();
  if (!user) {
    setResponseStatus(401);
    throw new Error("Not signed in.");
  }
  const service = readyBrandService();
  if (!service) {
    setResponseStatus(503);
    throw new Error("The brand is still loading. Try again shortly.");
  }
  try {
    return await next({ context: { user, service } });
  } catch (error) {
    const invalid = error instanceof z.ZodError;
    if (!invalid) console.error("Server function failed:", error);
    setResponseStatus(invalid ? 400 : 500);
    // No `cause`: the thrown error is serialised to the client, so it must not carry internals.
    // eslint-disable-next-line preserve-caught-error
    throw new Error(invalid ? "Invalid request." : "The request failed. Try again later.");
  }
});
