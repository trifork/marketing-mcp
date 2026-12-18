import { describe, expect, it } from "bun:test";
import { createTestBrand } from "@/create-test-brand";
import { previewDocument, renderMarkdown as render } from "@/admin/preview-markdown";

const brand = createTestBrand();
const renderMarkdown = (markdown: string) => render(markdown, brand);

const fence = (language: string, code: string) => `\`\`\`${language}\n${code}\n\`\`\``;
const srcdoc = (html: string) =>
  html
    .match(/srcdoc="([^"]*)"/)?.[1]
    ?.replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");

describe("renderMarkdown", () => {
  it("previews a full HTML document as-is, with the measuring script", () => {
    const html = renderMarkdown(fence("html", "<!doctype html>\n<html><body><div>Slide</div></body></html>"));
    const doc = srcdoc(html);
    expect(html).toContain('sandbox="allow-scripts"');
    expect(doc).toStartWith("<!doctype html>\n<html><body><div>Slide</div>");
    expect(doc).toContain("parent.postMessage");
  });

  it("inserts the measuring script before an uppercase or missing closing body tag", () => {
    for (const doc of ["<!DOCTYPE HTML><HTML><BODY>Hi</BODY></HTML>", "<!doctype html><p>Hi"]) {
      const measured = srcdoc(renderMarkdown(fence("html", doc)));
      expect(measured?.indexOf("tf-gallery-size")).toBeGreaterThan(measured?.indexOf("Hi") ?? Infinity);
    }
  });

  it("wraps an HTML snippet in a document with the design tokens", () => {
    const doc = srcdoc(renderMarkdown(fence("html", '<a class="tf-btn">Go</a>')));
    expect(doc).toContain("<!doctype html>");
    expect(doc).toContain("--tf-accent");
    expect(doc).toContain('<a class="tf-btn">Go</a>');
  });

  it("skips the preview for a snippet with nothing visible", () => {
    expect(renderMarkdown(fence("html", '<link rel="stylesheet" href="https://example.com/y.css" />'))).not.toContain(
      "<iframe",
    );
  });

  it("shows SVG on light and dark backgrounds", () => {
    const html = renderMarkdown(fence("svg", "<svg><path/></svg>"));
    expect(html.match(/src="data:image\/svg\+xml,%3Csvg%3E%3Cpath%2F%3E%3C%2Fsvg%3E"/g)).toHaveLength(2);
  });

  it("collapses HTML, SVG and CSS source under its preview, and keeps it open without one", () => {
    expect(renderMarkdown(fence("svg", "<svg/>"))).toContain('<details class="source"><summary>SVG</summary>');
    expect(renderMarkdown(fence("css", "a { color: red; }"))).toContain(
      '<details class="source" open><summary>CSS</summary>',
    );
    expect(renderMarkdown(fence("ts", "const a = 1 < 2;"))).toBe(
      '<pre><code class="language-ts">const a = 1 &lt; 2;\n</code></pre>\n',
    );
  });

  it("keeps sizes in table cells on one line", () => {
    expect(renderMarkdown("| Size |\n| - |\n| 96 px |")).toContain("<td>96&nbsp;px</td>");
  });

  it("adds a swatch to inline colour values", () => {
    expect(renderMarkdown("`#FF6600` and `rgba(0, 0, 0, 0.1)`")).toContain(
      '<span class="swatch" style="background: rgba(0, 0, 0, 0.1)"></span>',
    );
    expect(renderMarkdown("`#FF6600`")).toContain('<span class="swatch" style="background: #FF6600"></span>');
  });

  it("turns a table with an image in every row into tiles captioned by the other cells", () => {
    const html = renderMarkdown(
      "| # | Web | Full |\n| - | - | - |\n| 1 | https://example.com/a-600.jpg | https://example.com/a.jpg |",
    );
    expect(html).not.toContain("<table>");
    expect(html).toContain(
      '<ul class="tile-grid"><li><a class="thumbnail" href="https://example.com/a-600.jpg" aria-label="Open image"><img src="https://example.com/a-600.jpg" alt="" loading="lazy" /></a><span>1 · <a href="https://example.com/a.jpg">Full</a></span></li></ul>',
    );
  });

  it("labels bare-URL caption links with their plain header text, or 'Link'", () => {
    const html = renderMarkdown(
      "| Web | **Full** | |\n| - | - | - |\n| https://example.com/a.webp | https://example.com/b.jpg | https://example.com/c.jpg |",
    );
    expect(html).toContain(
      '<a href="https://example.com/b.jpg">Full</a> · <a href="https://example.com/c.jpg">Link</a>',
    );
    expect(html).toContain('<img src="https://example.com/a.webp" alt="" loading="lazy" /></a>');
  });

  it("keeps tables with text-only rows", () => {
    const html = renderMarkdown("| Name | Url |\n| - | - |\n| a | https://example.com/a.jpg |\n| b | none |");
    expect(html).toContain("<table>");
  });

  it("puts a run of images in text into one row, on brand backgrounds unless they are photos", () => {
    const html = renderMarkdown("- Logo: https://example.com/a.png, https://example.com/b.png");
    expect(html).toContain(
      'Logo: <span class="thumbnails"><a class="thumbnail" href="https://example.com/a.png" aria-label="Open image">',
    );
    expect(html).toContain('</a><a class="thumbnail" href="https://example.com/b.png" aria-label="Open image">');
    expect(html).toContain('<span class="on-dark"><img src="https://example.com/b.png"');
  });

  it("shows SVG on the background its heading names", () => {
    const html = renderMarkdown(`### Negative (dark backgrounds)\n\n${fence("svg", "<svg/>")}`);
    expect(html).toContain('<span class="on-dark">');
    expect(html).not.toContain('<span class="on-light">');
  });

  it("thumbnails SVG icon links on light and dark backgrounds", () => {
    const html = renderMarkdown("See https://example.com/icon.svg");
    expect(html.match(/<img src="https:\/\/example.com\/icon.svg"/g)).toHaveLength(2);
  });
});

describe("previewDocument", () => {
  it("is a document with the brand tokens, type roles, snippet scaling and its own height report", () => {
    const doc = previewDocument(brand, "# Title");
    expect(doc).toStartWith("<!doctype html>");
    expect(doc).toContain("--tf-accent");
    expect(doc).toContain('<h1 class="tf-h2">Title</h1>');
    expect(doc).toContain("tf-gallery-size");
    expect(doc).toContain("tf-preview-size");
  });
});
