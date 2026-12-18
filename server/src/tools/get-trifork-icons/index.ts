import { z } from "zod";
import type { Brand } from "@/domain/brand";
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

const rules = (brand: Brand) => `# Trifork icons

Use the official icons from brand.trifork.com. Link the SVG URL in an \`<img>\`, or fetch it and paste the markup inline.

## Styles

- **filled**: the 2022 set. Filled shapes on uneven canvases; set the height, not the width.
- **line**: the 2023 and later set. Line icons on a 40 × 40 canvas with a 1.8 px stroke and round caps.

You may mix icons from both styles in one design.

## Rules

- ${roleColor(brand, "text")} on light backgrounds, ${roleColor(brand, "text-on-dark")} on dark backgrounds. Never orange, never another colour.
- One icon per idea, used to signpost a section. Never as decoration, and never next to emoji.
- Sizes: 64–96 px on slides, 32 px in tables, 24 px in inline UI. Below 24 px, use text instead.
- Pair an icon with a short label or a sentence-case title, not both.
- Don't use icons from other libraries.`;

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
    return { text: [rules(brand), ...variants.map((v) => iconList(brand, v))].join("\n\n") };
  },
});
