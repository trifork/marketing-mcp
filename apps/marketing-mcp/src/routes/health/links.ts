import { createFileRoute } from "@tanstack/react-router";
import { brandCache, notReady } from "@/server/runtime.server";

export const Route = createFileRoute("/health/links")({
  server: {
    handlers: {
      GET: async () => {
        const snapshot = brandCache.get();
        if (!snapshot) return notReady();
        const report = await snapshot.checkLinks();
        return Response.json(report, { status: report.broken.length === 0 ? 200 : 503 });
      },
    },
  },
});
