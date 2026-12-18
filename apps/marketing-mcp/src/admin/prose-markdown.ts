import { Node, type AnyExtension, type JSONContent } from "@tiptap/core";
import { Table, TableKit } from "@tiptap/extension-table";
import { MarkdownManager } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { blockKeys } from "@/domain/blocks";

/** How a value chip is wrapped in the Markdown: plain, as inline code, or bold. */
export type ChipWrap = "" | "`" | "**";

const chipPattern = /^(`|\*\*)?\{\{([\w.-]+)\}\}(?:\1)/;

/** An inline `{{key}}` placeholder, shown as a value chip. */
export const ValueChip = Node.create({
  name: "valueChip",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  addAttributes: () => ({ key: { default: "" }, wrap: { default: "" } }),
  parseHTML: () => [{ tag: "span[data-value-chip]" }],
  renderHTML: ({ node }) => [
    "span",
    { "data-value-chip": node.attrs.key, "data-wrap": node.attrs.wrap, class: "value-chip" },
    node.attrs.key,
  ],
  markdownTokenizer: {
    name: "valueChip",
    level: "inline",
    start: (src: string) => src.search(/(`|\*\*)?\{\{/),
    tokenize: (src: string) => {
      const match = chipPattern.exec(src);
      // A wrap must close with the same characters, e.g. `{{key}}` or **{{key}}**.
      if (!match) return undefined;
      return { type: "valueChip", raw: match[0], key: match[2], wrap: match[1] ?? "" };
    },
  },
  parseMarkdown: (token) => ({ type: "valueChip", attrs: { key: token.key, wrap: token.wrap } }),
  renderMarkdown: (node: JSONContent) => {
    const wrap = (node.attrs?.wrap ?? "") as ChipWrap;
    return `${wrap}{{${node.attrs?.key}}}${wrap}`;
  },
});

const blockPattern = /^\{\{([\w.-]+)\}\}(?=\n|$)/;

/** A generated block such as `{{social.formats}}` on its own line: a locked card. */
export const GeneratedBlock = Node.create({
  name: "generatedBlock",
  group: "block",
  atom: true,
  draggable: false,
  addAttributes: () => ({ key: { default: "" } }),
  parseHTML: () => [{ tag: "div[data-generated-block]" }],
  renderHTML: ({ node }) => [
    "div",
    { "data-generated-block": node.attrs.key, class: "locked-block", contenteditable: "false" },
    `Generated: ${node.attrs.key}`,
  ],
  markdownTokenizer: {
    name: "generatedBlock",
    level: "block",
    // Paragraphs end where a block starts, so only point at a whole-line generated block.
    start: (src: string) => {
      for (const match of src.matchAll(/(?<=^|\n)\{\{([\w.-]+)\}\}(?=\n|$)/g)) {
        if (match[1] && blockKeys.includes(match[1])) return match.index;
      }
      return -1;
    },
    tokenize: (src: string) => {
      const match = blockPattern.exec(src);
      if (!match?.[1] || !blockKeys.includes(match[1])) return undefined;
      return { type: "generatedBlock", raw: match[0], key: match[1] };
    },
  },
  parseMarkdown: (token) => ({ type: "generatedBlock", attrs: { key: token.key } }),
  renderMarkdown: (node: JSONContent) => `{{${node.attrs?.key}}}`,
});

// The closing fence may follow the content directly, e.g. "```css\n{{tokens.css}}```".
const fencePattern = /^(```|~~~)[^\n]*\n[\s\S]*?\1[^\S\n]*(?=\n|$)/;

/** A fenced code block (HTML, CSS, …) kept verbatim and shown read-only: HTML and CSS aren't editable. */
export const LockedCode = Node.create({
  name: "lockedCode",
  group: "block",
  atom: true,
  draggable: false,
  addAttributes: () => ({ markdown: { default: "" } }),
  parseHTML: () => [{ tag: "pre[data-locked-code]" }],
  renderHTML: ({ node }) => [
    "pre",
    { "data-locked-code": "", class: "locked-block", contenteditable: "false" },
    node.attrs.markdown,
  ],
  markdownTokenizer: {
    name: "lockedCode",
    level: "block",
    start: (src: string) => src.search(/(?<=^|\n)(```|~~~)/),
    tokenize: (src: string) => {
      const match = fencePattern.exec(src);
      return match ? { type: "lockedCode", raw: match[0], markdown: match[0] } : undefined;
    },
  },
  parseMarkdown: (token) => ({ type: "lockedCode", attrs: { markdown: token.markdown } }),
  renderMarkdown: (node: JSONContent) => String(node.attrs?.markdown ?? ""),
});

/** The table renderer adds blank lines around the table; block nodes are already separated by one. */
const ProseTable = Table.extend({
  renderMarkdown(node, helpers, context) {
    return (this.parent?.(node, helpers, context) ?? "").replace(/^\n+|\n+$/g, "");
  },
});

/** Locked nodes: they can't be edited or deleted in the prose editor. */
export const lockedNodeTypes = ["generatedBlock", "lockedCode"] as const;

/** The editor schema: Markdown prose, value chips and locked blocks. No raw HTML or editable code blocks. */
export const proseExtensions: AnyExtension[] = [
  StarterKit.configure({ codeBlock: false, link: { openOnClick: false } }),
  TableKit.configure({ table: false }),
  ProseTable,
  ValueChip,
  GeneratedBlock,
  LockedCode,
];

export type ProseDoc = { doc: JSONContent; lead: string; trail: string };

/** Splits off the surrounding whitespace, which Markdown parsing drops but sections need (they are joined as-is). */
export function parseProse(markdown: string, manager: MarkdownManager = defaultManager()): ProseDoc {
  const lead = /^\s*/.exec(markdown)?.[0] ?? "";
  const body = markdown.slice(lead.length);
  const trail = /\s*$/.exec(body)?.[0] ?? "";
  return { doc: manager.parse(body.slice(0, body.length - trail.length)), lead, trail };
}

export function serializeProse({ doc, lead, trail }: ProseDoc, manager: MarkdownManager = defaultManager()): string {
  return `${lead}${manager.serialize(doc)}${trail}`;
}

let manager: MarkdownManager | undefined;

function defaultManager(): MarkdownManager {
  manager ??= new MarkdownManager({ extensions: proseExtensions, markedOptions: { gfm: true } });
  return manager;
}
