import { createFileRoute } from "@tanstack/react-router";
import { checkBrandLinks } from "@/runtime.server";

export const Route = createFileRoute("/health/links")({
  server: {
    handlers: {
      GET: async () => {
        const report = await checkBrandLinks();
        return Response.json(report, { status: report.broken.length === 0 ? 200 : 503 });
      },
    },
  },
});
