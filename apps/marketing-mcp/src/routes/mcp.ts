import { createFileRoute } from "@tanstack/react-router";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server";
import { brandCache, notReady } from "@/server/runtime.server";
import { createServer } from "@/server/mcp-server.server";

export const Route = createFileRoute("/mcp")({
  server: {
    handlers: {
      ANY: async ({ request }) => {
        const snapshot = brandCache.get();
        if (!snapshot) return notReady();
        const mcpServer = createServer(snapshot.tools);
        const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
        await mcpServer.connect(transport);
        return transport.handleRequest(request);
      },
    },
  },
});
