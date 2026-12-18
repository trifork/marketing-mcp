# Resolved ambiguities

> **Frozen:** this file is a historical record of how the seeded brand values were chosen. The live values are in the database and are edited via `/admin`.

The brand sources disagree with each other, and the reference project disagrees with itself. This file records what the MCP tools use and why. Ask marketing to confirm these decisions; until they do, this file is the record.

## Sources

| Source                                                                                                             | Date     | Role                                   |
| ------------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------- |
| `claude-design-reference-project/` (README, SKILL.md, HTML pages, `tokens.css`, slide kit, social JSX)             | —        | Source of truth for rules and values   |
| [brand.trifork.com](https://brand.trifork.com)                                                                     | live     | Source of logos, icons and photos      |
| [Design Guide](https://brand.trifork.com/wp-content/uploads/2026/03/Design-Guide.pdf)                              | Mar 2026 | Reference only, used to inform choices |
| [Presentation template](https://brand.trifork.com/wp-content/uploads/2026/06/Trifork-Presentation-Template-1.pptx) | Jun 2026 | Reference only, used to inform choices |
| Stakeholder's tone-of-voice traits                                                                                 | Dec 2026 | Source of truth for the voice          |

The Design Guide and the template are newer than the reference project, but the reference project is the one with rules and values the tools can return directly.

## Decisions

### Slide background

- **Conflict:** README and SKILL.md say slides are never white. `colors.html` calls white the default slide background.
- **Decision:** Slides are never white. Use blue 100 `#D5E5ED`, ink 950 `#2C3A42` or orange `#FF6600`. White is allowed only for cards at 60% opacity.
- **Decided by:** Lara
- **Why:** The written rule wins over one page's example. The template has no white slides either.

### Body text colour

- **Conflict:** SKILL.md says text on light backgrounds is always ink 950. `colors.html`, the `--tf-text-body` token and the `.tf-body` / `.tf-lead` styles use ink 800 `#566168`. The Design Guide mixes `#566168` and `#2C3A42`. The template uses `#4D5B64`, which isn't in any palette.
- **Decision:** Ink 950 `#2C3A42`.
- **Decided by:** Lara
- **Why:** It matches SKILL.md and the Design Guide's text ("Dark blue … is used for titles, body text"), and it has the best contrast.

### Icon colour

- **Conflict:** README and SKILL.md say blue 900 `#3C4C54`. The iconography, colour and components pages say ink 950 `#2C3A42`.
- **Decision:** Ink 950 `#2C3A42`, white on dark backgrounds.
- **Decided by:** Lara
- **Why:** The icon files we link to on brand.trifork.com are `#2C3A42`, as are the Design Guide's and the template's icons.

### Icon set and style

- **Conflict:** The reference project's 19 icons are free Lucide stand-ins (2 px stroke, 24×24) for a licensed library. Their filenames don't match their labels (`ai.svg` is labelled "Network"). brand.trifork.com has two real sets in different styles:
  - 2022 set (`uploads/2022/08/`): filled shapes on uneven canvases (31×36 to 48×30).
  - 2023 and later: line icons on a 40×40 canvas with a 1.8 px stroke and round caps.
- **Decision:** Don't use the Lucide stand-ins. Link both brand.trifork.com sets, labelled by style. An agent may mix icons from both sets in one design.
- **Decided by:** Lara
- **Why:** Icons are assets, and assets come from brand.trifork.com. Allowing both sets gives agents the full range of icons.

### Font weights

- **Conflict:** The rules allow only Regular 400 and Medium 500. `type.html` adds Italic, the README allows Light for display text, and the slide kit's labels use SemiBold 600.
- **Decision:**
  - Regular 400 for titles, body text and big numbers.
  - Medium 500 for names and emphasis.
  - SemiBold 600 only for orange all-caps labels with 15% letter spacing.
  - No Light and no Italic.
- **Decided by:** Lara
- **Why:** This keeps the stated rule and adds only the label style the slide kit actually uses. The Design Guide specifies the same SemiBold label style.

### Slide title size

- **Conflict:** `type.html` sets slide titles at 40 px Medium. The slide kit renders about 69 px Regular.
- **Decision:** About 80 px Regular, as guidance rather than a hard rule. Long titles may go smaller.
- **Decided by:** Lara
- **Why:** 40 px is too small for a projected 1920×1080 slide. 80 px matches the Design Guide and fits the 8 px spacing grid.

### Slide margin, footer and page number

- **Conflict:** The stated outer margin is 80 px, but the slide kit puts its labels and footer 50 px from the edge. The docs' text puts the page number bottom-right; the slide kit puts it bottom-left.
- **Decision:** An 80 px margin for everything, including labels and the footer. Page number bottom-left, logo bottom-right.
- **Decided by:** Lara
- **Why:** This keeps the stated margin and the templates' placement. The newer template also has the page number bottom-left and the logo bottom-right.

### Photo overlay

- **Conflict:** The overlay is ink 950 at 90% everywhere, except 66% in the social-post code.
- **Decision:** 90% on slides, 66% on social posts.
- **Decided by:** Lara
- **Why:** Both values are deliberate in the reference project. Social posts keep more of the photo visible.

### Quote font

- **Conflict:** brand.trifork.com lists Caveat (a handwritten font) for quotes. The reference project, the Design Guide and the template never use it.
- **Decision:** Poppins only, no Caveat.
- **Decided by:** Lara
- **Why:** The reference project is the source of truth for rules, and the newer sources agree with it.

### Palette names and scales

- **Conflict:** The reference project names colours on numbered scales (ink 950, blue 900, orange 500). The Design Guide uses names such as dark blue, orange, light blue and neutrals, and adds a green scale. The hex values are otherwise the same.
- **Decision:** Only the colours below and white `#FFFFFF` are allowed. No green scale, and no other values such as the template's `#4D5B64`. The official logo files keep their own colours, including black `#000`. Two translucent fills are also allowed: white at 60% for cards on light slides, and black at 10% (`rgba(0, 0, 0, 0.1)`) for cards on dark slides.

  | Step | Blue      | Orange    | Ink       |
  | ---- | --------- | --------- | --------- |
  | 950  | —         | —         | `#2C3A42` |
  | 900  | `#3C4C54` | `#662900` | `#414E55` |
  | 800  | `#5B717F` | `#993D00` | `#566168` |
  | 700  | `#7997A9` | `#CC5200` | `#6B757B` |
  | 600  | `#88AABE` | `#E55C00` | `#80898E` |
  | 500  | `#97BDD3` | `#FF6600` | `#959CA0` |
  | 400  | `#A1C4D7` | `#FF751A` | `#ABB0B3` |
  | 300  | `#ACCADC` | `#FF8533` | `#C0C4C6` |
  | 200  | `#C1D7E5` | `#FFA366` | `#D5D8D9` |
  | 100  | `#D5E5ED` | `#FFD1B2` | `#EAEBEC` |
  | 50   | `#EAF2F6` | `#FFE8D9` | `#F4F5F6` |

  Fixed roles:
  - Brand accent: orange 500 `#FF6600`.
  - Titles, body text and icons on light backgrounds: ink 950 `#2C3A42`. This replaces the reference token `--tf-text-body: ink 800`.
  - Text and icons on dark backgrounds: white.
  - Slide backgrounds: blue 100, ink 950 or orange 500, never white.
  - Soft background: blue 50.
  - Photo overlay: ink 950 at 90% on slides, 66% on social posts.

- **Decided by:** Lara
- **Why:** The reference project is the source of truth for values, and its hex values match the Design Guide's. Ink 50 `#F4F5F6` is the only colour that appears in the reference project but not in the Design Guide.

### Logos

- **Conflict:** brand.trifork.com has the main Trifork logo only as zip files, so an agent can't embed it in HTML. Several group company logos are also only in zips, and five have no SVG at all.
- **Decision:** Never return zip links. Return logos as inline SVG:
  - Trifork: the positive and negative RGB SVGs from the official RGB zip. These are the same paths as the reference project's `assets/logo/` files.
  - Group companies with an SVG (Team Trifork, Strongminds, Vilea, Corax, Netic, HiBeam): their SVGs, extracted from the zips where needed.
  - Group companies without an SVG (Duckwise, Erlang Solutions, GOTO, Testhuset, Trifork Security): a link to their standalone PNG on brand.trifork.com.
- **Decided by:** Lara
- **Why:** Agents need embeddable markup they can use right away. A zip is useless inside generated output, and the MCP server doesn't host assets.

### Tone of voice

- **Conflict:** brand.trifork.com has no tone-of-voice page, and the Design Guide says nothing about writing style. The reference project's README and `brand.html` describe the voice as "calm, structured, expert … we do not sell, we explain". The stakeholder's seven traits below are bolder (visionary, ambitious, challenging, a leader). The README also allows em dashes for breaks, while `brand.html` bans them.
- **Decision:** The seven traits define the voice. They replace the reference project's "calm, we do not sell" description.

  | Trait         | Meaning                                                                  |
  | ------------- | ------------------------------------------------------------------------ |
  | Visionary     | Focuses on future possibilities rather than just existing capabilities.  |
  | Confident     | Positions Trifork as a leader rather than simply a service provider.     |
  | Ambitious     | Communicates a willingness to challenge conventions and push boundaries. |
  | Human-centric | Positions technology as a means of improving people's lives.             |
  | Collaborative | Emphasises partnership, shared exploration and customer involvement.     |
  | Curious       | Demonstrates enthusiasm for technology and experimentation.              |
  | Challenging   | Encourages audiences to reconsider established assumptions.              |

  Writing rules for English copy, kept from the reference project:
  - UK English ("colour", "organisation", "centre").
  - Say "we", not "Trifork" or "the company", when speaking from the inside.
  - Short, concrete sentences. Specifics over adjectives.
  - No superlatives ("revolutionary", "cutting-edge", "world-class"), no emoji, no exclamation marks except in genuine quotes.
  - Digits for numbers that carry weight; spelled out when conversational.
  - "Customers" for commercial relationships, "partners" for joint ventures and Trifork Labs collaborations. Never "clients".
  - Sentence case for headlines and titles. Title Case only for proper nouns and named offerings. ALL CAPS only for labels.
  - Product names in Title Case, with no "Trifork" prefix in body copy after the first mention.
  - Oxford comma. En dashes for ranges (2024–2026). No em dashes; use commas, colons or new sentences instead.
  - Single quotation marks for titles, double for direct quotes.

  The traits apply to any language. For Danish copy, follow standard Danish writing conventions instead of the English writing rules.

- **Decided by:** Lara
- **Why:** The traits come from the stakeholder and are the only tone-of-voice source from marketing. The reference project's writing rules don't conflict with them, and they make the traits concrete. The em dash ban is stated twice in `brand.html`.

### Label colour on photo posts

- **Conflict:** The social templates in the reference project mostly use orange labels, but `social.html` and `social-templates.jsx` make labels white over photos.
- **Decision:** Orange labels on ink and light posts, white labels on photo posts.
- **Decided by:** Lara
- **Why:** Orange labels don't read well over a photo under a 66% overlay.

### Corner radius

- **Conflict:** README mentions only 12 px and 24 px corners. `tokens.css` and `spacing.html` define 8, 12, 24 and 32 px plus pill.
- **Decision:** All five: 8 px for small badges and icon backings, 12 px up to 199 px wide, 24 px from 200 px wide and for photos, 32 px for large panels, pill for buttons and tags.
- **Decided by:** Lara
- **Why:** The tokens are the full system; README's rule is a summary of the two most common values.

### Minimum slide text size

- **Conflict:** `type.html` and `tokens.css` set slide body text at 20 px, but `type.html` also says never to go below 24 px on a 1920 × 1080 slide.
- **Decision:** Nothing below 24 px on slides, except the label, page number and footer. Slide body text uses `body-xl` (24 px). `body` (20 px) and `body-sm` (18 px) are for web pages and documents only.
- **Decided by:** Lara
- **Why:** Readability from the back of the room, compared side by side.

### Type class names and components

- **Conflict:** None in the reference; the server had renamed its type classes and drifted from its buttons, tags and quote.
- **Decision:** Use the reference names (`.tf-h1`, `.tf-h2`, `.tf-h3`, `.tf-body-sm`, `.tf-label-spaced`) and its four button variants (primary, ghost, ink, ink ghost), three tag variants (default, accent, ink) and quote (blue 700 mark, optional 48 px portrait). Ink buttons and tags use ink 950 instead of blue 900, following the body text colour decision.
- **Decided by:** Lara
- **Why:** Agents that know the reference project get the same API.

### Logo size on slides

- **Conflict:** The reference doesn't state a logo size; the slide kit renders it at 1% of the slide width. The server had said about 24 px and added a clear-space rule found in no source.
- **Decision:** About 19 px high (1% of 1920 px). No clear-space rule.
- **Decided by:** Lara
- **Why:** It matches the slide kit, and the clear-space rule was invented.

### Secondary text on dark backgrounds

- **Conflict:** The slide and social templates de-emphasised secondary text with three ad-hoc values: white at 70% and 80%, and `opacity: 0.72`. None were in the palette.
- **Decision:** One role, `text-meta-on-dark` (white at 70%), for captions, metadata and chrome on dark backgrounds. On light backgrounds, use the existing `text-meta` (ink 800).
- **Decided by:** Lasse
- **Why:** It keeps today's look with one named value, mirroring `text-meta` on light backgrounds.
