import { brandSchema, type Brand } from "@/domain/brand";
import { parseSections } from "@/domain/sections";
import { upgradeBrand } from "@/upgrades/upgrade-brand";
import colors from "./colors.json";
import icons from "./icons.json";
import layout from "./layout.json";
import logos from "./logos.json";
import photos from "./photos.json";
import slideLayouts from "./slide-layouts.json";
import tools from "./tools.json";
import typography from "./typography.json";
import components from "./content/components.md?raw";
import socialPostGuidelines from "./content/social-post-guidelines.md?raw";
import toneOfVoice from "./content/tone-of-voice.md?raw";
import coraxLogoOnWhiteBackgroundSvg from "./logos/corax-logo-on-white-background.svg?raw";
import coraxNegativeSvg from "./logos/corax-negative.svg?raw";
import coraxPositiveSvg from "./logos/corax-positive.svg?raw";
import hibeamPositiveSvg from "./logos/hibeam-positive.svg?raw";
import neticNegativeSvg from "./logos/netic-negative.svg?raw";
import neticPositiveSvg from "./logos/netic-positive.svg?raw";
import strongmindsNegativeSvg from "./logos/strongminds-negative.svg?raw";
import strongmindsPositiveSvg from "./logos/strongminds-positive.svg?raw";
import teamTriforkNegativeSvg from "./logos/team-trifork-negative.svg?raw";
import teamTriforkPositiveSvg from "./logos/team-trifork-positive.svg?raw";
import triforkNegativeSvg from "./logos/trifork-negative.svg?raw";
import triforkPositiveSvg from "./logos/trifork-positive.svg?raw";
import vileaNegativeSvg from "./logos/vilea-negative.svg?raw";
import vileaPositiveSvg from "./logos/vilea-positive.svg?raw";
import baseCss from "./slides/base.css?raw";
import agendaHtml from "./slides/agenda.html?raw";
import cardsHtml from "./slides/cards.html?raw";
import caseHtml from "./slides/case.html?raw";
import closingHtml from "./slides/closing.html?raw";
import closingLogoHtml from "./slides/closing-logo.html?raw";
import coverHtml from "./slides/cover.html?raw";
import coverPhotoHtml from "./slides/cover-photo.html?raw";
import coverSplitHtml from "./slides/cover-split.html?raw";
import imageHtml from "./slides/image.html?raw";
import numbersHtml from "./slides/numbers.html?raw";
import quoteHtml from "./slides/quote.html?raw";
import sectionHtml from "./slides/section.html?raw";
import textHtml from "./slides/text.html?raw";
import twoColumnsHtml from "./slides/two-columns.html?raw";

const logoFiles: Record<string, string> = {
  "corax-logo-on-white-background.svg": coraxLogoOnWhiteBackgroundSvg,
  "corax-negative.svg": coraxNegativeSvg,
  "corax-positive.svg": coraxPositiveSvg,
  "hibeam-positive.svg": hibeamPositiveSvg,
  "netic-negative.svg": neticNegativeSvg,
  "netic-positive.svg": neticPositiveSvg,
  "strongminds-negative.svg": strongmindsNegativeSvg,
  "strongminds-positive.svg": strongmindsPositiveSvg,
  "team-trifork-negative.svg": teamTriforkNegativeSvg,
  "team-trifork-positive.svg": teamTriforkPositiveSvg,
  "trifork-negative.svg": triforkNegativeSvg,
  "trifork-positive.svg": triforkPositiveSvg,
  "vilea-negative.svg": vileaNegativeSvg,
  "vilea-positive.svg": vileaPositiveSvg,
};

const slideFiles: Record<string, string> = {
  cover: coverHtml,
  "cover-photo": coverPhotoHtml,
  "cover-split": coverSplitHtml,
  agenda: agendaHtml,
  section: sectionHtml,
  text: textHtml,
  image: imageHtml,
  numbers: numbersHtml,
  "two-columns": twoColumnsHtml,
  cards: cardsHtml,
  quote: quoteHtml,
  case: caseHtml,
  closing: closingHtml,
  "closing-logo": closingLogoHtml,
};

const file = (files: Record<string, string>, name: string) => {
  const text = files[name];
  if (text === undefined) throw new Error(`Missing brand file: ${name}`);
  return text;
};

const readLogo = (name: string) =>
  file(logoFiles, name)
    .trim()
    .replaceAll(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/g, "")
    .trim();

const standardVariants = (id: string) => [
  { label: "Positive (light backgrounds)", file: `${id}-positive.svg` },
  { label: "Negative (dark backgrounds)", file: `${id}-negative.svg` },
];

/** The brand in the files in src/brand, at schemaVersion 1. */
export function brandFromFiles() {
  return {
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
      toneOfVoice: toneOfVoice,
      components: parseSections(components),
      socialPostGuidelines: parseSections(socialPostGuidelines),
    },
    slides: {
      baseCss: baseCss,
      layouts: Object.fromEntries(
        Object.entries(slideLayouts).map(([name, description]) => [
          name,
          { description, html: file(slideFiles, name) },
        ]),
      ),
    },
    tools,
  };
}

/** Builds the brand from the files in src/brand. */
export function loadBrand(): Brand {
  return brandSchema.parse(upgradeBrand(brandFromFiles()).brand);
}
