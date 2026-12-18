import { z } from "zod";

const hex = z.string().regex(/^#[0-9A-F]{6}$/, "Use an uppercase hex colour such as #FF6600");
const scale = z.record(z.string(), hex);
const text = z.string().min(1, "Can't be empty");
const roleSchema = z.object({ name: z.string(), color: z.string(), use: z.string() });

export const colorsSchema = z.object({
  scales: z.object({ blue: scale, orange: scale, ink: scale }),
  white: hex,
  roles: z.array(roleSchema),
  rules: z.array(z.string()),
});

/** Colours with every role resolved to CSS, as the colours tool returns them. */
export const resolvedColorsSchema = colorsSchema.extend({
  roles: z.array(roleSchema.extend({ value: z.string() })),
});

export const typographySchema = z.object({
  family: z.string(),
  stack: z.string(),
  googleFontsUrl: z.url(),
  weights: z.array(z.object({ weight: z.number(), name: z.string(), use: z.string() })),
  scale: z.array(
    z.object({
      role: z.string(),
      size: z.number(),
      weight: z.number(),
      lineHeight: z.number(),
      letterSpacing: z.string(),
      color: z.string().optional(),
      transform: z.literal("uppercase").optional(),
      use: z.string(),
    }),
  ),
  rules: z.array(z.string()),
});

const radius = z.object({ value: z.number(), use: z.string() });

export const layoutSchema = z.object({
  spacing: z.object({ unit: z.number(), scale: z.array(z.number()) }),
  radius: z.object({ sm: radius, md: radius, lg: radius, xl: radius, pill: radius }),
  slide: z.object({
    width: z.number(),
    height: z.number(),
    margin: z.number(),
    columns: z.number(),
    gutter: z.number(),
    titleGap: z.number(),
    label: z.string(),
    pageNumber: z.string(),
    logo: z.string(),
    logoHeight: z.number(),
    closing: z.string(),
  }),
  social: z
    .object({
      titleLengths: z.array(z.number()),
      formats: z.array(
        z.object({
          name: z.string(),
          ratio: z.string(),
          width: z.number(),
          height: z.number(),
          padding: z.number(),
          titleSizes: z.array(z.number()),
          bodySize: z.number(),
          metaSize: z.number(),
          use: z.string(),
        }),
      ),
    })
    .refine(
      (social) => social.formats.every((f) => f.titleSizes.length === social.titleLengths.length + 1),
      "Each social format needs one title size per title length, plus one for longer titles.",
    ),
  rules: z.array(z.string()),
});

const icon = z.object({ name: z.string(), style: z.enum(["filled", "line"]), url: z.url() });

const photoCategory = z.object({ title: z.string(), photos: z.array(z.object({ web: z.url(), full: z.url() })) });

const logoVariant = z.object({ label: z.string(), svg: text });

/** Markdown with `{{key}}` placeholders, or a locked HTML snippet shown as an `html` code block. */
export const sectionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("markdown"), markdown: z.string() }),
  z.object({ kind: z.literal("html"), html: z.string() }),
]);

const slideLayout = z.object({ description: text, html: text });

/** Bump with a new upgrade in src/upgrades whenever the brand's shape changes. */
export const schemaVersion = 3;

export const brandSchema = z.object({
  schemaVersion: z.literal(schemaVersion),
  colors: colorsSchema,
  typography: typographySchema,
  layout: layoutSchema,
  icons: z.object({ dark: z.array(icon), light: z.array(icon) }),
  photos: z.object({
    "work-environment": photoCategory,
    buildings: photoCategory,
    sailing: photoCategory,
    events: photoCategory,
    sponsorships: photoCategory,
    management: photoCategory,
    "apple-vision-pro": photoCategory,
    fintech: photoCategory,
    "tiris-messenger": photoCategory,
  }),
  logos: z.object({
    trifork: z.object({ positive: text, negative: text }),
    companies: z.record(z.string(), z.object({ name: z.string(), variants: z.array(logoVariant).min(1) })),
    png: z.array(z.object({ name: z.string(), links: z.array(z.url()) })),
  }),
  content: z.object({
    toneOfVoice: text,
    components: z.array(sectionSchema),
    socialPostGuidelines: z.array(sectionSchema),
    icons: text,
    imagery: text,
    logos: text,
    colors: text,
    typography: text,
    layout: text,
    designTokens: text,
    iconVariants: z.object({ dark: text, light: text }),
    imageryCategories: text,
    logoList: text,
    companyLogo: text,
    slideTemplates: text,
    slideRules: text,
  }),
  slides: z.object({
    baseCss: text,
    layouts: z.object({
      cover: slideLayout,
      "cover-photo": slideLayout,
      "cover-split": slideLayout,
      agenda: slideLayout,
      section: slideLayout,
      text: slideLayout,
      image: slideLayout,
      numbers: slideLayout,
      "two-columns": slideLayout,
      cards: slideLayout,
      quote: slideLayout,
      case: slideLayout,
      closing: slideLayout,
      "closing-logo": slideLayout,
    }),
  }),
  tools: z.record(z.string(), z.object({ title: text, description: text })),
});

export type Brand = z.infer<typeof brandSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type PhotoCategory = keyof Brand["photos"];
export type SlideLayout = keyof Brand["slides"]["layouts"];
