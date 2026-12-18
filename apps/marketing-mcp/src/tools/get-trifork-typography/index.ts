import { typographySchema, type Brand } from "@/domain/brand";
import { defineTool } from "@/tools/define-tool";

const typographyMarkdown = ({ typography, layout: { slide } }: Brand) => `# Trifork typography

Typeface: **${typography.family}** only. Load it from Google Fonts:

\`\`\`html
<link rel="stylesheet" href="${typography.googleFontsUrl}" />
\`\`\`

CSS font stack: \`font-family: ${typography.stack};\`

## Weights

| Weight | Name | Use |
| ------ | ---- | --- |
${typography.weights.map((w) => `| ${w.weight} | ${w.name} | ${w.use} |`).join("\n")}

## Type scale (${slide.width} × ${slide.height} slide canvas)

| Role | Size | Weight | Line height | Letter spacing | Use |
| ---- | ---- | ------ | ----------- | -------------- | --- |
${typography.scale.map((s) => `| ${s.role} | ${s.size} px | ${s.weight} | ${s.lineHeight} | ${s.letterSpacing} | ${s.use} |`).join("\n")}

For web pages and documents, scale the sizes down proportionally; keep weights and roles.

## Rules

${typography.rules.map((r) => `- ${r}`).join("\n")}
`;

export const typography = defineTool({
  name: "get_trifork_typography",
  icon: "paper edit",
  annotations: { readOnlyHint: true, openWorldHint: false },
  outputSchema: typographySchema,
  render: (brand) => ({ text: typographyMarkdown(brand), structuredContent: brand.typography }),
});
