import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server";
import { createGallery } from "./gallery";
import { createLinkChecker, extractBrandLinks } from "./health/links";
import { createServer } from "./server";
import { startTelemetry } from "./telemetry";

const shutdownTelemetry = startTelemetry();

const PORT = 8809;

const contentFiles = new Bun.Glob("{brand,tools}/**/*.{ts,md,json,html,css}");
const contentTexts = await Promise.all(
  Array.from(contentFiles.scanSync({ cwd: import.meta.dir, absolute: true }), (path) => Bun.file(path).text()),
);
const checkBrandLinks = createLinkChecker(extractBrandLinks(contentTexts));

const gallery = await createGallery();
const html = (body: string) => new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8" } });

const server = Bun.serve({
  port: PORT,
  routes: {
    "/": () => html(gallery.index),
    "/tools/:name": (req) => {
      const page = gallery.pages.get(req.params.name);
      return page ? html(page) : new Response("Not Found", { status: 404 });
    },
    "/mcp": async (req) => {
      const mcpServer = createServer();
      const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      await mcpServer.connect(transport);
      return transport.handleRequest(req);
    },
    "/health": () => Response.json({ status: "ok" }),
    "/health/links": async (req, server) => {
      // The check can outlast Bun's 10 s default idle timeout; checkLinks caps it at 60 s.
      server.timeout(req, 90);
      const report = await checkBrandLinks();
      return Response.json(report, { status: report.broken.length === 0 ? 200 : 503 });
    },
  },
  fetch: () => new Response("Not Found", { status: 404 }),
});

console.log(`Trifork Marketing MCP listening on ${server.url}mcp`);

process.once("SIGTERM", async () => {
  try {
    await server.stop();
    await Promise.race([shutdownTelemetry(), Bun.sleep(5_000)]);
  } finally {
    process.exit(0);
  }
});
