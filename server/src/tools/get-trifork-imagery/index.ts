import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { layout, role, toolIcons } from "@/brand";
import photos from "@/brand/photos.json";

type Category = keyof typeof photos;

const categories = Object.keys(photos) as [Category, ...Category[]];

const rules = `# Trifork imagery

Use only real Trifork photography from brand.trifork.com: Trifork people, offices, events and engagements.

## Rules

- No stock photos of strangers, and no handshake clichés.
- Photos sit in containers with ${layout.radius.lg.value} px corners, or bleed full-slide.
- Text on a photo needs a flat ink 950 overlay: \`${role("overlay-slide")}\` on slides and \`${role("overlay-social")}\` on social posts. No gradients, no other tints.
- Use the web size in HTML and slides; use the full size only for print.
- Don't stretch, recolour or filter photos.`;

function categoryList(category: Category): string {
  const { title, photos: list } = photos[category];
  const rows = list.map((p, i) => `| ${i + 1} | ${p.web} | ${p.full} |`);
  return `## ${title} (\`${category}\`)\n\n| # | Web size | Full size |\n| - | -------- | --------- |\n${rows.join("\n")}`;
}

const overview = `${rules}

## Categories

Call this tool with \`category\` to get the photo links.

${categories.map((c) => `- \`${c}\`: ${photos[c].title}, ${photos[c].photos.length} photos`).join("\n")}`;

export function registerImagery(server: McpServer) {
  server.registerTool(
    "get_trifork_imagery",
    {
      title: "Trifork imagery",
      description:
        "Trifork photography rules and links to approved photos on brand.trifork.com, by category. Use when choosing photos for Trifork slides, pages or posts.",
      inputSchema: z.object({
        category: z.enum(categories).optional().describe("Photo category. Omit to list the categories."),
      }),
      icons: toolIcons("camera"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ category }) => ({
      content: [{ type: "text", text: category ? `${rules}\n\n${categoryList(category)}` : overview }],
    }),
  );
}
