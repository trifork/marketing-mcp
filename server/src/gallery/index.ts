import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import pkg from "../../package.json";
import type { Brand } from "@/domain/brand";
import { createServer } from "@/server";
import { argumentSets } from "@/tool-calls";
import { indexPage, toolPage } from "./pages";
import { renderMarkdown } from "./render-markdown";
import { renderSpecimen } from "./specimens";

export type Gallery = { index: string; pages: Map<string, string> };

/** Renders every tool's output, for every argument set, by calling the MCP server like an agent would. */
export async function createGallery(brand: Brand): Promise<Gallery> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "trifork-marketing-gallery", version: pkg.version });
  await createServer(brand).connect(serverTransport);
  await client.connect(clientTransport);

  try {
    const { tools } = await client.listTools();
    const pages = new Map<string, string>();
    const cards = [];
    for (const tool of tools) {
      const sections = [];
      for (const args of await argumentSets(client, tool.name)) {
        const result = await client.callTool({ name: tool.name, arguments: args });
        const text = (result.content as { type: string; text?: string }[])
          .flatMap((c) => (c.type === "text" && c.text ? [c.text] : []))
          .join("\n\n");
        const specimen = renderSpecimen(result.structuredContent);
        const html = renderMarkdown(text, brand);
        sections.push({ args, html: specimen + html });
      }
      pages.set(tool.name, toolPage(brand, tool, sections));
      cards.push({ ...tool, variants: sections.length });
    }
    return { index: indexPage(brand, cards), pages };
  } finally {
    await client.close();
  }
}
