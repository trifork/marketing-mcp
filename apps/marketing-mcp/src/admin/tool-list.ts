import type { Brand } from "@/domain/brand";
import { renderTemplate } from "@/domain/template";
import { tools } from "@/tools/registry";

/** What an agent sees in tools/list: each tool's title and rendered description, as Markdown for the preview. */
export function toolListMarkdown(brand: Brand): string {
  return tools
    .map(({ name }) => {
      const text = brand.tools[name];
      let description: string;
      try {
        description = renderTemplate(text?.description ?? "", brand);
      } catch (error) {
        description = `**Can't render:** ${error instanceof Error ? error.message : String(error)}`;
      }
      return `## ${text?.title ?? name}\n\n\`${name}\`\n\n${description}`;
    })
    .join("\n\n");
}
