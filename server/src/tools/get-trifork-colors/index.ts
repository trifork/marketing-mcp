import type { McpServer } from "@modelcontextprotocol/server";
import { colors, colorsSchema, toolIcons } from "../../brand";

const steps = ["950", "900", "800", "700", "600", "500", "400", "300", "200", "100", "50"];
const cell = (value: string | undefined) => (value ? `\`${value}\`` : "—");

const colorsMarkdown = `# Trifork colours

Only the colours below and white \`${colors.white}\` are allowed. No green, no other tints, no gradients.
The official logo files keep their own colours.

| Step | Blue | Orange | Ink |
| ---- | ---- | ------ | --- |
${steps.map((s) => `| ${s} | ${cell(colors.scales.blue[s])} | ${cell(colors.scales.orange[s])} | ${cell(colors.scales.ink[s])} |`).join("\n")}

## Roles

| Role | Colour | Value | Use |
| ---- | ------ | ----- | --- |
${colors.roles.map((r) => `| ${r.name} | ${r.color} | \`${r.value}\` | ${r.use} |`).join("\n")}

## Rules

- Slides are never white. Use blue 100 (default), ink 950 (emphasis) or, rarely, orange 500.
- Orange is not an emphasis tool: never colour a word, phrase or full stop in a title or paragraph orange.
- Use orange sparingly: the label, one numeric callout or one primary button per page.
- Icons are ink 950 on light backgrounds and white on dark ones. Never orange.
- Text on light backgrounds is ink 950. Lower-contrast neutrals are only for captions, metadata and chrome.
`;

export function registerColors(server: McpServer) {
  server.registerTool(
    "get_trifork_colors",
    {
      title: "Trifork Colours",
      description:
        "Trifork's colour palette (blue, orange and ink scales), colour roles and usage rules. Use before choosing any colour for Trifork-branded output.",
      outputSchema: colorsSchema,
      icons: toolIcons("pie chart"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: colorsMarkdown }], structuredContent: colors }),
  );
}
