import type { McpServer } from "@modelcontextprotocol/server";
import { toolIcons } from "../../brand";
import { tokensCss } from "../../brand/tokens-css";

const tokensMarkdown = `# Trifork design tokens

Paste this CSS into a \`<style>\` element (or a \`tokens.css\` file) in any HTML output. Use the \`--tf-*\` custom properties instead of hard-coded values, and the \`.tf-*\` classes for type roles.

\`\`\`css
${tokensCss}\`\`\`
`;

export function registerDesignTokens(server: McpServer) {
  server.registerTool(
    "get_trifork_design_tokens",
    {
      title: "Trifork Design Tokens",
      description:
        "Copy-paste CSS custom properties and type classes for Trifork colours, type, spacing and radii. Use when generating HTML or CSS for Trifork.",
      icons: toolIcons("stack"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: tokensMarkdown }] }),
  );
}
