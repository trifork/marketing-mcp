import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { readLogo, triforkLogo } from "../../brand";

type Variant = { label: string; svg: string };

const svgCompanies: Record<string, { name: string; variants: Variant[] }> = {
  "team-trifork": {
    name: "Team Trifork",
    variants: [
      { label: "Positive (light backgrounds)", svg: readLogo("team-trifork-positive.svg") },
      { label: "Negative (dark backgrounds)", svg: readLogo("team-trifork-negative.svg") },
    ],
  },
  strongminds: {
    name: "Strongminds",
    variants: [
      { label: "Positive (light backgrounds)", svg: readLogo("strongminds-positive.svg") },
      { label: "Negative (dark backgrounds)", svg: readLogo("strongminds-negative.svg") },
    ],
  },
  vilea: {
    name: "Vilea",
    variants: [
      { label: "Positive (light backgrounds)", svg: readLogo("vilea-positive.svg") },
      { label: "Negative (dark backgrounds)", svg: readLogo("vilea-negative.svg") },
    ],
  },
  corax: {
    name: "Corax",
    variants: [
      { label: "Positive, horizontal (light backgrounds)", svg: readLogo("corax-positive.svg") },
      { label: "Negative, horizontal (dark backgrounds)", svg: readLogo("corax-negative.svg") },
      { label: "Positive, on a white box", svg: readLogo("corax-logo-on-white-background.svg") },
    ],
  },
  netic: {
    name: "Netic",
    variants: [
      { label: "Positive (light backgrounds)", svg: readLogo("netic-positive.svg") },
      { label: "Negative (dark backgrounds)", svg: readLogo("netic-negative.svg") },
    ],
  },
  hibeam: {
    name: "HiBeam",
    variants: [{ label: "Positive, on a white box", svg: readLogo("hibeam-positive.svg") }],
  },
};

const pngCompanies = [
  {
    name: "Duckwise",
    links: [
      "https://brand.trifork.com/wp-content/uploads/2022/09/Duckwise-Logo-Black.png",
      "https://brand.trifork.com/wp-content/uploads/2022/09/Duckwise-Logo-White.png",
    ],
  },
  {
    name: "Erlang Solutions",
    links: [
      "https://brand.trifork.com/wp-content/uploads/2022/09/Erlang-Solutions-Logo_Erlang-Solutions-Logo-Black.png",
      "https://brand.trifork.com/wp-content/uploads/2022/09/Erlang-Solutions-Logo_Erlang-Solutions-Logo-White.png",
    ],
  },
  { name: "GOTO", links: ["https://brand.trifork.com/wp-content/uploads/2022/09/logo-GOTO-neg.png"] },
  {
    name: "Testhuset",
    links: [
      "https://brand.trifork.com/wp-content/uploads/2022/09/Horsontal_logo.png",
      "https://brand.trifork.com/wp-content/uploads/2022/09/Kvadratisk_Logo.png",
    ],
  },
  { name: "Trifork Security", links: ["https://brand.trifork.com/wp-content/uploads/2022/09/ts-logo-rgb.png"] },
];

const companyIds = Object.keys(svgCompanies) as [string, ...string[]];

const svgBlock = (label: string, svg: string) => `### ${label}\n\n\`\`\`svg\n${svg}\n\`\`\``;

const overview = `# Trifork logos

Paste the SVG markup inline into HTML. Don't redraw, recolour, stretch or add effects to the logo.

## Rules

- Positive logo (black wordmark, orange dot) on light backgrounds; negative logo (white wordmark, orange dot) on ink 950, orange 500 and photos under the overlay.
- The orange dot is always orange \`#FF6600\`.
- On slides, the logo sits bottom-right at the 80 px margin, about 19 px high (1% of the slide width).
- Social posts don't need the logo by default; LinkedIn already shows the company avatar.

${svgBlock("Trifork positive (light backgrounds)", triforkLogo.positive)}

${svgBlock("Trifork negative (dark backgrounds)", triforkLogo.negative)}

## Group companies

Call this tool with \`company\` to get the inline SVGs for: ${companyIds.map((id) => `\`${id}\` (${svgCompanies[id]?.name})`).join(", ")}.

These have no SVG on brand.trifork.com; use the PNG links:

${pngCompanies.map((c) => `- ${c.name}: ${c.links.join(", ")}`).join("\n")}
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
      title: "Trifork Logos",
      description:
        "Trifork logos as inline SVG with usage rules, plus group company logos. Use when placing a Trifork or group company logo in HTML, slides or documents.",
      inputSchema: z.object({
        company: z
          .preprocess((value) => (typeof value === "string" ? value.toLowerCase() : value), z.enum(companyIds))
          .optional()
          .describe("Group company whose SVG logos to return. Omit for the Trifork logos and the company list."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ company }) => ({ content: [{ type: "text", text: company ? companyMarkdown(company) : overview }] }),
  );
}
