import type { McpServer } from "@modelcontextprotocol/server";
import { loadTemplate, toolIcons } from "../../brand";

const content = loadTemplate(new URL("./get-trifork-components.md", import.meta.url));

export function registerComponents(server: McpServer) {
  server.registerTool(
    "get_trifork_components",
    {
      title: "Trifork Components",
      description:
        "Ready-to-paste HTML snippets for Trifork buttons, tags, labels, callouts, cards, quotes, photo overlays and slide chrome. Use when building Trifork-branded HTML.",
      icons: toolIcons("build"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: content }] }),
  );
}
