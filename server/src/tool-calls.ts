import type { Client } from "@modelcontextprotocol/client";

type EnumProperty = { enum?: string[] };

/** One call without arguments, plus one call per enum value of each argument. Assumes every argument is an optional string enum. */
export async function argumentSets(client: Client, name: string): Promise<Record<string, string>[]> {
  const { tools } = await client.listTools();
  const tool = tools.find((t) => t.name === name);
  if (!tool) throw new Error(`Unknown tool: ${name}`);
  const properties = (tool.inputSchema.properties ?? {}) as Record<string, EnumProperty>;
  return [
    {},
    ...Object.entries(properties).flatMap(([key, prop]) => (prop.enum ?? []).map((value) => ({ [key]: value }))),
  ];
}
