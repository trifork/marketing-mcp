/** An admin page: one part of the brand, its prose fields, and the tools whose output it changes. */
export type AdminSection = {
  slug: string;
  title: string;
  /** Markdown fields edited on this page, by brand path. Section lists are edited as a whole. */
  prose: string[];
  /** Tools previewed on this page; the first is shown by default. */
  tools: string[];
};

export const adminSections = [
  {
    slug: "colors",
    title: "Colours",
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
    prose: ["content.toneOfVoice"],
    tools: ["get_trifork_tone_of_voice"],
  },
  {
    slug: "components",
    title: "Components",
    prose: ["content.components"],
    tools: ["get_trifork_components"],
  },
  {
    slug: "social",
    title: "Social posts",
    prose: ["content.socialPostGuidelines"],
    tools: ["get_trifork_social_post_guidelines"],
  },
  {
    slug: "slides",
    title: "Slides",
    prose: ["content.slideTemplates", "content.slideRules"],
    tools: ["get_trifork_slide_template"],
  },
  {
    slug: "icons",
    title: "Icons",
    prose: ["content.icons", "content.iconVariants.dark", "content.iconVariants.light"],
    tools: ["get_trifork_icons"],
  },
  {
    slug: "imagery",
    title: "Photos",
    prose: ["content.imagery", "content.imageryCategories"],
    tools: ["get_trifork_imagery", "get_trifork_slide_template"],
  },
  {
    slug: "logos",
    title: "Logos",
    prose: ["content.logos", "content.logoList", "content.companyLogo"],
    tools: ["get_trifork_logos"],
  },
  { slug: "tools", title: "Tool descriptions", prose: [], tools: [] },
] as const satisfies AdminSection[];
