import { joinSections } from "@/domain/sections";
import { renderTemplate } from "@/domain/template";
import { defineTool } from "@/tools/define-tool";

export const components = defineTool({
  name: "get_trifork_components",
  icon: "browser",
  annotations: { readOnlyHint: true, openWorldHint: false },
  render: (brand) => ({ text: renderTemplate(joinSections(brand.content.components), brand) }),
});
