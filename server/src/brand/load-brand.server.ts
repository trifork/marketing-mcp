import { readFileSync } from "node:fs";
import { brandSchema, type Brand } from "@/domain/brand";
import { parseSections } from "@/domain/sections";
import colors from "./colors.json";
import icons from "./icons.json";
import layout from "./layout.json";
import logos from "./logos.json";
import photos from "./photos.json";
import slideLayouts from "./slide-layouts.json";
import tools from "./tools.json";
import typography from "./typography.json";

const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");

const readLogo = (file: string) =>
  read(`./logos/${file}`)
    .trim()
    .replaceAll(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/g, "")
    .trim();

const standardVariants = (id: string) => [
  { label: "Positive (light backgrounds)", file: `${id}-positive.svg` },
  { label: "Negative (dark backgrounds)", file: `${id}-negative.svg` },
];

/** Builds the brand from the files in src/brand. */
export function loadBrand(): Brand {
  return brandSchema.parse({
    schemaVersion: 1,
    colors,
    typography,
    layout,
    icons,
    photos,
    logos: {
      trifork: { positive: readLogo("trifork-positive.svg"), negative: readLogo("trifork-negative.svg") },
      companies: Object.fromEntries(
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
      ),
      png: logos.png,
    },
    content: {
      toneOfVoice: read("./content/tone-of-voice.md"),
      components: parseSections(read("./content/components.md")),
      socialPostGuidelines: parseSections(read("./content/social-post-guidelines.md")),
    },
    slides: {
      baseCss: read("./slides/base.css"),
      layouts: Object.fromEntries(
        Object.entries(slideLayouts).map(([name, description]) => [
          name,
          { description, html: read(`./slides/${name}.html`) },
        ]),
      ),
    },
    tools,
  });
}
