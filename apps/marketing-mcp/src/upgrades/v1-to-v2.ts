import type { BrandJson } from "@/upgrades/upgrade-brand";

const icons = `# Trifork icons

Use the official icons from brand.trifork.com. Link the SVG URL in an \`<img>\`, or fetch it and paste the markup inline.

## Styles

- **filled**: the 2022 set. Filled shapes on uneven canvases; set the height, not the width.
- **line**: the 2023 and later set. Line icons on a 40 × 40 canvas with a 1.8 px stroke and round caps.

You may mix icons from both styles in one design.

## Rules

- {{role.text.color}} \`{{role.text}}\` on light backgrounds, {{role.text-on-dark.color}} \`{{role.text-on-dark}}\` on dark backgrounds. Never orange, never another colour.
- One icon per idea, used to signpost a section. Never as decoration, and never next to emoji.
- Sizes: 64–96 px on slides, 32 px in tables, 24 px in inline UI. Below 24 px, use text instead.
- Pair an icon with a short label or a sentence-case title, not both.
- Don't use icons from other libraries.`;

const imagery = `# Trifork imagery

Use only real Trifork photography from brand.trifork.com: Trifork people, offices, events and engagements.

## Rules

- No stock photos of strangers, and no handshake clichés.
- Photos sit in containers with {{radius.lg.value}} px corners, or bleed full-slide.
- Text on a photo needs a flat ink 950 overlay: \`{{role.overlay-slide}}\` on slides and \`{{role.overlay-social}}\` on social posts. No gradients, no other tints.
- Use the web size in HTML and slides; use the full size only for print.
- Don't stretch, recolour or filter photos.`;

const logos = `# Trifork logos

Paste the SVG markup inline into HTML. Don't redraw, recolour, stretch or add effects to the logo.

## Rules

- Positive logo (black wordmark, orange dot) on light backgrounds; negative logo (white wordmark, orange dot) on ink 950, orange 500 and photos under the overlay.
- The orange dot is always {{role.accent.color}} \`{{role.accent}}\`.
- On slides: {{slide.chrome.logo}} That is about 1% of the {{slide.width.value}} px slide width.
- Social posts don't need the logo by default; LinkedIn already shows the company avatar.`;

/** Moves the icon, imagery and logo guidance that was hardcoded in the tools into editable content templates. */
export function v1ToV2(brand: BrandJson): BrandJson {
  return { ...brand, content: { ...(brand.content as object), icons, imagery, logos } };
}
