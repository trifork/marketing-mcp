import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server";
import { createServer } from "./server";

const PORT = 8809;

const server = Bun.serve({
  port: PORT,
  routes: {
    "/mcp": async (req) => {
      const mcpServer = createServer();
      const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      await mcpServer.connect(transport);
      return transport.handleRequest(req);
    },
  },
  fetch: () => new Response("Not Found", { status: 404 }),
});

console.log(`Trifork Marketing MCP listening on ${server.url}mcp`);
