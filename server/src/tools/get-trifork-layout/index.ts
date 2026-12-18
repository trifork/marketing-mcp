import { layoutSchema, type Brand } from "@/domain/brand";
import { slideChrome, socialFormatsTable } from "@/domain/values";
import { defineTool } from "@/tools/define-tool";

function layoutMarkdown(brand: Brand): string {
  const { slide, radius, spacing, rules } = brand.layout;
  const chrome = slideChrome(brand);
  return `# Trifork layout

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
- Label: ${chrome.label}
- Page number: ${chrome.pageNumber}
- Logo: ${chrome.logo}
- Closing slides: ${slide.closing}

## Social post formats

${socialFormatsTable(brand)}

## Rules

${rules.map((r) => `- ${r}`).join("\n")}
`;
}

export const layout = defineTool({
  name: "get_trifork_layout",
  icon: "Comprehensive 2",
  annotations: { readOnlyHint: true, openWorldHint: false },
  outputSchema: layoutSchema,
  render: (brand) => ({ text: layoutMarkdown(brand), structuredContent: brand.layout }),
});
