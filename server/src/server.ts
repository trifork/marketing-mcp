import { McpServer } from "@modelcontextprotocol/server";
import pkg from "../package.json";

export function createServer(): McpServer {
  return new McpServer({
    name: "trifork-marketing-mcp",
    title: "Trifork Marketing MCP",
    version: pkg.version,
  });
}
