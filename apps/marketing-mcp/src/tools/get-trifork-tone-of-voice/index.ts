import { renderTemplate } from "@/domain/template";
import { defineTool } from "@/tools/define-tool";

export const toneOfVoice = defineTool({
  name: "get_trifork_tone_of_voice",
  icon: "talk",
  annotations: { readOnlyHint: true, openWorldHint: false },
  render: (brand) => ({ text: renderTemplate(brand.content.toneOfVoice, brand) }),
});
