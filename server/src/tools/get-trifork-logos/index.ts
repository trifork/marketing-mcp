import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { layout, readLogo, roleColor, slideChrome, toolIcons, triforkLogo } from "@/brand";
import logos from "@/brand/logos.json";

type Variant = { label: string; svg: string };

const standardVariants = (id: string) => [
  { label: "Positive (light backgrounds)", file: `${id}-positive.svg` },
  { label: "Negative (dark backgrounds)", file: `${id}-negative.svg` },
];

const svgCompanies: Record<string, { name: string; variants: Variant[] }> = Object.fromEntries(
  Object.entries(logos.svg).map(([id, company]) => [
    id,
    {
      name: company.name,
      variants: ("variants" in company ? company.variants : standardVariants(id)).map((v) => ({
        label: v.label,
        svg: readLogo(v.file),
      })),
    },
  ]),
);

const companyIds = Object.keys(svgCompanies) as [string, ...string[]];

const svgBlock = (label: string, svg: string) => `### ${label}\n\n\`\`\`svg\n${svg}\n\`\`\``;

const overview = `# Trifork logos

Paste the SVG markup inline into HTML. Don't redraw, recolour, stretch or add effects to the logo.

## Rules

- Positive logo (black wordmark, orange dot) on light backgrounds; negative logo (white wordmark, orange dot) on ink 950, orange 500 and photos under the overlay.
- The orange dot is always ${roleColor("accent")}.
- On slides: ${slideChrome.logo} That is about 1% of the ${layout.slide.width} px slide width.
- Social posts don't need the logo by default; LinkedIn already shows the company avatar.

${svgBlock("Trifork positive (light backgrounds)", triforkLogo.positive)}

${svgBlock("Trifork negative (dark backgrounds)", triforkLogo.negative)}

## Group companies

Call this tool with \`company\` to get the inline SVGs for: ${companyIds.map((id) => `\`${id}\` (${svgCompanies[id]?.name})`).join(", ")}.

These have no SVG on brand.trifork.com; use the PNG links:

${logos.png.map((c) => `- ${c.name}: ${c.links.join(", ")}`).join("\n")}
`;

function companyMarkdown(id: string): string {
  const company = svgCompanies[id];
  if (!company) throw new Error(`Unknown company: ${id}`);
  return `# ${company.name} logo\n\nPaste the SVG markup inline into HTML. Don't redraw, recolour or stretch it.\n\n${company.variants
    .map((v) => svgBlock(v.label, v.svg))
    .join("\n\n")}\n`;
}

export function registerLogos(server: McpServer) {
  server.registerTool(
    "get_trifork_logos",
    {
      title: "Trifork logos",
      description:
        "Trifork logos as inline SVG with usage rules, plus group company logos. Use when placing a Trifork or group company logo in HTML, slides or documents.",
      inputSchema: z.object({
        company: z
          .enum(companyIds)
          .optional()
          .describe("Group company whose SVG logos to return. Omit for the Trifork logos and the company list."),
      }),
      icons: toolIcons("Small Office Double Building"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ company }) => ({ content: [{ type: "text", text: company ? companyMarkdown(company) : overview }] }),
  );
}
