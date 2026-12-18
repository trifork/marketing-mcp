import type { Section } from "./brand";

/** Prose Markdown and locked `html` code blocks, joined back into one Markdown document. */
export function joinSections(sections: Section[]): string {
  return sections.map((s) => (s.kind === "markdown" ? s.markdown : `\`\`\`html\n${s.html}\n\`\`\``)).join("");
}
