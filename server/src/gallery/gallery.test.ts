import { beforeAll, describe, expect, it } from "bun:test";
import { createGallery, type Gallery } from ".";

let gallery: Gallery;

beforeAll(async () => {
  gallery = await createGallery();
});

describe("createGallery", () => {
  it("links every tool page from the index", () => {
    expect(gallery.pages.size).toBeGreaterThan(0);
    for (const name of gallery.pages.keys()) expect(gallery.index).toContain(`href="/tools/${name}"`);
  });

  it("shows short titles, call names and variant counts on index cards", () => {
    expect(gallery.index).toContain(">Slide Template<");
    expect(gallery.index).toContain("<code>get_trifork_slide_template</code> · ");
    expect(gallery.index).toMatch(/get_trifork_slide_template<\/code> · \d+ variants/);
  });

  it("keeps card pictures outside the card link, preferring structured-output specimens", () => {
    const cards = gallery.index.match(/<li>[\s\S]*?<\/li>/g) ?? [];
    for (const card of cards) expect(card).not.toMatch(/<a [^>]*>[^<]*<(?:div|iframe)/);
    expect(gallery.index).toContain('<div class="card-visual" data-fit aria-hidden="true"><div class="specimen">');
    for (const frame of gallery.index.match(/<iframe [^>]*/g) ?? []) expect(frame).toContain('tabindex="-1"');
  });

  it("gives every card one picture, falling back to the tool's light-theme icon", () => {
    const cards = gallery.index.match(/<li>[\s\S]*?<\/li>/g) ?? [];
    for (const card of cards) expect(card.match(/class="card-visual"/g)).toHaveLength(1);
    const toneOfVoice = cards.find((card) => card.includes("get_trifork_tone_of_voice")) ?? "";
    expect(toneOfVoice).toMatch(/<div class="card-icon"><img src="https:\/\/brand\.trifork\.com[^"]+\.svg"/);
  });

  it("renders a section per argument set", () => {
    const page = gallery.pages.get("get_trifork_slide_template") ?? "";
    expect(page.match(/<section class="section">/g)?.length).toBeGreaterThan(1);
    expect(page).toContain("<code>layout: closing-logo</code>");
  });
});
