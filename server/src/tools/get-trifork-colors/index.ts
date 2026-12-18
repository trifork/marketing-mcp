import type { Brand } from "@/domain/brand";
import { resolvedColorsSchema } from "@/domain/brand";
import { paletteEntries, resolvedColors } from "@/domain/values";
import { defineTool } from "@/tools/define-tool";

const cell = (value: string | undefined) => (value ? `\`${value}\`` : "—");

function colorsMarkdown(brand: Brand): string {
  const colors = resolvedColors(brand);
  const steps = [...new Set(paletteEntries(colors).map(([, step]) => step))].sort((a, b) => Number(b) - Number(a));
  const scales = Object.keys(colors.scales) as (keyof typeof colors.scales)[];
  return `# Trifork colours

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
}

export const colors = defineTool({
  name: "get_trifork_colors",
  icon: "pie chart",
  annotations: { readOnlyHint: true, openWorldHint: false },
  outputSchema: resolvedColorsSchema,
  render: (brand) => ({ text: colorsMarkdown(brand), structuredContent: resolvedColors(brand) }),
});
