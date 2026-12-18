import type { Brand } from "@/domain/brand";
import { htmlDocument } from "@/domain/html-document";
import { tokenRules } from "@/domain/tokens-css";
import { previewScript } from "./render-markdown";
import { specimenCss } from "./specimens";
import { escapeHtml } from "./escape-html";

export type ToolSummary = {
  name: string;
  title?: string;
  description?: string;
  icons?: { src: string; theme?: "light" | "dark" }[];
};
export type ToolCard = ToolSummary & { variants: number };
export type ToolSection = { args: Record<string, string>; html: string };

const css = (brand: Brand) => `${tokenRules(brand)}
${specimenCss}
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  background: var(--tf-background-soft);
}
a {
  color: inherit;
}
main,
.hero > div {
  max-width: 1280px;
  margin: 0 auto;
  padding: var(--tf-s-6) var(--tf-s-8);
}
.hero {
  background: var(--tf-slide-dark);
}
.hero > div {
  padding-block: var(--tf-s-7);
}
.hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--tf-s-7);
}
.hero svg {
  display: block;
  height: ${brand.layout.slide.logoHeight}px;
  width: auto;
}
.back {
  font-size: var(--tf-fs-caption);
  text-decoration: none;
}
.back:hover {
  text-decoration: underline;
}
.hero h1 {
  margin: var(--tf-s-3) 0;
}
.hero p {
  margin: 0;
}
.tools {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--tf-s-4);
  padding: 0;
  list-style: none;
}
.tools a {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid transparent;
  border-radius: var(--tf-r-lg);
  background: var(--tf-card-light);
  text-decoration: none;
}
.tools a:hover {
  border-color: var(--tf-rule-light);
  background: var(--tf-white);
}
.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 160px;
  background: var(--tf-slide-light);
}
.card-icon img {
  height: var(--tf-s-8);
}
.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: var(--tf-s-5);
}
.card-meta {
  display: flex;
  justify-content: space-between;
  gap: var(--tf-s-3);
  margin-top: auto;
  padding-top: var(--tf-s-4);
  color: var(--tf-text-meta);
  font-size: var(--tf-fs-caption);
}
.hero code,
.card-meta code {
  font-family: var(--tf-font);
}
.card-meta span:first-child {
  overflow-wrap: anywhere;
}
.card-meta span:last-child {
  transition: transform 0.2s;
}
.tools a:hover .card-meta span:last-child {
  transform: translateX(var(--tf-s-1));
}
@media (max-width: 640px) {
  main,
  .hero > div {
    padding-inline: var(--tf-s-4);
  }
  .hero h1 {
    font-size: var(--tf-fs-h2);
  }
}
.tools p {
  margin: var(--tf-s-2) 0 0;
  color: var(--tf-text-meta);
}
.section {
  display: block;
  margin-bottom: var(--tf-s-6);
  padding: var(--tf-s-5);
  border-radius: var(--tf-r-lg);
  background: var(--tf-card-light);
  text-decoration: none;
}
.section h1 {
  margin: 0 0 var(--tf-s-4);
}
.section h2 {
  margin: var(--tf-s-6) 0 var(--tf-s-3);
}
.section h3 {
  font-weight: 500;
  margin: var(--tf-s-5) 0 var(--tf-s-3);
}
.args {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tf-s-2);
  margin-bottom: var(--tf-s-4);
}
.tag {
  display: inline-flex;
  padding: var(--tf-s-2) var(--tf-s-3);
  border: 1px solid var(--tf-ink-300);
  border-radius: var(--tf-r-pill);
  background: var(--tf-white);
  font-size: var(--tf-fs-caption);
  font-weight: 500;
  line-height: 1;
}
h1 code,
h2 code,
h3 code {
  font-family: var(--tf-font);
  font-size: inherit;
}
td code {
  white-space: nowrap;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  padding: var(--tf-s-2) var(--tf-s-3) var(--tf-s-2) 0;
  border-bottom: 1px solid var(--tf-rule-light);
  text-align: left;
  vertical-align: top;
}
th {
  font-weight: 500;
}
code {
  font-size: 0.9em;
}
pre {
  overflow-x: auto;
  padding: var(--tf-s-3);
  border-radius: var(--tf-r-md);
  background: var(--tf-blue-50);
  font-size: var(--tf-fs-caption);
}
details.source {
  margin: var(--tf-s-3) 0 var(--tf-s-5);
}
details.source summary {
  cursor: pointer;
  color: var(--tf-text-meta);
}
.swatch {
  display: inline-block;
  width: 1em;
  height: 1em;
  margin-right: var(--tf-s-2);
  border: 1px solid var(--tf-rule-light);
  border-radius: var(--tf-r-sm);
  vertical-align: -0.15em;
}
.preview-frame {
  overflow: hidden;
  border-radius: var(--tf-r-lg);
}
.preview {
  display: block;
  width: 100%;
  border: 0;
  transform-origin: 0 0;
}
.svg-preview,
.thumbnail {
  display: inline-flex;
  overflow: hidden;
  border-radius: var(--tf-r-md);
}
.on-light,
.on-dark {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--tf-s-4);
  background: var(--tf-slide-light);
}
.on-dark {
  background: var(--tf-slide-dark);
}
.svg-preview img {
  height: 48px;
  max-width: 320px;
}
.thumbnail .on-light,
.thumbnail .on-dark {
  padding: var(--tf-s-2);
}
.thumbnail img {
  display: block;
  height: 40px;
}
.thumbnail > img {
  height: 96px;
}
.thumbnails {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tf-s-2);
  margin: var(--tf-s-2) 0;
}
.thumbnails .on-light,
.thumbnails .on-dark {
  padding: var(--tf-s-3) var(--tf-s-4);
}
.tile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: var(--tf-s-4) var(--tf-s-3);
  margin: var(--tf-s-3) 0 var(--tf-s-5);
  padding: 0;
  list-style: none;
}
.tile-grid li {
  display: flex;
  flex-direction: column;
  gap: var(--tf-s-2);
  color: var(--tf-text-meta);
  font-size: var(--tf-fs-caption);
}
.tile-grid .thumbnail {
  display: flex;
  height: 120px;
}
.tile-grid .thumbnail > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.tile-grid .on-light,
.tile-grid .on-dark {
  flex: 1;
}
.tile-grid .thumbnail span img {
  height: 48px;
}
`;

type Hero = { heading: string; intro: string; size: "tf-h1" | "tf-h2"; back?: boolean };

function page(brand: Brand, title: string, hero: Hero, body: string): string {
  const back = hero.back ? `<a class="back tf-on-dark" href="/">← All tools</a>` : "";
  return htmlDocument(
    brand,
    `<div class="hero"><div><div class="hero-top"><a href="/" aria-label="Trifork Marketing MCP">${brand.logos.trifork.negative}</a>${back}</div>
<div class="tf-label-spaced">Trifork Marketing MCP</div>
<h1 class="${hero.size} tf-on-dark">${hero.heading}</h1>
<p class="tf-body tf-on-dark">${hero.intro}</p></div></div>
<main class="tf-body-sm">
${body}
</main>
${previewScript}`,
    css(brand),
  ).replace("<head>", `<head>\n<title>${escapeHtml(title)}</title>`);
}

/** Card titles drop the brand prefix every tool shares; tool pages keep the full title. */
const shortTitle = (title: string) => {
  const short = title.replace(/^Trifork\s+/, "");
  return short.charAt(0).toUpperCase() + short.slice(1);
};

function toolCard(tool: ToolCard): string {
  const icon = tool.icons?.find((i) => i.theme !== "dark")?.src;
  const picture = icon ? `<div class="card-icon"><img src="${escapeHtml(icon)}" alt="" /></div>` : "";
  const variants = tool.variants > 1 ? ` · ${tool.variants} variants` : "";
  return `<li><a href="/tools/${tool.name}">${picture}<div class="card-body"><div class="tf-h3">${escapeHtml(shortTitle(tool.title ?? tool.name))}</div><p>${escapeHtml(tool.description ?? "")}</p><div class="card-meta"><span><code>${escapeHtml(tool.name)}</code>${variants}</span><span>→</span></div></div></a></li>`;
}

export function indexPage(brand: Brand, tools: ToolCard[]): string {
  const hero: Hero = {
    heading: "Everything agents get from this server",
    intro: "Brand rules, assets and templates as MCP tools. Connect agents to <code>/mcp</code>.",
    size: "tf-h1",
  };
  return page(brand, "Trifork Marketing MCP", hero, `<ul class="tools">\n${tools.map(toolCard).join("\n")}\n</ul>`);
}

const argTags = (args: Record<string, string>) =>
  Object.entries(args)
    .map(([key, value]) => `<span class="tag">${escapeHtml(`${key}: ${value}`)}</span>`)
    .join("");

/** Tool Markdown headings take the web type roles from the design tokens. */
const headingRoles: Record<string, string> = { "1": "tf-h2", "2": "tf-h3", "3": "tf-body" };
const withTypeRoles = (html: string) =>
  html.replaceAll(/<h([1-3])>/g, (_, level: string) => `<h${level} class="${headingRoles[level]}">`);

export function toolPage(brand: Brand, tool: ToolSummary, sections: ToolSection[]): string {
  const body = sections.map(
    ({ args, html }) =>
      `<section class="section">${Object.keys(args).length ? `<div class="args">${argTags(args)}</div>` : ""}${withTypeRoles(html)}</section>`,
  );
  const title = tool.title ?? tool.name;
  const hero: Hero = {
    heading: escapeHtml(title),
    intro: escapeHtml(tool.description ?? ""),
    size: "tf-h2",
    back: true,
  };
  return page(brand, title, hero, body.join("\n"));
}
