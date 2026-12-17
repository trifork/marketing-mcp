import { describe, expect, it } from "bun:test";
import { toolIcons } from ".";

describe("toolIcons", () => {
  it("returns the ink icon for light themes and the white icon for dark themes", () => {
    const [light, dark] = toolIcons("talk");
    expect(light).toMatchObject({ theme: "light", mimeType: "image/svg+xml" });
    expect(dark).toMatchObject({ theme: "dark", mimeType: "image/svg+xml" });
    expect(light?.src).not.toBe(dark?.src);
  });

  it("throws on an unknown icon name", () => {
    expect(() => toolIcons("no such icon")).toThrow("Unknown Trifork icon: no such icon");
  });
});
