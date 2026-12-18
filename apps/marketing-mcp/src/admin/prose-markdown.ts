import { Extension, Node, type AnyExtension, type JSONContent } from "@tiptap/core";
import type { Node as PmNode } from "@tiptap/pm/model";
import { Plugin } from "@tiptap/pm/state";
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
  // Copy and paste inside the editor keeps chips; an unknown key is reported before saving.
  parseHTML: () => [
    {
      tag: "span[data-value-chip]",
      getAttrs: (el) => ({ key: el.getAttribute("data-value-chip") ?? "", wrap: el.getAttribute("data-wrap") ?? "" }),
    },
  ],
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
  // No parse rules: pasted HTML can't create or fake a locked block.
  parseHTML: () => [],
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
  parseHTML: () => [],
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

const lockedNodeTypes = new Set(["generatedBlock", "lockedCode"]);

/** The locked blocks in a document, in order, as their Markdown. */
export function lockedBlocks(doc: PmNode): string[] {
  const blocks: string[] = [];
  doc.descendants((node) => {
    if (lockedNodeTypes.has(node.type.name)) blocks.push(`${node.type.name}:${node.attrs.key ?? node.attrs.markdown}`);
  });
  return blocks;
}

/** Rejects any edit that removes, adds or changes a locked block: generated blocks and HTML/CSS stay as they are. */
export const lockedBlocksPlugin = () =>
  new Plugin({
    filterTransaction: (tr, state) =>
      !tr.docChanged || lockedBlocks(state.doc).join("\n") === lockedBlocks(tr.doc).join("\n"),
  });

const LockedBlocks = Extension.create({ name: "lockedBlocks", addProseMirrorPlugins: () => [lockedBlocksPlugin()] });

/**
 * The editor schema: Markdown prose, value chips and locked blocks. No raw HTML or editable code blocks, and no
 * trailing-node paragraph, which would change the Markdown of a text that ends in a list or block.
 */
export const proseExtensions: AnyExtension[] = [
  StarterKit.configure({ codeBlock: false, trailingNode: false, link: { openOnClick: false } }),
  TableKit.configure({ table: false }),
  ProseTable,
  ValueChip,
  GeneratedBlock,
  LockedCode,
  LockedBlocks,
];

export type ProseDoc = { doc: JSONContent; lead: string; trail: string };

/** Splits off the surrounding whitespace, which Markdown parsing drops but sections need (they are joined as-is). */
export function parseProse(markdown: string, manager: MarkdownManager = defaultManager()): ProseDoc {
  const lead = /^\s*/.exec(markdown)?.[0] ?? "";
  const body = markdown.slice(lead.length);
  const trail = /\s*$/.exec(body)?.[0] ?? "";
  return { doc: manager.parse(body.slice(0, body.length - trail.length)), lead, trail };
}

const isEmptyParagraph = (node: JSONContent) => node.type === "paragraph" && !node.content?.length;

/** Empty paragraphs at the end (e.g. typed after a block, then deleted) carry no Markdown, so they're dropped. */
export function serializeProse({ doc, lead, trail }: ProseDoc, manager: MarkdownManager = defaultManager()): string {
  const content = [...(doc.content ?? [])];
  while (content.length > 0 && isEmptyParagraph(content.at(-1)!)) content.pop();
  return `${lead}${manager.serialize({ ...doc, content })}${trail}`;
}

let manager: MarkdownManager | undefined;

function defaultManager(): MarkdownManager {
  manager ??= new MarkdownManager({ extensions: proseExtensions, markedOptions: { gfm: true } });
  return manager;
}
