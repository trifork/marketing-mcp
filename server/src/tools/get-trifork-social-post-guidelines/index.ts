import type { McpServer } from "@modelcontextprotocol/server";
import { loadTemplate, toolIcons } from "@/brand";

const content = loadTemplate(new URL("./get-trifork-social-post-guidelines.md", import.meta.url));

export function registerSocialPostGuidelines(server: McpServer) {
  server.registerTool(
    "get_trifork_social_post_guidelines",
    {
      title: "Trifork social post guidelines",
      description:
        "Trifork LinkedIn post rules, formats, title sizes and ready-made HTML cards for events, quotes, stats, jobs, news and cases. Use when creating a Trifork social media post.",
      icons: toolIcons("Radio Connection"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: content }] }),
  );
}
