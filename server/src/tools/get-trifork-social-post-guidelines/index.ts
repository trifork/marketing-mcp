import { joinSections } from "@/domain/sections";
import { renderTemplate } from "@/domain/template";
import { defineTool } from "@/tools/define-tool";

export const socialPostGuidelines = defineTool({
  name: "get_trifork_social_post_guidelines",
  icon: "Radio Connection",
  annotations: { readOnlyHint: true, openWorldHint: false },
  render: (brand) => ({ text: renderTemplate(joinSections(brand.content.socialPostGuidelines), brand) }),
});
