import type { BrandJson } from "@/upgrades/upgrade-brand";

const fence = "```";

const colors = `# Trifork colours

Only the colours below and white \`{{color.white}}\` are allowed. No green, no other tints, no gradients.
The official logo files keep their own colours.

{{colors.palette}}

## Roles

{{colors.roles}}

## Rules

{{colors.rules}}
`;

const typography = `# Trifork typography

Typeface: **{{font.family}}** only. Load it from Google Fonts:

${fence}html
<link rel="stylesheet" href="{{font.url}}" />
${fence}

CSS font stack: \`font-family: {{font.stack}};\`

## Weights

{{typography.weights}}

## Type scale ({{slide.canvas}} slide canvas)

{{typography.scale}}

For web pages and documents, scale the sizes down proportionally; keep weights and roles.

## Rules

{{typography.rules}}
`;

const layout = `# Trifork layout

## Spacing

Base unit {{spacing.unit}} px. Scale: {{spacing.scale}} px.

## Corner radius

{{layout.radii}}

## Slides

- Canvas: {{slide.canvas}} px.
- Margin: {{slide.margin.value}} px on every side.
- Grid: {{slide.columns}} columns, {{slide.gutter.value}} px gutters.
- At least {{slide.titleGap.value}} px between the title and the next element; most layouts use 48 px or more.
- Label: {{slide.chrome.label}}
- Page number: {{slide.chrome.pageNumber}}
- Logo: {{slide.chrome.logo}}
- Closing slides: {{slide.closing}}

## Social post formats

{{social.formats}}

## Rules

{{layout.rules}}
`;

const designTokens = `# Trifork design tokens

Paste this CSS into a \`<style>\` element (or a \`tokens.css\` file) in any HTML output. Use the \`--tf-*\` custom properties instead of hard-coded values, and the \`.tf-*\` classes for type roles.

${fence}css
{{tokens.css}}${fence}
`;

const iconVariants = {
  dark: "Dark icons ({{role.text.color}} `{{role.text}}`), for light backgrounds.",
  light: "Light icons (white), for dark backgrounds.",
};

const imageryCategories = `## Categories

Call this tool with \`category\` to get the photo links.

{{photos.categories}}`;

const logoList = `### Trifork positive (light backgrounds)

${fence}svg
{{logo.positive}}
${fence}

### Trifork negative (dark backgrounds)

${fence}svg
{{logo.negative}}
${fence}

## Group companies

Call this tool with \`company\` to get the inline SVGs for: {{logos.companies}}.

These have no SVG on brand.trifork.com; use the PNG links:

{{logos.png}}
`;

const companyLogo = "Paste the SVG markup inline into HTML. Don't redraw, recolour or stretch it.";

const slideTemplates = `# Trifork slide templates

Call this tool with \`layout\` to get a complete, self-contained HTML slide.

{{slides.layouts}}`;

const slideRules = `## Slide rules

- Canvas {{slide.canvas}} px, {{slide.margin.value}} px margin on every side.
- Backgrounds: {{role.slide-light.color}} \`{{role.slide-light}}\` (default) or {{role.slide-dark.color}} \`{{role.slide-dark}}\` (emphasis); rarely {{role.slide-accent.color}} \`{{role.slide-accent}}\` with white text. Never white.
- Label: {{slide.chrome.label}} Page number and deck name: {{slide.chrome.pageNumber}} Logo: {{slide.chrome.logo}}
- Closing slides: {{slide.closing}}
- Titles about {{type.h1.size}} px {{font.family}} Regular in sentence case; long titles may go smaller. At least {{slide.titleGap.value}} px below a title.
- Photos under text get a flat {{role.overlay-slide.color}} \`{{role.overlay-slide}}\` overlay.
- Cards are {{role.card-light.color}} \`{{role.card-light}}\` on light slides and {{role.card-dark.color}} \`{{role.card-dark}}\` on dark slides.
- Separator lines: {{role.rule-light.color}} \`{{role.rule-light}}\` on light slides, {{role.rule-dark.color}} \`{{role.rule-dark}}\` on dark slides. No line across the top of a column row.
- Replace the example copy and photos; keep the structure and values.`;

/** Moves the remaining guidance hardcoded in the tools (colours, typography, layout, tokens, icons, imagery, logos, slides) into content templates. */
export function v2ToV3(brand: BrandJson): BrandJson {
  return {
    ...brand,
    content: {
      ...(brand.content as object),
      colors,
      typography,
      layout,
      designTokens,
      iconVariants,
      imageryCategories,
      logoList,
      companyLogo,
      slideTemplates,
      slideRules,
    },
  };
}
