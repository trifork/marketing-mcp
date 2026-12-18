import { z } from "zod";
import type { Brand, PhotoCategory } from "@/domain/brand";
import { renderTemplate } from "@/domain/template";
import { defineTool } from "@/tools/define-tool";

const categories = (brand: Brand) => Object.keys(brand.photos) as [PhotoCategory, ...PhotoCategory[]];

const rules = (brand: Brand) => renderTemplate(brand.content.imagery, brand);

function categoryList(brand: Brand, category: PhotoCategory): string {
  const { title, photos } = brand.photos[category];
  const rows = photos.map((p, i) => `| ${i + 1} | ${p.web} | ${p.full} |`);
  return `## ${title} (\`${category}\`)\n\n| # | Web size | Full size |\n| - | -------- | --------- |\n${rows.join("\n")}`;
}

const overview = (brand: Brand) => `${rules(brand)}

## Categories

Call this tool with \`category\` to get the photo links.

${categories(brand)
  .map((c) => `- \`${c}\`: ${brand.photos[c].title}, ${brand.photos[c].photos.length} photos`)
  .join("\n")}`;

export const imagery = defineTool({
  name: "get_trifork_imagery",
  icon: "camera",
  annotations: { readOnlyHint: true, openWorldHint: false },
  inputSchema: (brand) =>
    z.object({
      category: z.enum(categories(brand)).optional().describe("Photo category. Omit to list the categories."),
    }),
  render: (brand, { category }) => ({
    text: category ? `${rules(brand)}\n\n${categoryList(brand, category)}` : overview(brand),
  }),
});
