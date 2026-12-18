import { describe, expect, test } from "bun:test";
import { getSchema } from "@tiptap/core";
import { EditorState } from "@tiptap/pm/state";
import { lockedBlocks, lockedBlocksPlugin, parseProse, proseExtensions, serializeProse } from "@/admin/prose-markdown";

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

  test("drops empty paragraphs at the end", () => {
    const parsed = parseProse("Text.\n\n{{colors.rules}}\n");
    const doc = { ...parsed.doc, content: [...(parsed.doc.content ?? []), { type: "paragraph" }] };
    expect(serializeProse({ ...parsed, doc })).toBe("Text.\n\n{{colors.rules}}\n");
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

describe("locked blocks", () => {
  const schema = getSchema(proseExtensions);
  const state = () => {
    const { doc } = parseProse("Intro.\n\n{{social.formats}}\n\n```html\n<b>x</b>\n```\n\nOutro.");
    return EditorState.create({ schema, doc: schema.nodeFromJSON(doc), plugins: [lockedBlocksPlugin()] });
  };

  test("lists generated blocks and code in order", () => {
    expect(lockedBlocks(state().doc)).toEqual(["generatedBlock:social.formats", "lockedCode:```html\n<b>x</b>\n```"]);
  });

  test("text edits around them go through", () => {
    const before = state();
    expect(before.apply(before.tr.insertText("New ", 1)).doc.textContent).toStartWith("New Intro.");
  });

  test("deleting a locked block, or a range that contains one, is rejected", () => {
    const before = state();
    const blockPos = before.doc.child(0).nodeSize;
    expect(before.apply(before.tr.delete(blockPos, blockPos + 1)).doc.eq(before.doc)).toBe(true);
    expect(before.apply(before.tr.delete(0, before.doc.content.size)).doc.eq(before.doc)).toBe(true);
  });
});
