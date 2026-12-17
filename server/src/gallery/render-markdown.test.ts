import { describe, expect, it } from "bun:test";
import { firstVisual, renderMarkdown } from "./render-markdown";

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

  it("collapses HTML, SVG and CSS source but leaves other code open", () => {
    expect(renderMarkdown(fence("css", "a { color: red; }"))).toContain(
      '<details class="source"><summary>CSS</summary>',
    );
    expect(renderMarkdown(fence("ts", "const a = 1 < 2;"))).toBe(
      '<pre><code class="language-ts">const a = 1 &lt; 2;\n</code></pre>\n',
    );
  });

  it("adds a swatch to inline colour values", () => {
    expect(renderMarkdown("`#FF6600` and `rgba(0, 0, 0, 0.1)`")).toContain(
      '<span class="swatch" style="background: rgba(0, 0, 0, 0.1)"></span>',
    );
    expect(renderMarkdown("`#FF6600`")).toContain('<span class="swatch" style="background: #FF6600"></span>');
  });

  it("thumbnails only the first image link in a table row", () => {
    const html = renderMarkdown(
      "| Web | Full |\n| - | - |\n| https://example.com/a-600.jpg | https://example.com/a.jpg |",
    );
    expect(html).toContain('<a class="thumbnail" href="https://example.com/a-600.jpg">');
    expect(html).toContain('<a href="https://example.com/a.jpg">https://example.com/a.jpg</a>');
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

describe("firstVisual", () => {
  it("returns the first thumbnail without its link, so it can sit inside a card link", () => {
    const html = renderMarkdown("Text\n\nhttps://example.com/a.jpg\n\nhttps://example.com/b.jpg");
    expect(firstVisual(html)).toBe(
      '<div class="thumbnail"><img src="https://example.com/a.jpg" alt="" loading="lazy" /></div>',
    );
  });

  it("returns an SVG preview with both background tiles", () => {
    const visual = firstVisual(renderMarkdown(`Text\n\n${fence("svg", "<svg></svg>")}\n\nhttps://example.com/a.jpg`));
    expect(visual).toStartWith('<div class="svg-preview">');
    expect(visual).toContain('<span class="on-light">');
    expect(visual).toEndWith(
      '</span><span class="on-dark"><img src="data:image/svg+xml,%3Csvg%3E%3C%2Fsvg%3E" alt="" loading="lazy" /></span></div>',
    );
  });

  it("returns an HTML preview as-is", () => {
    expect(firstVisual(renderMarkdown(fence("html", "<p>Hi</p>")))).toStartWith('<div class="preview-frame">');
  });

  it("returns nothing for text-only output", () => {
    expect(firstVisual(renderMarkdown("# Rules\n\nJust text."))).toBe("");
  });
});
