import { z } from "zod";
import type { Brand, SlideLayout } from "@/domain/brand";
import { htmlDocument } from "@/domain/html-document";
import { renderTemplate } from "@/domain/template";
import { roleColor, slideChrome, typeRole } from "@/domain/values";
import { defineTool } from "@/tools/define-tool";

const layoutNames = (brand: Brand) => Object.keys(brand.slides.layouts) as [SlideLayout, ...SlideLayout[]];

const slideHtml = (brand: Brand, name: SlideLayout) =>
  htmlDocument(
    brand,
    renderTemplate(brand.slides.layouts[name].html, brand),
    renderTemplate(brand.slides.baseCss, brand),
  );

function rules(brand: Brand): string {
  const { slide } = brand.layout;
  const chrome = slideChrome(brand);
  const title = typeRole(brand, "h1");
  return `## Slide rules

- Canvas ${slide.width} × ${slide.height} px, ${slide.margin} px margin on every side.
- Backgrounds: ${roleColor(brand, "slide-light")} (default) or ${roleColor(brand, "slide-dark")} (emphasis); rarely ${roleColor(brand, "slide-accent")} with white text. Never white.
- Label: ${chrome.label} Page number and deck name: ${chrome.pageNumber} Logo: ${chrome.logo}
- Closing slides: ${slide.closing}
- Titles about ${title.size} px ${brand.typography.family} Regular in sentence case; long titles may go smaller. At least ${slide.titleGap} px below a title.
- Photos under text get a flat ${roleColor(brand, "overlay-slide")} overlay.
- Cards are ${roleColor(brand, "card-light")} on light slides and ${roleColor(brand, "card-dark")} on dark slides.
- Separator lines: ${roleColor(brand, "rule-light")} on light slides, ${roleColor(brand, "rule-dark")} on dark slides. No line across the top of a column row.
- Replace the example copy and photos; keep the structure and values.`;
}

const overview = (brand: Brand) => `# Trifork slide templates

Call this tool with \`layout\` to get a complete, self-contained HTML slide.

| Layout | Description |
| ------ | ----------- |
${layoutNames(brand)
  .map((name) => `| \`${name}\` | ${brand.slides.layouts[name].description} |`)
  .join("\n")}

${rules(brand)}
`;

export const slideTemplate = defineTool({
  name: "get_trifork_slide_template",
  icon: "Analytics Board Graph Line",
  annotations: { readOnlyHint: true, openWorldHint: false },
  inputSchema: (brand) =>
    z.object({
      layout: z.enum(layoutNames(brand)).optional().describe("Slide layout to return. Omit to list the layouts."),
    }),
  render: (brand, { layout }) => ({
    text: layout
      ? `# Slide layout: ${layout}\n\n${brand.slides.layouts[layout].description}\n\n\`\`\`html\n${slideHtml(brand, layout)}\n\`\`\`\n\n${rules(brand)}\n`
      : overview(brand),
  }),
});
