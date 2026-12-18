import { z } from "zod";
import type { Brand } from "@/domain/brand";
import { renderTemplate } from "@/domain/template";
import { roleColor } from "@/domain/values";
import { defineTool } from "@/tools/define-tool";

type Variant = keyof Brand["icons"];

const variantNotes = (brand: Brand): Record<Variant, string> => ({
  dark: `Dark icons (${roleColor(brand, "text")}), for light backgrounds.`,
  light: "Light icons (white), for dark backgrounds.",
});

function iconList(brand: Brand, variant: Variant): string {
  const rows = brand.icons[variant].map((icon) => `| ${icon.name} | ${icon.style} | ${icon.url} |`);
  return `## ${variantNotes(brand)[variant]}\n\n| Icon | Style | URL |\n| ---- | ----- | --- |\n${rows.join("\n")}`;
}

export const icons = defineTool({
  name: "get_trifork_icons",
  icon: "bulb",
  annotations: { readOnlyHint: true, openWorldHint: false },
  inputSchema: () =>
    z.object({
      variant: z
        .enum(["dark", "light"])
        .optional()
        .describe("dark: ink 950 icons for light backgrounds; light: white icons for dark backgrounds. Omit for both."),
    }),
  render: (brand, { variant }) => {
    const variants: Variant[] = variant ? [variant] : ["dark", "light"];
    return {
      text: [renderTemplate(brand.content.icons, brand), ...variants.map((v) => iconList(brand, v))].join("\n\n"),
    };
  },
});
