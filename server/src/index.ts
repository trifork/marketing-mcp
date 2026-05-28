import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TtlCache } from "./lib/cache";
import { createLogger } from "./lib/logger";
import { BrandGuidelinesService, downloadPdf, compressPdf } from "./services/brand-guidelines";
import { executeCapabilityV1CapabilitiesCapabilityIdExecutionsPost } from "./corax/lib/sdk.gen";
import "./corax/setup";

const log = createLogger("server");

const PORT = 8809;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const cache = new TtlCache<string>(CACHE_TTL_MS);

const brandService = new BrandGuidelinesService({
  cache,
  capabilityId: process.env.EXTRACTION_CAPABILITY_ID!,
  pdfUrl: process.env.DESIGN_GUIDE_PDF_URL!,
  executeCapability: executeCapabilityV1CapabilitiesCapabilityIdExecutionsPost,
  fetchPdf: downloadPdf,
  compressPdf,
});

function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "trifork-brand-guidelines",
    version: "1.0.0",
  });

  server.registerResource(
    "design-guide",
    "brand://design-guide.md",
    {
      title: "Trifork Design Guide (CVI)",
      description:
        "The full Trifork brand design guidelines extracted from the official Design Guide PDF. Contains logo usage, colors, typography, and visual identity rules.",
      mimeType: "text/markdown",
    },
    async (uri) => {
      log.info("Resource requested: design-guide");
      try {
        const guidelines = await brandService.getGuidelines();
        log.info("Resource served: design-guide");
        return {
          contents: [{ uri: uri.href, mimeType: "text/markdown", text: guidelines }],
        };
      } catch (err) {
        log.error("Resource failed: design-guide", { error: String(err) });
        throw err;
      }
    },
  );

  server.registerTool(
    "get_brand_guidelines",
    {
      title: "Get Trifork Brand Guidelines",
      description:
        "Retrieve the Trifork brand design guidelines (CVI). Use this tool when you need to consult Trifork's visual identity rules including logo usage, color palette, typography, and design principles.",
    },
    async () => {
      log.info("Tool called: get_brand_guidelines");
      try {
        const guidelines = await brandService.getGuidelines();
        log.info("Tool completed: get_brand_guidelines");
        return {
          content: [{ type: "text" as const, text: guidelines }],
        };
      } catch (err) {
        log.error("Tool failed: get_brand_guidelines", { error: String(err) });
        throw err;
      }
    },
  );

  return server;
}

function authenticate(req: IncomingMessage): boolean {
  const apiKey = req.headers["x-api-key"];
  if (typeof apiKey !== "string" || apiKey.length === 0) {
    log.warn("Auth rejected: missing X-API-Key header");
    return false;
  }
  if (apiKey !== process.env.MCP_API_KEY) {
    log.warn("Auth rejected: invalid API key");
    return false;
  }
  return true;
}

createServer(async (req: IncomingMessage, res: ServerResponse) => {
  log.info("Request received", { method: req.method, url: req.url });

  if (!authenticate(req)) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Unauthorized" }));
    return;
  }

  try {
    const server = createMcpServer();
    const transport = new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch (err) {
    log.error("Unhandled error processing request", { error: String(err) });
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Internal Server Error" }));
    }
  }
}).listen(PORT, () => {
  const envStatus = {
    DESIGN_GUIDE_PDF_URL: !!process.env.DESIGN_GUIDE_PDF_URL,
    EXTRACTION_CAPABILITY_ID: !!process.env.EXTRACTION_CAPABILITY_ID,
    CORAX_BASE_URL: !!process.env.CORAX_BASE_URL,
    CORAX_API_KEY: !!process.env.CORAX_API_KEY,
    MCP_API_KEY: !!process.env.MCP_API_KEY,
  };
  log.info(`Listening on port ${PORT}`, { envStatus });
});
