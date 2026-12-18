import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import { resolveColor, toolIcons } from "./values";

const brand = createTestBrand();

describe("toolIcons", () => {
  it("returns the ink icon for light themes and the white icon for dark themes", () => {
    const [light, dark] = toolIcons(brand, "talk");
    expect(light).toMatchObject({
      theme: "light",
      mimeType: "image/svg+xml",
      src: "https://example.com/icons/dark/talk.svg",
    });
    expect(dark).toMatchObject({
      theme: "dark",
      mimeType: "image/svg+xml",
      src: "https://example.com/icons/light/talk.svg",
    });
    expect(light?.src).not.toBe(dark?.src);
  });

  it("throws on an unknown icon name", () => {
    expect(() => toolIcons(brand, "no such icon")).toThrow("Unknown Trifork icon: no such icon");
  });
});

describe("resolveColor", () => {
  it("resolves palette steps, white, black and alpha", () => {
    expect(resolveColor(brand.colors, "blue 500")).toBe("#0000AA");
    expect(resolveColor(brand.colors, "white")).toBe("#FFFFFF");
    expect(resolveColor(brand.colors, "black 10%")).toBe("rgba(0, 0, 0, 0.1)");
    expect(resolveColor(brand.colors, "ink 900 50%")).toBe("rgba(17, 17, 17, 0.5)");
  });

  it("throws on a colour that isn't in the palette", () => {
    expect(() => resolveColor(brand.colors, "green 500")).toThrow("Unknown colour: green 500");
  });
});
