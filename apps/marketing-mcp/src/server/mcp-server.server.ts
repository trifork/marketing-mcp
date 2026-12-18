import { McpServer } from "@modelcontextprotocol/server";
import pkg from "../../package.json";
import type { ToolOutput } from "@/tools/define-tool";
import { argsKey, type RenderedTool } from "@/tools/render-all";

const toResult = ({ text, structuredContent }: ToolOutput) => ({
  content: [{ type: "text" as const, text }],
  ...(structuredContent && { structuredContent }),
});

function output(tool: RenderedTool, args: Record<string, unknown>) {
  const found = tool.outputs.get(argsKey(args));
  if (!found) throw new Error(`No rendered output for ${tool.name} ${JSON.stringify(args)}`);
  return toResult(found);
}

/** An MCP server that answers tools/list and tools/call from already rendered tools; it renders nothing itself. */
export function createServer(rendered: RenderedTool[]): McpServer {
  const server = new McpServer(
    {
      name: "trifork-marketing-mcp",
      title: "Trifork Marketing MCP",
      version: pkg.version,
    },
    { openTelemetry: true },
  );

  for (const tool of rendered) {
    const config = {
      title: tool.title,
      description: tool.description,
      outputSchema: tool.outputSchema,
      icons: tool.icons,
      annotations: tool.annotations,
    };
    if (tool.inputSchema) {
      server.registerTool(tool.name, { ...config, inputSchema: tool.inputSchema }, async (args) => output(tool, args));
    } else {
      server.registerTool(tool.name, config, async () => output(tool, {}));
    }
  }

  return server;
}
