import { describe, expect, it } from "bun:test";
import { joinSections, parseSections } from "./sections";

const markdown = "# Title\n\nIntro.\n\n```html\n<a>{{role.accent}}</a>\n```\n\n## Next\n\n```css\na {}\n```\n";

describe("parseSections", () => {
  it("splits prose from locked HTML blocks", () => {
    expect(parseSections(markdown)).toEqual([
      { kind: "markdown", markdown: "# Title\n\nIntro.\n\n" },
      { kind: "html", html: "<a>{{role.accent}}</a>" },
      { kind: "markdown", markdown: "\n\n## Next\n\n```css\na {}\n```\n" },
    ]);
  });

  it("round-trips byte for byte through joinSections", () => {
    for (const text of [markdown, "```html\n<p>only</p>\n```", "no blocks", ""])
      expect(joinSections(parseSections(text))).toBe(text);
  });
});
