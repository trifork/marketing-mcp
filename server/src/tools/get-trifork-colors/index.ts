import type { McpServer } from "@modelcontextprotocol/server";
import { colors, colorsSchema, paletteEntries, toolIcons } from "@/brand";

const steps = [...new Set(paletteEntries.map(([, step]) => step))].sort((a, b) => Number(b) - Number(a));
const scales = Object.keys(colors.scales) as (keyof typeof colors.scales)[];
const cell = (value: string | undefined) => (value ? `\`${value}\`` : "—");

const colorsMarkdown = `# Trifork colours

Only the colours below and white \`${colors.white}\` are allowed. No green, no other tints, no gradients.
The official logo files keep their own colours.

| Step | ${scales.map((name) => name.charAt(0).toUpperCase() + name.slice(1)).join(" | ")} |
| ---- | ${scales.map((name) => "-".repeat(name.length)).join(" | ")} |
${steps.map((s) => `| ${s} | ${scales.map((name) => cell(colors.scales[name][s])).join(" | ")} |`).join("\n")}

## Roles

| Role | Colour | Value | Use |
| ---- | ------ | ----- | --- |
${colors.roles.map((r) => `| ${r.name} | ${r.color} | \`${r.value}\` | ${r.use} |`).join("\n")}

## Rules

${colors.rules.map((r) => `- ${r}`).join("\n")}
`;

export function registerColors(server: McpServer) {
  server.registerTool(
    "get_trifork_colors",
    {
      title: "Trifork colours",
      description:
        "Trifork's colour palette (blue, orange and ink scales), colour roles and usage rules. Use before choosing any colour for Trifork-branded output.",
      outputSchema: colorsSchema,
      icons: toolIcons("pie chart"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: colorsMarkdown }], structuredContent: colors }),
  );
}
