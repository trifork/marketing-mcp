import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { layout, loadTemplate, roleColor, slideChrome, toolIcons, typeRole, typography } from "@/brand";
import { htmlDocument } from "@/brand/html-document";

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

const slides = Object.fromEntries(
  layoutNames.map((name) => [name, htmlDocument(template(`${name}.html`), baseCss)]),
) as Record<Layout, string>;

const { slide } = layout;
const title = typeRole("h1");

const rules = `## Slide rules

- Canvas ${slide.width} × ${slide.height} px, ${slide.margin} px margin on every side.
- Backgrounds: ${roleColor("slide-light")} (default) or ${roleColor("slide-dark")} (emphasis); rarely ${roleColor("slide-accent")} with white text. Never white.
- Label: ${slideChrome.label} Page number and deck name: ${slideChrome.pageNumber} Logo: ${slideChrome.logo}
- Closing slides: ${slide.closing}
- Titles about ${title.size} px ${typography.family} Regular in sentence case; long titles may go smaller. At least ${slide.titleGap} px below a title.
- Photos under text get a flat ${roleColor("overlay-slide")} overlay.
- Cards are ${roleColor("card-light")} on light slides and ${roleColor("card-dark")} on dark slides.
- Separator lines: ${roleColor("rule-light")} on light slides, ${roleColor("rule-dark")} on dark slides. No line across the top of a column row.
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
      title: "Trifork slide template",
      description: `Trifork slide layouts as self-contained ${layout.slide.width} × ${layout.slide.height} HTML. Use when building a Trifork presentation; call without arguments to list the layouts.`,
      inputSchema: z.object({
        layout: z.enum(layoutNames).optional().describe("Slide layout to return. Omit to list the layouts."),
      }),
      icons: toolIcons("Analytics Board Graph Line"),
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
