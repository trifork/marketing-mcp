// Fails the build when browser chunks grow past the budget, or when the rich-text editor leaks into page chunks.
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

// The largest chunk is the lazy TipTap editor at ~151 KB gzip; 160 KB leaves room for patch updates, not new libraries.
const maxGzipKb = 160;
const dir = new URL("../.output/public/assets/", import.meta.url);

const failures: string[] = [];
for (const name of readdirSync(dir).filter((file) => file.endsWith(".js"))) {
  const code = readFileSync(new URL(name, dir));
  const kb = gzipSync(code).length / 1024;
  console.log(`${name}: ${kb.toFixed(1)} KB gzip`);
  if (kb > maxGzipKb) failures.push(`${name} is ${kb.toFixed(1)} KB gzip (budget ${maxGzipKb} KB)`);
  if (!name.startsWith("prose-field-") && code.includes("ProseMirror")) {
    failures.push(`${name} contains TipTap/ProseMirror; load the prose editor lazily`);
  }
}
if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
