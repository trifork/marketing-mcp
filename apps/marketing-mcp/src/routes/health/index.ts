import { createFileRoute } from "@tanstack/react-router";
import { brandCache, notReady } from "@/server/runtime.server";

export const Route = createFileRoute("/health/")({
  server: { handlers: { GET: () => (brandCache.get() ? Response.json({ status: "ok" }) : notReady()) } },
});
