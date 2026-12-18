import { z } from "zod";
import type { Brand, SlideLayout } from "@/domain/brand";
import { htmlDocument } from "@/domain/html-document";
import { renderTemplate } from "@/domain/template";
import { defineTool } from "@/tools/define-tool";

const layoutNames = (brand: Brand) => Object.keys(brand.slides.layouts) as [SlideLayout, ...SlideLayout[]];

const slideHtml = (brand: Brand, name: SlideLayout) =>
  htmlDocument(
    brand,
    renderTemplate(brand.slides.layouts[name].html, brand),
    renderTemplate(brand.slides.baseCss, brand),
  );

const rules = (brand: Brand) => renderTemplate(brand.content.slideRules, brand);

const overview = (brand: Brand) => `${renderTemplate(brand.content.slideTemplates, brand)}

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
