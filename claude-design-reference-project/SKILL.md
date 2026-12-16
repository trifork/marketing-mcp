# Trifork Design System, usage skill

When designing for Trifork, use this design system as the source of truth. The full reference lives in `README.md` and the linked HTML pages.

## Quick rules

- **Type:** Poppins, Regular (400) and Medium (500) only. Sentence case. Tight tracking on display sizes only.
- **Capitals:** ALL CAPS is reserved for labels (eyebrow labels, slide labels, section labels). Never in titles, headings, or paragraph copy.
- **Title gap:** at least 32 px between a slide title and the next element below it (lede, body, columns, list, image). On the 1920 × 1080 design target every slide in the kit clears this; never sit a paragraph or content block flush under a title.
- **Line separators on slides:** blue 200 (`--tf-blue-200`, `#C1D7E5`) on light slides; 30% white (`rgba(255, 255, 255, 0.3)`) on dark slides. No other rule colours inside slide content.
- **Image overlays:** any dark overlay over an image uses ink 950 at 90% opacity (`rgba(44, 58, 66, 0.9)`), flat — no gradients, no other tints.
- **Cards on slides:** white surface (`--tf-white`) on light slides; 10% opaque black (`rgba(0, 0, 0, 0.1)`) on dark slides. No other card fills.
- **Slide backgrounds:** only two colours. Light slides use `--tf-blue-100` (#D5E5ED). Dark slides use `--tf-ink-950` (#2C3A42). Never white. Never any other colour.
- **Colour:** Foundation `#2C3A42` (ink 950, dark neutral) for titles, ink, and any text on a light background. Accent `#FF6600` (orange 500) used sparingly, slide label, one numeric callout, the wordmark dot, a single button.
- **Text on light backgrounds** always sits in ink 950 (`--tf-ink-950`, #2C3A42). Lower-contrast neutrals are reserved for metadata, captions, and chrome, never for titles or paragraph copy.
- **Orange is not an emphasis tool.** Never colour part of a title or a phrase in a paragraph orange to draw the eye. Use weight, position, or a separate label instead.
- **Title endings.** Sentence-case titles end with a black full stop (or none). Never end a title with an orange period.
- **Multi-column slides** never use a horizontal rule above the columns. Columns stand on their own; the title and lede establish the grouping.
- **Spacing:** 8 px base unit. Slide outer margin is 80 px on a 1920 × 1080 canvas.
- **Radii:** 12 px ≤ 199 px wide; 24 px > 200 px wide; pill for actions.
- **Icons:** monochromatic line icons in blue 900, never tinted with orange.
- **Voice:** UK English, sentences short, no emoji, no superlatives. Specifics over adjectives.

## How to start a new artefact

1. Link `tokens.css`.
2. Use the utility classes (`tf-display`, `tf-h1`, `tf-h2`, `tf-h3`, `tf-h4`, `tf-lead`, `tf-body`, `tf-caption`, `tf-label-spaced`, `tf-eyebrow`).
3. For slides, copy a template from `slide-kit.html`, the chrome (label, page number, wordmark) is already wired.
4. Photography from `assets/imagery/`, icons from `assets/icons/`, logo from `assets/logo/Trifork_logo_RGB.svg`.

## Files

| File | What it is |
|---|---|
| `tokens.css` | Design tokens, colours, type, spacing, radii. Link this from every artefact. |
| `README.md` | Overview, content fundamentals, visual foundations. |
| `brand.html` | Brand voice, editorial principles, naming. |
| `type.html` | Type scale and roles. |
| `colors.html` | Palette and usage rules. |
| `spacing.html` | 8 px scale, radii, slide chrome. |
| `iconography.html` | Icon library and drawing rules. |
| `components.html` | Buttons, tags, callouts, cards, quote, slide chrome. |
| `slide-kit.html` | Twelve master slide layouts. |
| `social.html` | LinkedIn social-post system: rules, anatomy, layouts (title top/center/bottom), six card types (event, quote, stat, job, news, case), carousels, and a live playground with PNG/zip export. |

## Always avoid

- White or any other colour as a slide background. Slide backgrounds are exclusively `--tf-blue-100` (light) or `--tf-ink-950` (dark).
- Bold weight body copy, re-write the sentence instead.
- Orange tints on icons or as a flat fill behind body copy.
- Orange as an emphasis colour inside a title or a paragraph (no orange phrases, no orange periods at the end of titles).
- ALL CAPS in titles or paragraph copy. Capitals are for labels only.
- A separator rule across the top of a multi-column content row.
- Text on a light background set in any colour other than ink 950 (titles & paragraphs). Caption/meta tones are still permitted for captions and chrome.
- Emoji, exclamation marks, superlatives, stock-photo handshakes.
- Title Case headlines (reserved for proper nouns).
- US spellings.
