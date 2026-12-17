import { typography } from ".";

/** A complete HTML document that links Poppins from Google Fonts and inlines `css`. */
export function htmlDocument(body: string, css: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="stylesheet" href="${typography.googleFontsUrl}" />
<style>
${css}
</style>
</head>
<body>
${body}
</body>
</html>`;
}
