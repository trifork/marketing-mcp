import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { loadTemplate, typography } from "../../brand";

const layouts = {
  cover: "Light cover: label, large title and lede.",
  "cover-photo": "Dark cover over a full-bleed photo with a 90% overlay.",
  "cover-split": "Light cover with the title left and a tall photo right.",
  agenda: "Title left, numbered agenda items right.",
  section: "Dark section starter with a large orange section number.",
  text: "Title and up to three paragraphs of body text.",
  image: "Full-bleed photo with a 90% overlay and a one-line caption.",
  numbers: "Title, lede and four numeric callouts; orange for one number only.",
  "two-columns": "Title and two columns with subheadings.",
  cards: "Title and a grid of six cards.",
  quote: "Customer quote with name and role.",
  case: "Customer case: photo left, key facts right.",
  closing: "Dark closing slide with a photo, 'Thank you' and a contact person. No page number.",
  "closing-logo": "Dark closing slide with only the centred logo. No chrome.",
} as const;

type Layout = keyof typeof layouts;

const layoutNames = Object.keys(layouts) as [Layout, ...Layout[]];
const template = (file: string) => loadTemplate(new URL(`./layouts/${file}`, import.meta.url));
const baseCss = template("base.css");

function slideHtml(layout: Layout): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="stylesheet" href="${typography.googleFontsUrl}" />
<style>
${baseCss}
</style>
</head>
<body>
${template(`${layout}.html`)}
</body>
</html>`;
}

const slides = Object.fromEntries(layoutNames.map((name) => [name, slideHtml(name)])) as Record<Layout, string>;

const rules = `## Slide rules

- Canvas 1920 × 1080 px, 80 px margin on every side.
- Backgrounds: blue 100 \`#D5E5ED\` (default) or ink 950 \`#2C3A42\` (emphasis); rarely orange 500 \`#FF6600\` with white text. Never white.
- Label top-left in orange caps; page number and deck name bottom-left; logo bottom-right. Closing slides have no page number or label.
- Titles about 80 px Poppins Regular in sentence case; long titles may go smaller. At least 32 px below a title.
- Photos under text get a flat ink 950 overlay at 90%.
- Cards are 60% white \`rgba(255, 255, 255, 0.6)\` on light slides and \`rgba(0, 0, 0, 0.1)\` on dark slides.
- Separator lines: blue 200 on light slides, 30% white on dark slides. No line across the top of a column row.
- Replace the example copy and photos; keep the structure and values.`;

const overview = `# Trifork slide templates

Call this tool with \`layout\` to get a complete, self-contained HTML slide.

| Layout | Description |
| ------ | ----------- |
${layoutNames.map((name) => `| \`${name}\` | ${layouts[name]} |`).join("\n")}

${rules}
`;

export function registerSlideTemplate(server: McpServer) {
  server.registerTool(
    "get_trifork_slide_template",
    {
      title: "Trifork Slide Template",
      description:
        "Trifork slide layouts as self-contained 1920 × 1080 HTML. Use when building a Trifork presentation; call without arguments to list the layouts.",
      inputSchema: z.object({
        layout: z.enum(layoutNames).optional().describe("Slide layout to return. Omit to list the layouts."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ layout }) => ({
      content: [
        {
          type: "text",
          text: layout
            ? `# Slide layout: ${layout}\n\n${layouts[layout]}\n\n\`\`\`html\n${slides[layout]}\n\`\`\`\n\n${rules}\n`
            : overview,
        },
      ],
    }),
  );
}
