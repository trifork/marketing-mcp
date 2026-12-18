import { describe, expect, it } from "bun:test";
import { v1ToV2 } from "@/upgrades/v1-to-v2";

describe("v1ToV2", () => {
  const v1 = { schemaVersion: 1, colors: { white: "#FFFFFF" }, content: { toneOfVoice: "# Tone" } };

  it("adds the icon, imagery and logo guidance as content templates and keeps the rest", () => {
    const { content, ...rest } = v1ToV2(v1) as typeof v1 & { content: Record<string, string> };
    expect(rest).toEqual({ schemaVersion: 1, colors: { white: "#FFFFFF" } });
    expect(content.toneOfVoice).toBe("# Tone");
    expect(content.icons).toStartWith("# Trifork icons\n");
    expect(content.imagery).toStartWith("# Trifork imagery\n");
    expect(content.logos).toStartWith("# Trifork logos\n");
  });

  it("uses placeholders instead of brand values in the moved guidance", () => {
    const { content } = v1ToV2(v1) as unknown as { content: Record<string, string> };
    expect(content.icons).toContain("{{role.text.color}} `{{role.text}}`");
    expect(content.imagery).toContain("{{radius.lg.value}} px corners");
    expect(content.logos).toContain("{{slide.chrome.logo}}");
  });

  it("does not mutate its input", () => {
    const input = structuredClone(v1);
    v1ToV2(input);
    expect(input).toEqual(v1);
  });
});
