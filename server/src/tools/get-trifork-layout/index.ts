import type { McpServer } from "@modelcontextprotocol/server";
import { layout, layoutSchema } from "../../brand";

const { slide, radius, spacing, social } = layout;

const layoutMarkdown = `# Trifork layout

## Spacing

Base unit ${spacing.unit} px. Scale: ${spacing.scale.map((s) => `${s}`).join(", ")} px.

## Corner radius

${Object.entries(radius)
  .map(([name, r]) => `- ${name === "pill" ? `Pill (${r.value} px)` : `${r.value} px`}: ${r.use}`)
  .join("\n")}

## Slides

- Canvas: ${slide.width} × ${slide.height} px.
- Margin: ${slide.margin} px on every side.
- Grid: ${slide.columns} columns, ${slide.gutter} px gutters.
- At least ${slide.titleGap} px between the title and the next element; most layouts use 48 px or more.
- Label: ${slide.label}
- Page number: ${slide.pageNumber}
- Logo: ${slide.logo}
- Closing slides have no page number or label.

## Social post formats

| Format | Ratio | Size | Padding | Use |
| ------ | ----- | ---- | ------- | --- |
${social.formats.map((f) => `| ${f.name} | ${f.ratio} | ${f.width} × ${f.height} px | ${f.padding} px | ${f.use} |`).join("\n")}

## Rules

${layout.rules.map((r) => `- ${r}`).join("\n")}
`;

export function registerLayout(server: McpServer) {
  server.registerTool(
    "get_trifork_layout",
    {
      title: "Trifork Layout",
      description:
        "Trifork's spacing scale, grid, corner radii, slide canvas and social post formats. Use when laying out slides, pages or social posts.",
      outputSchema: layoutSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: layoutMarkdown }], structuredContent: layout }),
  );
}
