import type { Section } from "./brand";

const htmlBlock = /```html\n([\s\S]*?)\n```/g;

/** Splits Markdown into prose and locked `html` code blocks; `joinSections` reverses it byte for byte. */
export function parseSections(markdown: string): Section[] {
  const sections: Section[] = [];
  let at = 0;
  for (const match of markdown.matchAll(htmlBlock)) {
    if (match.index > at) sections.push({ kind: "markdown", markdown: markdown.slice(at, match.index) });
    sections.push({ kind: "html", html: match[1] ?? "" });
    at = match.index + match[0].length;
  }
  if (at < markdown.length) sections.push({ kind: "markdown", markdown: markdown.slice(at) });
  return sections;
}

export function joinSections(sections: Section[]): string {
  return sections.map((s) => (s.kind === "markdown" ? s.markdown : `\`\`\`html\n${s.html}\n\`\`\``)).join("");
}
