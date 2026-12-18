/** An admin page: one part of the brand, its prose fields, and the tools whose output it changes. */
export type AdminSection = {
  slug: string;
  title: string;
  /** One sentence for non-technical editors: what the page changes and where it shows up. */
  summary: string;
  /** Markdown fields edited on this page, by brand path. Section lists are edited as a whole. */
  prose: string[];
  /** Tools previewed on this page; the first is shown by default. */
  tools: string[];
};

export const adminSections = [
  {
    slug: "colors",
    title: "Colours",
    summary:
      "The Trifork colour palette and what each colour is used for. AI assistants use these values for slides, social posts and web components.",
    prose: ["content.colors"],
    tools: [
      "get_trifork_colors",
      "get_trifork_design_tokens",
      "get_trifork_components",
      "get_trifork_slide_template",
      "get_trifork_social_post_guidelines",
    ],
  },
  {
    slug: "typography",
    title: "Typography",
    summary:
      "The typeface, font weights and text sizes. They decide how headings and body text look in everything the AI assistants produce.",
    prose: ["content.typography"],
    tools: [
      "get_trifork_typography",
      "get_trifork_design_tokens",
      "get_trifork_components",
      "get_trifork_slide_template",
    ],
  },
  {
    slug: "layout",
    title: "Layout",
    summary:
      "Spacing, corner rounding and the size of slides and social posts. The numbers keep generated designs on the Trifork grid.",
    prose: ["content.layout", "content.designTokens"],
    tools: [
      "get_trifork_layout",
      "get_trifork_design_tokens",
      "get_trifork_slide_template",
      "get_trifork_social_post_guidelines",
      "get_trifork_components",
    ],
  },
  {
    slug: "tone-of-voice",
    title: "Tone of voice",
    summary: "How Trifork writes. AI assistants follow this guide when they write texts, posts and slides.",
    prose: ["content.toneOfVoice"],
    tools: ["get_trifork_tone_of_voice"],
  },
  {
    slug: "components",
    title: "Components",
    summary:
      "Ready-made building blocks such as buttons, tags, cards and quotes. The HTML is locked; you can edit the explanations around it.",
    prose: ["content.components"],
    tools: ["get_trifork_components"],
  },
  {
    slug: "social",
    title: "Social posts",
    summary: "Guidelines for LinkedIn and other social posts: formats, title sizes and how to write them.",
    prose: ["content.socialPostGuidelines"],
    tools: ["get_trifork_social_post_guidelines"],
  },
  {
    slug: "slides",
    title: "Slides",
    summary: "The slide layouts AI assistants can choose from, and the rules every slide follows.",
    prose: ["content.slideTemplates", "content.slideRules"],
    tools: ["get_trifork_slide_template"],
  },
  {
    slug: "icons",
    title: "Icons",
    summary: "The Trifork line icons and where to find them. The texts explain when to use the dark or light set.",
    prose: ["content.icons", "content.iconVariants.dark", "content.iconVariants.light"],
    tools: ["get_trifork_icons"],
  },
  {
    slug: "imagery",
    title: "Photos",
    summary: "The photo library AI assistants can pick from, grouped by category, and the rules for using photos.",
    prose: ["content.imagery", "content.imageryCategories"],
    tools: ["get_trifork_imagery", "get_trifork_slide_template"],
  },
  {
    slug: "logos",
    title: "Logos",
    summary: "The Trifork logo and the customer and partner logos, and how to use them.",
    prose: ["content.logos", "content.logoList", "content.companyLogo"],
    tools: ["get_trifork_logos"],
  },
  {
    slug: "tools",
    title: "Tool descriptions",
    summary: "The name and description of each tool. AI assistants read the description to decide when to use a tool.",
    prose: [],
    tools: [],
  },
] as const satisfies AdminSection[];

/** Title and hint for each Markdown field, by brand path. */
export const proseHelp: Record<string, { title: string; hint: string }> = {
  "content.colors": {
    title: "Colour guide",
    hint: "The text the colours tool returns. Highlighted chips are live values from the fields above.",
  },
  "content.typography": { title: "Typography guide", hint: "The text the typography tool returns." },
  "content.layout": { title: "Layout guide", hint: "The text the layout tool returns." },
  "content.designTokens": {
    title: "Design tokens guide",
    hint: "The text around the generated CSS that developers and AI assistants copy into web pages.",
  },
  "content.toneOfVoice": { title: "Tone of voice guide", hint: "The full writing guide AI assistants follow." },
  "content.components": { title: "Components guide", hint: "Explanations around the locked HTML building blocks." },
  "content.socialPostGuidelines": {
    title: "Social post guide",
    hint: "Explanations around the locked post templates.",
  },
  "content.slideTemplates": {
    title: "Slide templates intro",
    hint: "The overview AI assistants see before they pick a layout. The layout table is generated from the descriptions above.",
  },
  "content.slideRules": { title: "Slide rules", hint: "Rules every generated slide must follow." },
  "content.icons": { title: "Icons guide", hint: "When and how to use the icons." },
  "content.iconVariants.dark": { title: "Dark icons heading", hint: "The heading above the list of dark icons." },
  "content.iconVariants.light": { title: "Light icons heading", hint: "The heading above the list of light icons." },
  "content.imagery": { title: "Photo guide", hint: "Rules for choosing and placing photos." },
  "content.imageryCategories": { title: "Photo categories intro", hint: "The text above the photo categories." },
  "content.logos": { title: "Logos guide", hint: "How to use the Trifork logo." },
  "content.logoList": { title: "Logo list intro", hint: "The text above the list of customer and partner logos." },
  "content.companyLogo": { title: "Trifork logo", hint: "The text about the Trifork logo variants." },
};
