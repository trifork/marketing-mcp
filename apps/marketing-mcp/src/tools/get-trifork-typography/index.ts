import { typographySchema } from "@/domain/brand";
import { renderTemplate } from "@/domain/template";
import { defineTool } from "@/tools/define-tool";

export const typography = defineTool({
  name: "get_trifork_typography",
  icon: "paper edit",
  annotations: { readOnlyHint: true, openWorldHint: false },
  outputSchema: typographySchema,
  render: (brand) => ({ text: renderTemplate(brand.content.typography, brand), structuredContent: brand.typography }),
});
