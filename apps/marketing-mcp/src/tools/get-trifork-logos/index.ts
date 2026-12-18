import { z } from "zod";
import type { Brand } from "@/domain/brand";
import { roleColor, slideChrome } from "@/domain/values";
import { defineTool } from "@/tools/define-tool";

const companyIds = (brand: Brand) => Object.keys(brand.logos.companies) as [string, ...string[]];

const svgBlock = (label: string, svg: string) => `### ${label}\n\n\`\`\`svg\n${svg}\n\`\`\``;

const overview = (brand: Brand) => `# Trifork logos

Paste the SVG markup inline into HTML. Don't redraw, recolour, stretch or add effects to the logo.

## Rules

- Positive logo (black wordmark, orange dot) on light backgrounds; negative logo (white wordmark, orange dot) on ink 950, orange 500 and photos under the overlay.
- The orange dot is always ${roleColor(brand, "accent")}.
- On slides: ${slideChrome(brand).logo} That is about 1% of the ${brand.layout.slide.width} px slide width.
- Social posts don't need the logo by default; LinkedIn already shows the company avatar.

${svgBlock("Trifork positive (light backgrounds)", brand.logos.trifork.positive)}

${svgBlock("Trifork negative (dark backgrounds)", brand.logos.trifork.negative)}

## Group companies

Call this tool with \`company\` to get the inline SVGs for: ${companyIds(brand)
  .map((id) => `\`${id}\` (${brand.logos.companies[id]?.name})`)
  .join(", ")}.

These have no SVG on brand.trifork.com; use the PNG links:

${brand.logos.png.map((c) => `- ${c.name}: ${c.links.join(", ")}`).join("\n")}
`;

function companyMarkdown(brand: Brand, id: string): string {
  const company = brand.logos.companies[id];
  if (!company) throw new Error(`Unknown company: ${id}`);
  return `# ${company.name} logo\n\nPaste the SVG markup inline into HTML. Don't redraw, recolour or stretch it.\n\n${company.variants
    .map((v) => svgBlock(v.label, v.svg))
    .join("\n\n")}\n`;
}

export const logos = defineTool({
  name: "get_trifork_logos",
  icon: "Small Office Double Building",
  annotations: { readOnlyHint: true, openWorldHint: false },
  inputSchema: (brand) =>
    z.object({
      company: z
        .enum(companyIds(brand))
        .optional()
        .describe("Group company whose SVG logos to return. Omit for the Trifork logos and the company list."),
    }),
  render: (brand, { company }) => ({ text: company ? companyMarkdown(brand, company) : overview(brand) }),
});
