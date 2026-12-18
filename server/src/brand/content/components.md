# Trifork components

HTML snippets for Trifork-branded pages and slides. Every value is already filled in, so a snippet works on its own. Text sizes are for web pages; for slides, use the slide sizes from `get_trifork_typography`. Load Poppins once per page:

```html
<link rel="stylesheet" href="{{font.url}}" />
```

## Buttons

Pills in sentence case. Four variants: orange fill for the single most important action on a page, orange outline for other actions, and ink fill or ink outline where orange would compete.

```html
<style>
  .tf-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 14px 22px;
    border: 1.5px solid {{color.orange.500}};
    border-radius: {{radius.pill}};
    font: 500 16px/1 {{font.stack}};
    text-decoration: none;
    cursor: pointer;
    color: {{color.orange.500}};
    background: transparent;
  }
  .tf-btn--primary {
    background: {{color.orange.500}};
    color: {{color.white}};
  }
  .tf-btn--primary:hover {
    background: {{color.orange.600}};
    border-color: {{color.orange.600}};
  }
  .tf-btn--ink {
    background: {{color.ink.950}};
    border-color: {{color.ink.950}};
    color: {{color.white}};
  }
  .tf-btn--ink-ghost {
    border-color: {{color.ink.950}};
    color: {{color.ink.950}};
  }
</style>
<a class="tf-btn tf-btn--primary" href="#">Get in touch</a>
<a class="tf-btn" href="#">Download the deck</a>
<a class="tf-btn tf-btn--ink" href="#">Read the case</a>
<a class="tf-btn tf-btn--ink-ghost" href="#">See all cases</a>
```

## Tags

Small pills, under 24 px tall, so they never compete with body text.

```html
<style>
  .tf-tag {
    display: inline-flex;
    align-items: center;
    padding: 8px 12px;
    border: 1px solid {{color.ink.300}};
    border-radius: {{radius.pill}};
    font: 500 13px/1 {{font.stack}};
    background: {{color.white}};
    color: {{color.ink.950}};
  }
  .tf-tag--accent {
    background: {{color.orange.100}};
    border-color: {{color.orange.100}};
    color: {{color.orange.600}};
  }
  .tf-tag--ink {
    background: {{color.ink.950}};
    border-color: {{color.ink.950}};
    color: {{color.white}};
  }
</style>
<span class="tf-tag">Fintech</span>
<span class="tf-tag">Healthcare</span>
<span class="tf-tag tf-tag--accent">New</span>
<span class="tf-tag tf-tag--ink">Case</span>
```

## Label

The orange all-caps label that names a section. Two to four words.

```html
<div
  style="font: {{type.label-spaced.font}}; letter-spacing: {{type.label-spaced.tracking}}; text-transform: uppercase; color: {{role.accent}}"
>
  Case study
</div>
```

## Numeric callouts

Big numbers in Regular, ink 950. Orange only for one hero number per page or slide.

```html
<style>
  .tf-callouts {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 32px;
    font-family: {{font.stack}};
    color: {{color.ink.950}};
  }
  .tf-callout .num {
    font: {{type.display.font}};
    letter-spacing: {{type.display.tracking}};
  }
  .tf-callout .num.is-accent {
    color: {{color.orange.500}};
  }
  .tf-callout .label {
    font: 500 20px/1.3 {{font.stack}};
    margin-top: 16px;
  }
  .tf-callout .desc {
    font: {{type.caption.font}};
    color: {{role.text-meta}};
    margin-top: 8px;
  }
</style>
<div class="tf-callouts">
  <div class="tf-callout">
    <div class="num is-accent">14</div>
    <div class="label">Weeks to launch</div>
    <div class="desc">From kickoff to production.</div>
  </div>
  <div class="tf-callout">
    <div class="num">3×</div>
    <div class="label">Throughput</div>
    <div class="desc">After re-platforming.</div>
  </div>
</div>
```

## Cards

60% white cards on blue 100 backgrounds, with 24 px corners. On ink 950 backgrounds, use `{{role.card-dark}}` and white text.

```html
<style>
  .tf-cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 32px;
    padding: 48px;
    background: {{color.blue.100}};
    font-family: {{font.stack}};
  }
  .tf-card {
    padding: 32px;
    border-radius: {{radius.lg}};
    background: {{role.card-light}};
    color: {{color.ink.950}};
  }
  .tf-card img {
    width: 48px;
    height: 48px;
    margin-bottom: 32px;
  }
  .tf-card h3 {
    font: 500 24px/1.25 {{font.stack}};
    margin: 0 0 12px;
  }
  .tf-card p {
    font: {{type.body-sm.font}};
    margin: 0;
  }
</style>
<div class="tf-cards">
  <div class="tf-card">
    <h3>Distributed by design</h3>
    <p>We build systems that tolerate failure from day one, because regulated workloads can't afford downtime.</p>
  </div>
  <div class="tf-card">
    <h3>Applied AI</h3>
    <p>We ship models into production, where they meet real users and are measured against business outcomes.</p>
  </div>
  <div class="tf-card">
    <h3>Built to be operated</h3>
    <p>Observability, runbooks and on-call tooling are part of the brief from the start.</p>
  </div>
</div>
```

## Quote

Poppins Regular, ink 950, on a soft background, under a large blue 700 quote mark. No other quote font. If you have a portrait of the speaker, put it in a 48 px circle before the name; otherwise leave the avatar out, with no placeholder.

```html
<figure
  style="margin: 0; padding: 48px 56px; border-radius: {{radius.lg}}; background: {{color.blue.100}}; font-family: {{font.stack}}; color: {{color.ink.950}}"
>
  <div style="font: 500 96px/0.7 {{font.stack}}; color: {{color.blue.700}}; margin: 0 0 -8px -4px">“</div>
  <blockquote style="margin: 0 0 32px; font: 400 32px/1.35 {{font.stack}}; letter-spacing: -0.01em">
    The team understood both the technology and the clinical reality.
  </blockquote>
  <figcaption style="display: flex; align-items: center; gap: 16px">
    <img
      src="{{photo.office}}"
      alt=""
      style="width: 48px; height: 48px; border-radius: 50%; object-fit: cover; flex-shrink: 0"
    />
    <div style="font: 400 16px/1.4 {{font.stack}}">
      <b style="display: block; font-weight: 500">Anna Jensen</b>
      CIO, Region Midt
    </div>
  </figcaption>
</figure>
```

## Photo with overlay

A flat ink 950 overlay: 90% on slides and pages, 66% on social posts. No gradients.

```html
<div
  style="position: relative; overflow: hidden; border-radius: {{radius.lg}}; aspect-ratio: 16 / 9; font-family: {{font.stack}}"
>
  <img
    src="{{photo.office}}"
    alt=""
    style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover"
  />
  <div style="position: absolute; inset: 0; background: {{role.overlay-slide}}"></div>
  <p
    style="position: absolute; left: 48px; right: 48px; bottom: 48px; margin: 0; font: 400 48px/1.15 {{font.stack}}; color: {{color.white}}"
  >
    Software that ships, then keeps shipping.
  </p>
</div>
```

## Slide chrome

Label top-left, page number bottom-left and logo bottom-right, all at the 80 px margin. Use `get_trifork_slide_template` for complete slides.

```html
<style>
  .tf-logo svg {
    display: block;
    height: 100%;
    width: auto;
  }
</style>
<div
  style="position: relative; width: {{slide.width}}; height: {{slide.height}}; background: {{color.blue.100}}; font-family: {{font.stack}}; color: {{color.ink.950}}"
>
  <div
    style="position: absolute; top: {{slide.margin}}; left: {{slide.margin}}; font: {{type.label-spaced.font}}; letter-spacing: {{type.label-spaced.tracking}}; text-transform: uppercase; color: {{role.accent}}"
  >
    Approach
  </div>
  <div style="position: absolute; bottom: {{slide.margin}}; left: {{slide.margin}}; font: {{type.caption.font}}">
    05 <span style="margin-left: 32px; color: {{role.text-meta}}">Capital markets, 2026</span>
  </div>
  <div
    class="tf-logo"
    style="position: absolute; bottom: {{slide.margin}}; right: {{slide.margin}}; height: {{slide.logoHeight}}"
  >
    {{logo.positive}}
  </div>
</div>
```
