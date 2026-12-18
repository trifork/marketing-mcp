import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig({
  server: { port: 8809, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    tanstackStart({ spa: { enabled: true, maskPath: "/admin" } }),
    nitro({
      preset: "bun",
      serverEntry: "./src/server-options.server.ts",
      plugins: ["./src/telemetry-plugin.server.ts", "./src/boot-plugin.server.ts"],
    }),
    viteReact(),
  ],
});
