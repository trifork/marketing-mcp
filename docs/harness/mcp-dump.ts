// Dumps tools/list and one tools/call per argument set (no args, plus each enum value) from a running MCP server.
// Usage, from the app folder (needs its node_modules):
// MCP_URL=http://localhost:8809/mcp MCP_OUT=/tmp/opencode/dump.json bun -e "$(cat "$(git rev-parse --show-toplevel)/docs/harness/mcp-dump.ts")"
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

const client = new Client({ name: "e2e-dump", version: "0" });
await client.connect(new StreamableHTTPClientTransport(new URL(process.env.MCP_URL ?? "http://localhost:8809/mcp")));

const { tools } = await client.listTools();
const calls: Record<string, unknown> = {};
for (const tool of tools) {
  const properties = (tool.inputSchema.properties ?? {}) as Record<string, { enum?: string[] }>;
  const argumentSets = [
    {},
    ...Object.entries(properties).flatMap(([key, prop]) => (prop.enum ?? []).map((value) => ({ [key]: value }))),
  ];
  for (const args of argumentSets) {
    calls[`${tool.name} ${JSON.stringify(args)}`] = await client.callTool({ name: tool.name, arguments: args });
  }
}
await client.close();
await Bun.write(process.env.MCP_OUT ?? "/dev/stdout", JSON.stringify({ tools, calls }, null, 2));
