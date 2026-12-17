import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import pkg from "../../package.json";
import { createServer } from "../server";
import { argumentSets } from "../tool-calls";
import { indexPage, toolPage } from "./pages";
import { firstVisual, renderMarkdown } from "./render-markdown";
import { renderSpecimen } from "./specimens";

export type Gallery = { index: string; pages: Map<string, string> };

/** Renders every tool's output, for every argument set, by calling the MCP server like an agent would. */
export async function createGallery(): Promise<Gallery> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "trifork-marketing-gallery", version: pkg.version });
  await createServer().connect(serverTransport);
  await client.connect(clientTransport);

  try {
    const { tools } = await client.listTools();
    const pages = new Map<string, string>();
    const cards = [];
    for (const tool of tools) {
      const sections = [];
      let specimenVisual = "";
      let markdownVisual = "";
      for (const args of await argumentSets(client, tool.name)) {
        const result = await client.callTool({ name: tool.name, arguments: args });
        const text = (result.content as { type: string; text?: string }[])
          .flatMap((c) => (c.type === "text" && c.text ? [c.text] : []))
          .join("\n\n");
        const specimen = renderSpecimen(result.structuredContent);
        const html = renderMarkdown(text);
        specimenVisual ||= specimen;
        markdownVisual ||= firstVisual(html);
        sections.push({ args, html: specimen + html });
      }
      pages.set(tool.name, toolPage(tool, sections));
      cards.push({ ...tool, variants: sections.length, visual: specimenVisual || markdownVisual });
    }
    return { index: indexPage(cards), pages };
  } finally {
    await client.close();
  }
}
