import { brandSchema, schemaVersion, type Brand, type PhotoCategory, type SlideLayout } from "@/domain/brand";
import { tools } from "@/tools/registry";

const roles = [
  "accent",
  "text",
  "text-meta",
  "text-on-dark",
  "slide-light",
  "slide-dark",
  "slide-accent",
  "rule-light",
  "rule-dark",
  "card-light",
  "card-dark",
  "overlay-slide",
  "overlay-social",
];

const photoCategories: PhotoCategory[] = [
  "work-environment",
  "buildings",
  "sailing",
  "events",
  "sponsorships",
  "management",
  "apple-vision-pro",
  "fintech",
  "tiris-messenger",
];

const slideLayouts: SlideLayout[] = [
  "cover",
  "cover-photo",
  "cover-split",
  "agenda",
  "section",
  "text",
  "image",
  "numbers",
  "two-columns",
  "cards",
  "quote",
  "case",
  "closing",
  "closing-logo",
];

const radius = (value: number) => ({ value, use: `Test radius ${value}.` });
const icon = (variant: string) => (name: string) => ({
  name,
  style: "line" as const,
  url: `https://example.com/icons/${variant}/${name}.svg`,
});
const iconNames = [...new Set(tools.map((t) => t.icon))];

/** A small, obviously fake brand for unit tests; the real brand lives in the database. */
export function createTestBrand(): Brand {
  return brandSchema.parse({
    schemaVersion,
    colors: {
      scales: { blue: { "500": "#0000AA" }, orange: { "500": "#AA5500" }, ink: { "900": "#111111" } },
      white: "#FFFFFF",
      roles: roles.map((name, i) => ({
        name,
        color: i % 2 ? "ink 900 50%" : "blue 500",
        use: `Test role ${name}.`,
      })),
      rules: ["Test colour rule."],
    },
    typography: {
      family: "Testsans",
      stack: "'Testsans', sans-serif",
      googleFontsUrl: "https://example.com/fonts.css",
      weights: [{ weight: 400, name: "Regular", use: "Test weight." }],
      scale: [
        { role: "h1", size: 50, weight: 400, lineHeight: 1.1, letterSpacing: "0", use: "Test title." },
        {
          role: "label",
          size: 10,
          weight: 400,
          lineHeight: 1,
          letterSpacing: "0.1em",
          color: "accent",
          transform: "uppercase",
          use: "Test label.",
        },
      ],
      rules: ["Test type rule."],
    },
    layout: {
      spacing: { unit: 4, scale: [4, 8] },
      radius: { sm: radius(1), md: radius(2), lg: radius(3), xl: radius(4), pill: radius(5) },
      slide: {
        width: 1000,
        height: 500,
        margin: 10,
        columns: 2,
        gutter: 5,
        titleGap: 6,
        label: "Test-left",
        pageNumber: "Test-bottom",
        logo: "Test-right",
        logoHeight: 7,
        closing: "test closing.",
      },
      social: {
        titleLengths: [10],
        formats: [
          {
            name: "test-square",
            ratio: "1:1",
            width: 100,
            height: 100,
            padding: 8,
            titleSizes: [20, 10],
            bodySize: 6,
            metaSize: 5,
            use: "Test format.",
          },
        ],
      },
      rules: ["Test layout rule."],
    },
    icons: { dark: iconNames.map(icon("dark")), light: iconNames.map(icon("light")) },
    photos: Object.fromEntries(
      photoCategories.map((category) => [
        category,
        {
          title: `Test ${category}`,
          photos: [{ web: `https://example.com/${category}-web.jpg`, full: `https://example.com/${category}.jpg` }],
        },
      ]),
    ),
    logos: {
      trifork: { positive: "<svg>test positive</svg>", negative: "<svg>test negative</svg>" },
      companies: { "test-co": { name: "Test Co", variants: [{ label: "Positive", svg: "<svg>test co</svg>" }] } },
      png: [{ name: "Test PNG Co", links: ["https://example.com/test.png"] }],
    },
    content: {
      toneOfVoice: "# Test tone\n\nWrite like a test.\n",
      components: [
        { kind: "markdown", markdown: "# Test components\n\n" },
        { kind: "html", html: '<a style="color: {{role.accent}}">Test</a>' },
        { kind: "markdown", markdown: "\n" },
      ],
      socialPostGuidelines: [{ kind: "markdown", markdown: "# Test social\n\n{{social.formats}}\n" }],
      icons: "# Test icons\n\nUse {{role.text.color}} `{{role.text}}`.",
      imagery: "# Test imagery\n\nCorners: {{radius.lg.value}} px.",
      logos: "# Test logos\n\nOn slides: {{slide.chrome.logo}}",
      colors: "# Test colours\n\n{{colors.palette}}\n\n{{colors.roles}}\n\n{{colors.rules}}\n",
      typography: "# Test type in {{font.family}}\n\n{{typography.weights}}\n\n{{typography.scale}}\n",
      layout: "# Test layout\n\nUnit {{spacing.unit}} px.\n\n{{layout.radii}}\n\n{{social.formats}}\n",
      designTokens: "# Test tokens\n\n```css\n{{tokens.css}}```\n",
      iconVariants: { dark: "Test dark icons ({{role.text}})", light: "Test light icons" },
      imageryCategories: "## Test categories\n\n{{photos.categories}}",
      logoList: "## Test companies: {{logos.companies}}\n\n{{logos.png}}\n",
      companyLogo: "Test company logo guidance.",
      slideTemplates: "# Test slides\n\n{{slides.layouts}}",
      slideRules: "## Test slide rules\n\n- Titles {{type.h1.size}} px, gap {{slide.titleGap.value}} px.",
    },
    slides: {
      baseCss: ".slide { width: {{slide.width}}; }",
      layouts: Object.fromEntries(
        slideLayouts.map((name) => [
          name,
          { description: `Test ${name} layout.`, html: `<div class="slide">${name} {{logo.positive}}</div>` },
        ]),
      ),
    },
    tools: Object.fromEntries(
      tools.map((t) => [t.name, { title: `Test ${t.name}`, description: `Test description of ${t.name}.` }]),
    ),
  });
}
