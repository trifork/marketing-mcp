import { beforeAll, describe, expect, it } from "bun:test";
import { loadBrand } from "@/brand/load-brand.server";
import { createGallery, type Gallery } from ".";

let gallery: Gallery;

beforeAll(async () => {
  gallery = await createGallery(loadBrand());
});

describe("createGallery", () => {
  it("links every tool page from the index", () => {
    expect(gallery.pages.size).toBeGreaterThan(0);
    for (const name of gallery.pages.keys()) expect(gallery.index).toContain(`href="/tools/${name}"`);
  });

  it("shows short titles, call names and variant counts on index cards", () => {
    expect(gallery.index).toContain(">Slide template<");
    expect(gallery.index).toContain("<code>get_trifork_slide_template</code> · ");
    expect(gallery.index).toMatch(/get_trifork_slide_template<\/code> · \d+ variants/);
  });

  it("shows each tool's light-theme icon on its card, and no previews", () => {
    const cards = gallery.index.match(/<li>[\s\S]*?<\/li>/g) ?? [];
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards)
      expect(card.match(/<div class="card-icon"><img src="https:\/\/brand\.trifork\.com[^"]+\.svg"/g)).toHaveLength(1);
    expect(gallery.index).not.toContain("<iframe");
    expect(gallery.index).toContain(
      '<li><a href="/tools/get_trifork_tone_of_voice"><div class="card-icon"><img src="https://brand.trifork.com',
    );
    expect(gallery.index).toContain(">Tone of voice<");
  });

  it("renders a section per argument set", () => {
    const page = gallery.pages.get("get_trifork_slide_template") ?? "";
    expect(page.match(/<section class="section">/g)?.length).toBeGreaterThan(1);
    expect(page).toContain('<span class="tag">layout: closing-logo</span>');
  });
});
