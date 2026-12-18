import { describe, expect, it } from "bun:test";
import { joinSections } from "./sections";

describe("joinSections", () => {
  it("joins prose and locked HTML blocks into Markdown", () => {
    expect(
      joinSections([
        { kind: "markdown", markdown: "# Title\n\n" },
        { kind: "html", html: "<a>{{role.accent}}</a>" },
        { kind: "markdown", markdown: "\n" },
      ]),
    ).toBe("# Title\n\n```html\n<a>{{role.accent}}</a>\n```\n");
  });
});
