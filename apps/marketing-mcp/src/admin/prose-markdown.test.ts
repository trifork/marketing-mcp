import { describe, expect, test } from "bun:test";
import { parseProse, serializeProse } from "@/admin/prose-markdown";

const roundTrip = (markdown: string) => serializeProse(parseProse(markdown));

describe("prose Markdown round-trip", () => {
  test.each([
    [
      "headings, lists and emphasis",
      "# Title\n\nSome *text* and **bold**.\n\n## Rules\n\n- One\n- Two\n\n1. First\n2. Second",
    ],
    [
      "value chips: plain, inline code and bold",
      "Use {{role.accent.color}} `{{role.accent}}`, on **{{font.family}}** only.",
    ],
    ["a chip inside a longer code span stays text", "CSS: `font-family: {{font.stack}};`"],
    ["generated blocks on their own line", "## Roles\n\n{{colors.roles}}\n\n## Rules\n\n{{colors.rules}}"],
    ["a generated-block key inline stays a chip", "Call it for: {{logos.companies}}."],
    ["fenced code, even with the fence closed on the content line", "Paste:\n\n```css\n{{tokens.css}}```"],
    ["fenced html", '```html\n<link rel="stylesheet" href="{{font.url}}" />\n```\n\nAfter.'],
    [
      "a padded table between paragraphs",
      "Intro.\n\n| Trait | What it means |\n| ----- | ------------- |\n| Calm  | No hype.      |\n\nOutro.",
    ],
    ["surrounding whitespace of a section", "\n\n## Buttons\n\nPills.\n"],
    ["a whitespace-only section", "\n"],
  ])("%s", (_, markdown) => {
    expect(roundTrip(markdown)).toBe(markdown);
  });

  test("parses chips, blocks and code as their own nodes", () => {
    const { doc } = parseProse("A {{x.y}} chip.\n\n{{social.formats}}\n\n```html\n<b>x</b>\n```");
    expect(doc.content?.map((n) => n.type)).toEqual(["paragraph", "generatedBlock", "lockedCode"]);
    expect(doc.content?.[0]?.content?.[1]).toEqual({ type: "valueChip", attrs: { key: "x.y", wrap: "" } });
  });

  test("typed HTML is stored as text, not markup", () => {
    const doc = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "<div>hi</div>" }] }] };
    expect(serializeProse({ doc, lead: "", trail: "" })).not.toContain("<div>");
  });

  test("an inserted chip is stored as {{key}}", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Accent: " },
            { type: "valueChip", attrs: { key: "role.accent", wrap: "`" } },
          ],
        },
      ],
    };
    expect(serializeProse({ doc, lead: "", trail: "\n" })).toBe("Accent: `{{role.accent}}`\n");
  });
});
