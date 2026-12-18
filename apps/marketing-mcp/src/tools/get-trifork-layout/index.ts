import { layoutSchema } from "@/domain/brand";
import { renderTemplate } from "@/domain/template";
import { defineTool } from "@/tools/define-tool";

export const layout = defineTool({
  name: "get_trifork_layout",
  icon: "Comprehensive 2",
  annotations: { readOnlyHint: true, openWorldHint: false },
  outputSchema: layoutSchema,
  render: (brand) => ({ text: renderTemplate(brand.content.layout, brand), structuredContent: brand.layout }),
});
