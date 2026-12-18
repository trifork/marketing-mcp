import { plugin } from "bun";

// Vite's `?raw` imports (used to bundle brand files) for `bun test`.
plugin({
  name: "raw-imports",
  setup(build) {
    build.onResolve({ filter: /\?raw$/ }, ({ path, importer }) => ({
      path: Bun.fileURLToPath(new URL(path.slice(0, -"?raw".length), Bun.pathToFileURL(importer))),
      namespace: "raw",
    }));
    build.onLoad({ filter: /.*/, namespace: "raw" }, async ({ path }) => ({
      contents: `export default ${JSON.stringify(await Bun.file(path).text())};`,
      loader: "js",
    }));
  },
});
