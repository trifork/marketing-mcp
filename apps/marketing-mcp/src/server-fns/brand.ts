import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { auth } from "@/server-fns/auth";

export const getBrand = createServerFn({ method: "GET" })
  .validator(z.undefined())
  .middleware([auth])
  .handler(({ context }) => context.service.get());

// Only the envelope is checked here, so brand rule failures come back from the service as field-path errors.
export const saveBrand = createServerFn({ method: "POST" })
  .validator(z.object({ brand: z.unknown() }))
  .middleware([auth])
  .handler(({ data, context }) => context.service.save(data.brand, context.user));
