import type { McpServer } from "@modelcontextprotocol/server";
import { toolIcons, typography, typographySchema } from "../../brand";

const typographyMarkdown = `# Trifork typography

Typeface: **${typography.family}** only. Load it from Google Fonts:

\`\`\`html
<link rel="stylesheet" href="${typography.googleFontsUrl}" />
\`\`\`

CSS font stack: \`font-family: ${typography.stack};\`

## Weights

| Weight | Name | Use |
| ------ | ---- | --- |
${typography.weights.map((w) => `| ${w.weight} | ${w.name} | ${w.use} |`).join("\n")}

## Type scale (1920 × 1080 slide canvas)

| Role | Size | Weight | Line height | Letter spacing | Use |
| ---- | ---- | ------ | ----------- | -------------- | --- |
${typography.scale.map((s) => `| ${s.role} | ${s.size} px | ${s.weight} | ${s.lineHeight} | ${s.letterSpacing} | ${s.use} |`).join("\n")}

For web pages and documents, scale the sizes down proportionally; keep weights and roles.

## Rules

${typography.rules.map((r) => `- ${r}`).join("\n")}
`;

export function registerTypography(server: McpServer) {
  server.registerTool(
    "get_trifork_typography",
    {
      title: "Trifork Typography",
      description:
        "Trifork's typeface (Poppins), allowed weights, type scale and capitalisation rules. Use before setting any text in Trifork-branded output.",
      outputSchema: typographySchema,
      icons: toolIcons("paper edit"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: typographyMarkdown }], structuredContent: typography }),
  );
}
