import { resolvedColorsSchema } from "@/domain/brand";
import { renderTemplate } from "@/domain/template";
import { resolvedColors } from "@/domain/values";
import { defineTool } from "@/tools/define-tool";

export const colors = defineTool({
  name: "get_trifork_colors",
  icon: "pie chart",
  annotations: { readOnlyHint: true, openWorldHint: false },
  outputSchema: resolvedColorsSchema,
  render: (brand) => ({
    text: renderTemplate(brand.content.colors, brand),
    structuredContent: resolvedColors(brand),
  }),
});
