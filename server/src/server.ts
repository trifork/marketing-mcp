import { McpServer } from "@modelcontextprotocol/server";
import pkg from "../package.json";
import type { Brand } from "./domain/brand";
import { renderTemplate } from "./domain/template";
import { toolIcons } from "./domain/values";
import type { ToolOutput } from "./tools/define-tool";
import { tools } from "./tools/registry";

const toResult = ({ text, structuredContent }: ToolOutput) => ({
  content: [{ type: "text" as const, text }],
  ...(structuredContent && { structuredContent }),
});

export function createServer(brand: Brand): McpServer {
  const server = new McpServer(
    {
      name: "trifork-marketing-mcp",
      title: "Trifork Marketing MCP",
      version: pkg.version,
    },
    { openTelemetry: true },
  );

  for (const tool of tools) {
    const text = brand.tools[tool.name];
    if (!text) throw new Error(`Brand has no title and description for tool: ${tool.name}`);
    const config = {
      title: text.title,
      description: renderTemplate(text.description, brand),
      outputSchema: tool.outputSchema,
      icons: toolIcons(brand, tool.icon),
      annotations: tool.annotations,
    };
    if (tool.inputSchema) {
      server.registerTool(tool.name, { ...config, inputSchema: tool.inputSchema(brand) }, async (args) =>
        toResult(tool.render(brand, args)),
      );
    } else {
      server.registerTool(tool.name, config, async () => toResult(tool.render(brand, {})));
    }
  }

  return server;
}
