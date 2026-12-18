import type { Brand } from "@/domain/brand";
import { htmlDocument } from "@/domain/html-document";
import { tokenRules } from "@/domain/tokens-css";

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
    // Fits the page width and most of the window height, so a whole slide or post is visible at once.
    const box = frame.parentElement;
    box.style.width = "";
    const scale = Math.min(1, box.clientWidth / width, (innerHeight * 0.8) / height);
    box.style.width = width * scale + "px";
    frame.style.width = width + "px";
    frame.style.height = height + "px";
    frame.style.transform = "scale(" + scale + ")";
    frame.parentElement.style.height = height * scale + "px";
  }
});
</script>`;

const snippetCss = (brand: Brand) => `${tokenRules(brand)}
body {
  margin: 0;
}`;

function htmlPreview(brand: Brand, html: string): string {
  const isDocument = /^<!doctype html>/i.test(html.trimStart());
  if (!isDocument && html.replaceAll(/<link[^>]*>|<style[\s\S]*?<\/style>/g, "").trim() === "") return "";
  const doc = isDocument ? html : htmlDocument(brand, html, snippetCss(brand));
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

function codeBlock(brand: Brand, language: string, escaped: string, background: Background): string {
  const code = `<pre><code class="language-${language}">${escaped}</code></pre>`;
  const source = decode(escaped).trim();
  const preview =
    language === "html" ? htmlPreview(brand, source) : language === "svg" ? svgPreview(source, background) : "";
  if (!collapsedLanguages.has(language)) return code;
  // Source collapses under its preview; without one it is the content, so it stays open.
  return `${preview}<details class="source"${preview ? "" : " open"}><summary>${language.toUpperCase()}</summary>${code}</details>`;
}

const imageLink = /<a href="(https:\/\/[^"]+\.(?:jpe?g|png|webp|svg))">\1<\/a>/;

/** Photos are opaque; SVGs and PNGs may be transparent logos or icons, so they sit on brand backgrounds. */
function thumbnail(url: string, background: Background): string {
  const content = /\.(?:jpe?g|webp)$/.test(url)
    ? `<img src="${escapeAttr(url)}" alt="" loading="lazy" />`
    : onBackground(url, background);
  return `<a class="thumbnail" href="${escapeAttr(url)}" aria-label="Open image">${content}</a>`;
}

/** Turns bare image links into thumbnails; in a table row only the first, so web and full-size pairs show once. */
function imageThumbnails(html: string, background: Background): string {
  const pattern = new RegExp(`<tr>[\\s\\S]*?</tr>|${imageLink.source}`, "g");
  return html.replaceAll(pattern, (match, url?: string) =>
    url ? thumbnail(url, background) : match.replace(imageLink, (_, first: string) => thumbnail(first, background)),
  );
}

const thumbnailTag = String.raw`<a class="thumbnail"[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>`;

/** Thumbnails in running text ("A, B") become one row of tiles; table cells are left to `imageGrids`. */
const thumbnailRows = (html: string) =>
  html.replaceAll(
    new RegExp(`(?<!<td>)${thumbnailTag}(?:,?\\s*${thumbnailTag})*`, "g"),
    (run) => `<span class="thumbnails">${run.replaceAll(/<\/a>,?\s*/g, "</a>")}</span>`,
  );

const cells = (row: string, tag: "th" | "td") =>
  Array.from(row.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "g")), (match) => match[1] ?? "");

/** A table with an image in every row becomes a grid of tiles: the image, captioned by the other cells. */
function imageGrid(table: string): string {
  const [head = "", body = ""] = table.split("<tbody>");
  const headers = cells(head, "th");
  const rows = Array.from(body.matchAll(/<tr>([\s\S]*?)<\/tr>/g), (match) => cells(match[1] ?? "", "td"));
  if (!rows.length || !rows.every((row) => row.some((cell) => cell.includes('class="thumbnail"')))) return table;
  const tiles = rows.map((row) => {
    const image = row.find((cell) => cell.includes('class="thumbnail"'));
    const caption = row
      .map((cell, i) =>
        cell === image
          ? ""
          : cell.replace(
              /^<a href="([^"]+)">\1<\/a>$/,
              `<a href="$1">${(headers[i] ?? "").replaceAll(/<[^>]*>/g, "").trim() || "Link"}</a>`,
            ),
      )
      .filter(Boolean)
      .join(" · ");
    return `<li>${image}<span>${caption}</span></li>`;
  });
  return `<ul class="tile-grid">${tiles.join("")}</ul>`;
}

const imageGrids = (html: string) => html.replaceAll(/<table>[\s\S]*?<\/table>/g, imageGrid);

/** Keeps "96 px" and "0.15em"-style values in table cells on one line. */
const unbrokenSizes = (html: string) =>
  html.replaceAll(
    /<td>([^<]*)<\/td>/g,
    (_, text: string) => `<td>${text.replaceAll(/(\d) (px|em)\b/g, "$1&nbsp;$2")}</td>`,
  );

const colorSwatches = (html: string) =>
  html.replaceAll(
    /<code>(#[0-9A-Fa-f]{6}|rgba?\([\d.,\s]+\))<\/code>/g,
    (_, color: string) => `<code><span class="swatch" style="background: ${color}"></span>${color}</code>`,
  );

function renderSection(brand: Brand, section: string): string {
  const background = backgroundFor(section.match(/^<h[1-6]>([\s\S]*?)<\/h[1-6]>/)?.[1] ?? "");
  const html = section.replaceAll(
    /<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g,
    (_, language: string, escaped: string) => codeBlock(brand, language, escaped, background),
  );
  return unbrokenSizes(colorSwatches(imageGrids(thumbnailRows(imageThumbnails(html, background)))));
}

/** Renders tool Markdown to HTML with live previews of HTML and SVG code, colour swatches and image thumbnails. */
export function renderMarkdown(markdown: string, brand: Brand): string {
  return Bun.markdown
    .html(markdown, { autolinks: true })
    .split(/(?=<h[1-6]>)/)
    .map((section) => renderSection(brand, section))
    .join("");
}
