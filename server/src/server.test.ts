import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import pkg from "../package.json";
import { createServer } from "./server";

const expectedTools = [
  "get_trifork_tone_of_voice",
  "get_trifork_colors",
  "get_trifork_typography",
  "get_trifork_layout",
  "get_trifork_design_tokens",
  "get_trifork_logos",
  "get_trifork_icons",
  "get_trifork_imagery",
  "get_trifork_components",
  "get_trifork_slide_template",
  "get_trifork_social_post_guidelines",
];

let client: Client;

beforeAll(async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: "test-client", version: "1.0.0" });
  await createServer().connect(serverTransport);
  await client.connect(clientTransport);
});

afterAll(() => client.close());

describe("createServer", () => {
  it("identifies as Trifork Marketing MCP", () => {
    expect(client.getServerVersion()).toMatchObject({
      name: "trifork-marketing-mcp",
      title: "Trifork Marketing MCP",
      version: pkg.version,
    });
  });

  it("lists every tool", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([...expectedTools].sort());
  });
});

type EnumProperty = { enum?: string[] };

it("accepts group company names in any case", async () => {
  const result = await client.callTool({ name: "get_trifork_logos", arguments: { company: "Netic" } });
  expect(result.isError).toBeFalsy();
  expect(JSON.stringify(result.content)).toContain("# Netic logo");
});

/** One call without arguments, plus one call per enum value of each optional argument. */
async function argumentSets(name: string): Promise<Record<string, string>[]> {
  const { tools } = await client.listTools();
  const tool = tools.find((t) => t.name === name);
  const properties = (tool?.inputSchema.properties ?? {}) as Record<string, EnumProperty>;
  return [
    {},
    ...Object.entries(properties).flatMap(([key, prop]) => (prop.enum ?? []).map((value) => ({ [key]: value }))),
  ];
}

describe.each(expectedTools)("%s", (name) => {
  it("is read-only", async () => {
    const { tools } = await client.listTools();
    expect(tools.find((t) => t.name === name)?.annotations?.readOnlyHint).toBe(true);
  });

  it("returns non-empty text with every template placeholder resolved", async () => {
    for (const args of await argumentSets(name)) {
      const result = await client.callTool({ name, arguments: args });
      const [first] = result.content as { type: string; text: string }[];

      expect(result.isError).toBeFalsy();
      expect(first?.type).toBe("text");
      expect(first?.text.trim().length).toBeGreaterThan(0);
      expect(first?.text).not.toMatch(/\{\{.*?\}\}/);
    }
  });

  it("returns structured content when it declares an output schema", async () => {
    const { tools } = await client.listTools();
    if (!tools.find((t) => t.name === name)?.outputSchema) return;

    // The client validates structuredContent against the tool's outputSchema.
    const result = await client.callTool({ name, arguments: {} });
    expect(result.structuredContent).toBeDefined();
  });
});
