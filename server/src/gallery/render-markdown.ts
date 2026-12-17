import { htmlDocument } from "../brand/html-document";
import { tokenRules } from "../brand/tokens-css";

const entities: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&amp;": "&" };
const decode = (html: string) => html.replaceAll(/&(?:lt|gt|quot|#39|amp);/g, (entity) => entities[entity] ?? entity);
const escapeAttr = (text: string) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

/** Reports the content size to the gallery page, which scales the iframe to fit (see `previewScript`). */
const measureScript = `<script>
const post = () => {
  const { paddingRight } = getComputedStyle(document.body);
  const right = Math.max(0, ...Array.from(document.body.children, (child) => child.getBoundingClientRect().right));
  const width = Math.max(document.body.scrollWidth, Math.ceil(right + parseFloat(paddingRight)));
  parent.postMessage({ type: "tf-gallery-size", width, height: document.body.scrollHeight }, "*");
};
addEventListener("load", post);
new ResizeObserver(post).observe(document.body);
</script>`;

export const previewScript = `<script>
addEventListener("message", (event) => {
  const { type, width, height } = event.data ?? {};
  const valid = (size) => Number.isFinite(size) && size > 0 && size <= 10000;
  if (type !== "tf-gallery-size" || !valid(width) || !valid(height)) return;
  for (const frame of document.querySelectorAll("iframe.preview")) {
    if (frame.contentWindow !== event.source) continue;
    // Inside a [data-fit] box (index cards) the whole preview fits the box; elsewhere it fits the width.
    const box = frame.closest("[data-fit]");
    const style = box && getComputedStyle(box);
    const fitWidth = box ? box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) : frame.parentElement.clientWidth;
    const fitHeight = box ? box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) : Infinity;
    const scale = Math.min(1, fitWidth / width, fitHeight / height);
    if (box) frame.parentElement.style.width = width * scale + "px";
    frame.style.width = width + "px";
    frame.style.height = height + "px";
    frame.style.transform = "scale(" + scale + ")";
    frame.parentElement.style.height = height * scale + "px";
  }
});
</script>`;

const snippetCss = `${tokenRules}
body {
  margin: 0;
  padding: var(--tf-s-4);
}`;

function htmlPreview(html: string): string {
  const isDocument = /^<!doctype html>/i.test(html.trimStart());
  if (!isDocument && html.replaceAll(/<link[^>]*>|<style[\s\S]*?<\/style>/g, "").trim() === "") return "";
  const doc = isDocument ? html : htmlDocument(html, snippetCss);
  const closing = /<\/body\s*>|<\/html\s*>/i.exec(doc);
  const at = closing?.index ?? doc.length;
  const measured = `${doc.slice(0, at)}${measureScript}\n${doc.slice(at)}`;
  return `<div class="preview-frame"><iframe class="preview" sandbox="allow-scripts" loading="lazy" title="Preview" srcdoc="${escapeAttr(measured)}"></iframe></div>`;
}

/** Logos and icons come in positive and negative variants; the heading above them names the background they're for. */
type Background = "light" | "dark" | "both";

function backgroundFor(heading: string): Background {
  if (/dark backgrounds/i.test(heading)) return "dark";
  if (/light backgrounds/i.test(heading)) return "light";
  return "both";
}

function onBackground(src: string, background: Background): string {
  const img = `<img src="${escapeAttr(src)}" alt="" loading="lazy" />`;
  const tiles = background === "both" ? ["light", "dark"] : [background];
  return tiles.map((tile) => `<span class="on-${tile}">${img}</span>`).join("");
}

const svgPreview = (svg: string, background: Background) =>
  `<div class="svg-preview">${onBackground(`data:image/svg+xml,${encodeURIComponent(svg)}`, background)}</div>`;

const collapsedLanguages = new Set(["html", "svg", "css"]);

function codeBlock(language: string, escaped: string, background: Background): string {
  const code = `<pre><code class="language-${language}">${escaped}</code></pre>`;
  const source = decode(escaped).trim();
  const preview = language === "html" ? htmlPreview(source) : language === "svg" ? svgPreview(source, background) : "";
  if (!collapsedLanguages.has(language)) return code;
  return `${preview}<details class="source"><summary>${language.toUpperCase()}</summary>${code}</details>`;
}

const imageLink = /<a href="(https:\/\/[^"]+\.(?:jpe?g|png|webp|svg))">\1<\/a>/;

function thumbnail(url: string, background: Background): string {
  const content = url.endsWith(".svg")
    ? onBackground(url, background)
    : `<img src="${escapeAttr(url)}" alt="" loading="lazy" />`;
  return `<a class="thumbnail" href="${escapeAttr(url)}">${content}</a>`;
}

/** Turns bare image links into thumbnails; in a table row only the first, so web and full-size pairs show once. */
function imageThumbnails(html: string, background: Background): string {
  const pattern = new RegExp(`<tr>[\\s\\S]*?</tr>|${imageLink.source}`, "g");
  return html.replaceAll(pattern, (match, url?: string) =>
    url ? thumbnail(url, background) : match.replace(imageLink, (_, first: string) => thumbnail(first, background)),
  );
}

const colorSwatches = (html: string) =>
  html.replaceAll(
    /<code>(#[0-9A-Fa-f]{6}|rgba?\([\d.,\s]+\))<\/code>/g,
    (_, color: string) => `<code><span class="swatch" style="background: ${color}"></span>${color}</code>`,
  );

function renderSection(section: string): string {
  const background = backgroundFor(section.match(/^<h[1-6]>([\s\S]*?)<\/h[1-6]>/)?.[1] ?? "");
  const html = section.replaceAll(
    /<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g,
    (_, language: string, escaped: string) => codeBlock(language, escaped, background),
  );
  return colorSwatches(imageThumbnails(html, background));
}

const visual =
  /<div class="preview-frame">[\s\S]*?<\/iframe><\/div>|<div class="svg-preview">[\s\S]*?<\/span><\/div>|<a class="thumbnail"[\s\S]*?<\/a>/;

/** The first preview or thumbnail in rendered gallery HTML, unlinked so it can sit inside a card link; "" when none. */
export const firstVisual = (html: string) =>
  (visual.exec(html)?.[0] ?? "").replace(
    /^<a class="thumbnail"[^>]*>([\s\S]*)<\/a>$/,
    '<div class="thumbnail">$1</div>',
  );

/** Renders tool Markdown to HTML with live previews of HTML and SVG code, colour swatches and image thumbnails. */
export function renderMarkdown(markdown: string): string {
  return Bun.markdown
    .html(markdown, { autolinks: true })
    .split(/(?=<h[1-6]>)/)
    .map(renderSection)
    .join("");
}
