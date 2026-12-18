import { renderTemplate } from "@/domain/template";
import { defineTool } from "@/tools/define-tool";

export const designTokens = defineTool({
  name: "get_trifork_design_tokens",
  icon: "stack",
  annotations: { readOnlyHint: true, openWorldHint: false },
  render: (brand) => ({ text: renderTemplate(brand.content.designTokens, brand) }),
});
