# Trifork social post guidelines

LinkedIn posts use the same palette, Poppins and tone of voice as everything else. The grammar is narrow: one label, one title, one or two lines of metadata, and a flat background.

## Anatomy

A post has four parts in fixed positions:

1. **Label** (eyebrow), pinned top-left. ALL CAPS, Poppins SemiBold 600, 0.15em letter spacing. Two to four words that name the post type ("UPCOMING EVENT", "WE'RE HIRING", "CASE · AVIATION"). Never content, and never two labels.
2. **Title**, anchored top, centre or bottom. Poppins Regular, sentence case, no orange.
3. **Metadata**, pinned to the bottom: date, place, name, role.
4. **Logo**, optional. Leave it out by default; LinkedIn already shows the company avatar. Add it only when the image will be shared outside the feed.

## Formats

| Format    | Size        | Padding | Use                                        |
| --------- | ----------- | ------- | ------------------------------------------ |
| Square    | 1200 × 1200 | 96 px   | Feed default; works in carousels.          |
| Portrait  | 1200 × 1500 | 96 px   | Maximum height in the feed.                |
| Landscape | 1200 × 627  | 64 px   | Link previews, articles and event headers. |
| Story     | 1080 × 1920 | 96 px   | Stories and reels.                         |

## Title sizes

Pick the size by title length (characters). Shorter titles get bigger type.

| Length | Square | Portrait | Landscape | Story |
| ------ | ------ | -------- | --------- | ----- |
| ≤ 18   | 156    | 156      | 96        | 184   |
| ≤ 36   | 128    | 132      | 80        | 156   |
| ≤ 56   | 104    | 108      | 68        | 128   |
| ≤ 80   | 88     | 92       | 56        | 104   |
| ≤ 110  | 72     | 76       | 48        | 84    |
| ≤ 160  | 60     | 64       | 42        | 72    |
| > 160  | 52     | 54       | 38        | 62    |

Body text: 36 px (square, portrait), 26 px (landscape), 44 px (story). Metadata: 30, 24 and 40 px, Medium.

## Backgrounds

Three modes, no others:

- **Ink** (`{{color.ink.950}}`) for announcements. White text, orange label.
- **Light** (`{{color.blue.100}}`) for reflection. Ink 950 text, orange label.
- **Photo** for moments that earn one. A real Trifork photo under a flat ink 950 overlay at 66% (`{{role.overlay-social}}`). White text and a white label (orange labels don't hold up over photos).

## Rules

- No orange in the title: no orange words and no orange full stops. Orange is only for the label (except on photo posts, where it is white), the quote mark, the stat number, list markers and speaker company names.
- No gradients over photos.
- Sentence case titles. ALL CAPS only in the label.
- No emoji, no exclamation marks, no superlatives. Specifics over adjectives.
- Real Trifork photography only; no stock handshakes.
- Carousels: one idea per page, the same format across the set, and a first page that earns the swipe.

## Card templates

Square (1200 × 1200) cards for the six post types. Replace the copy and keep the structure. For other formats, change the size, padding and title size from the tables above.

### Event (ink)

```html
<link rel="stylesheet" href="{{font.url}}" />
<div
  style="position: relative; width: 1200px; height: 1200px; padding: 96px; box-sizing: border-box; display: flex; flex-direction: column; background: {{color.ink.950}}; color: {{color.white}}; font-family: {{font.stack}}"
>
  <div
    style="font: 600 24px/1.1 {{font.stack}}; letter-spacing: 0.15em; text-transform: uppercase; color: {{color.orange.500}}"
  >
    Upcoming event
  </div>
  <div style="flex: 1; display: flex; flex-direction: column; justify-content: flex-end; padding: 32px 0 24px">
    <h2 style="margin: 0; font: 400 104px/1.08 {{font.stack}}; letter-spacing: -0.02em">Join us at GOTO Aarhus 2027</h2>
  </div>
  <div style="display: flex; flex-direction: column; gap: 14px; font: 500 30px/1.3 {{font.stack}}">
    <span>12–14 May 2027</span>
    <span>Aarhus Concert Hall</span>
  </div>
</div>
```

### Quote (light)

```html
<link rel="stylesheet" href="{{font.url}}" />
<div
  style="position: relative; width: 1200px; height: 1200px; padding: 96px; box-sizing: border-box; display: flex; flex-direction: column; background: {{color.blue.100}}; color: {{color.ink.950}}; font-family: {{font.stack}}"
>
  <div
    style="font: 600 24px/1.1 {{font.stack}}; letter-spacing: 0.15em; text-transform: uppercase; color: {{color.orange.500}}"
  >
    Customer voice
  </div>
  <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 32px 0 24px">
    <div style="font: 400 200px/0.62 {{font.stack}}; color: {{color.orange.500}}; margin-bottom: -32px">“</div>
    <div style="font: 400 72px/1.12 {{font.stack}}; letter-spacing: -0.02em">
      The team understood both the technology and the clinical reality.
    </div>
  </div>
  <div style="display: flex; flex-direction: column; gap: 4px">
    <div style="font: 500 34px/1.2 {{font.stack}}">Anna Jensen</div>
    <div style="font: 400 26px/1.25 {{font.stack}}; opacity: 0.72">CIO, Region Midt</div>
  </div>
</div>
```

### Stat (ink)

```html
<link rel="stylesheet" href="{{font.url}}" />
<div
  style="position: relative; width: 1200px; height: 1200px; padding: 96px; box-sizing: border-box; display: flex; flex-direction: column; background: {{color.ink.950}}; color: {{color.white}}; font-family: {{font.stack}}"
>
  <div
    style="font: 600 24px/1.1 {{font.stack}}; letter-spacing: 0.15em; text-transform: uppercase; color: {{color.orange.500}}"
  >
    By the numbers
  </div>
  <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 28px; padding: 32px 0 24px">
    <div style="display: flex; align-items: baseline; gap: 16px; color: {{color.orange.500}}">
      <span style="font: 400 360px/0.92 {{font.stack}}; letter-spacing: -0.04em">81</span>
      <span style="font: 400 108px/1 {{font.stack}}; letter-spacing: -0.02em">%</span>
    </div>
    <div style="font: 400 52px/1.25 {{font.stack}}; max-width: 88%">fewer manual steps in the referral process.</div>
  </div>
  <div style="font: 500 30px/1.3 {{font.stack}}">Region Midt, 2026</div>
</div>
```

### Job opening (light)

```html
<link rel="stylesheet" href="{{font.url}}" />
<div
  style="position: relative; width: 1200px; height: 1200px; padding: 96px; box-sizing: border-box; display: flex; flex-direction: column; background: {{color.blue.100}}; color: {{color.ink.950}}; font-family: {{font.stack}}"
>
  <div
    style="font: 600 24px/1.1 {{font.stack}}; letter-spacing: 0.15em; text-transform: uppercase; color: {{color.orange.500}}"
  >
    We're hiring
  </div>
  <div
    style="flex: 1; display: flex; flex-direction: column; justify-content: flex-start; gap: 40px; padding: 32px 0 24px"
  >
    <h2 style="margin: 0; font: 400 104px/1.08 {{font.stack}}; letter-spacing: -0.02em">
      Build healthcare software with us
    </h2>
    <div style="display: flex; flex-direction: column; gap: 28px; font: 400 38px/1.3 {{font.stack}}">
      <div><span style="color: {{color.orange.500}}; margin-right: 28px">›</span>Senior backend developer</div>
      <div><span style="color: {{color.orange.500}}; margin-right: 28px">›</span>Product designer</div>
    </div>
  </div>
  <div style="font: 500 30px/1.3 {{font.stack}}">Aarhus and Copenhagen</div>
</div>
```

### News (photo)

```html
<link rel="stylesheet" href="{{font.url}}" />
<div
  style="position: relative; width: 1200px; height: 1200px; overflow: hidden; color: {{color.white}}; font-family: {{font.stack}}"
>
  <img
    src="{{photo.office}}"
    alt=""
    style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover"
  />
  <div style="position: absolute; inset: 0; background: {{role.overlay-social}}"></div>
  <div
    style="position: absolute; inset: 0; padding: 96px; box-sizing: border-box; display: flex; flex-direction: column"
  >
    <div
      style="font: 600 24px/1.1 {{font.stack}}; letter-spacing: 0.15em; text-transform: uppercase; color: {{color.white}}"
    >
      News
    </div>
    <div
      style="flex: 1; display: flex; flex-direction: column; justify-content: flex-end; gap: 40px; padding: 32px 0 24px"
    >
      <h2 style="margin: 0; font: 400 88px/1.08 {{font.stack}}; letter-spacing: -0.02em">
        We are opening a new office in Zurich
      </h2>
      <p style="margin: 0; font: 400 36px/1.45 {{font.stack}}; max-width: 92%">
        40 engineers, close to our Swiss partners.
      </p>
    </div>
    <div style="font: 500 30px/1.3 {{font.stack}}">March 2027</div>
  </div>
</div>
```

### Case story (photo)

```html
<link rel="stylesheet" href="{{font.url}}" />
<div
  style="position: relative; width: 1200px; height: 1200px; overflow: hidden; color: {{color.white}}; font-family: {{font.stack}}"
>
  <img
    src="{{photo.building}}"
    alt=""
    style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover"
  />
  <div style="position: absolute; inset: 0; background: {{role.overlay-social}}"></div>
  <div
    style="position: absolute; inset: 0; padding: 96px; box-sizing: border-box; display: flex; flex-direction: column"
  >
    <div
      style="font: 600 24px/1.1 {{font.stack}}; letter-spacing: 0.15em; text-transform: uppercase; color: {{color.white}}"
    >
      Case · Healthcare
    </div>
    <div style="flex: 1; display: flex; flex-direction: column; justify-content: flex-end; padding: 32px 0 24px">
      <h2 style="margin: 0; font: 400 88px/1.08 {{font.stack}}; letter-spacing: -0.02em">
        How Region Midt cut manual steps by 81%
      </h2>
    </div>
    <div style="display: flex; gap: 48px; font: 500 30px/1.3 {{font.stack}}">
      <span>Region Midt</span>
      <span style="font-weight: 400">Read the case on trifork.com</span>
    </div>
  </div>
</div>
```
