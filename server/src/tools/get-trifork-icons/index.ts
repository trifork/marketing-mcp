import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { colors, toolIcons } from "../../brand";
import icons from "../../brand/icons.json";

type Variant = keyof typeof icons;

const variantNotes: Record<Variant, string> = {
  dark: `Dark icons (ink 950 \`${colors.scales.ink["950"]}\`), for light backgrounds.`,
  light: "Light icons (white), for dark backgrounds.",
};

function iconList(variant: Variant): string {
  const rows = icons[variant].map((icon) => `| ${icon.name} | ${icon.style} | ${icon.url} |`);
  return `## ${variantNotes[variant]}\n\n| Icon | Style | URL |\n| ---- | ----- | --- |\n${rows.join("\n")}`;
}

const rules = `# Trifork icons

Use the official icons from brand.trifork.com. Link the SVG URL in an \`<img>\`, or fetch it and paste the markup inline.

## Styles

- **filled**: the 2022 set. Filled shapes on uneven canvases; set the height, not the width.
- **line**: the 2023 and later set. Line icons on a 40 × 40 canvas with a 1.8 px stroke and round caps.

You may mix icons from both styles in one design.

## Rules

- Ink 950 (\`${colors.scales.ink["950"]}\`) on light backgrounds, white on dark backgrounds. Never orange, never another colour.
- One icon per idea, used to signpost a section. Never as decoration, and never next to emoji.
- Sizes: 64–96 px on slides, 32 px in tables, 24 px in inline UI. Below 24 px, use text instead.
- Pair an icon with a short label or a sentence-case title, not both.
- Don't use icons from other libraries.`;

export function registerIcons(server: McpServer) {
  server.registerTool(
    "get_trifork_icons",
    {
      title: "Trifork Icons",
      description:
        "Trifork icon rules and the official dark and light icon SVG URLs on brand.trifork.com. Use when adding icons to Trifork slides, pages or posts.",
      inputSchema: z.object({
        variant: z
          .enum(["dark", "light"])
          .optional()
          .describe(
            "dark: ink 950 icons for light backgrounds; light: white icons for dark backgrounds. Omit for both.",
          ),
      }),
      icons: toolIcons("cards"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ variant }) => {
      const variants: Variant[] = variant ? [variant] : ["dark", "light"];
      return { content: [{ type: "text", text: [rules, ...variants.map(iconList)].join("\n\n") }] };
    },
  );
}
