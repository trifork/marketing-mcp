# Architecture

Trifork Marketing MCP is a small [Model Context Protocol](https://modelcontextprotocol.io) server. It gives AI agents Trifork marketing context, such as tone of voice. It is a [TanStack Start](https://tanstack.com/start) app (React, SPA mode) built by Vite with the Nitro `bun` preset, and is deployed on Azure Container Apps (see `../../infrastructure`).

## Transport

- **Streamable HTTP, stateless.** The `/mcp` server route (`src/routes/mcp.ts`) gives each request a fresh `McpServer` and `WebStandardStreamableHTTPServerTransport` (`sessionIdGenerator: undefined`) and passes every method to the transport.
- No sessions means no state shared between requests, and a restart loses nothing.
- The server listens on port `8809` in dev (`vite.config.ts`) and prod (`src/server-options.server.ts`; `PORT` overrides it).

## Routes

| Path               | What                                                         |
| ------------------ | ------------------------------------------------------------ |
| `/mcp`             | MCP endpoint, any method                                     |
| `/health`          | `{"status":"ok"}`                                            |
| `/health/links`    | brand.trifork.com link check, 200 or 503 JSON, cached 30 min |
| `/admin`           | SPA shell (placeholder page)                                 |
| `/`, anything else | 404                                                          |

## Layout

```
vite.config.ts               # TanStack Start (SPA, shell at /admin) + Nitro (bun preset) + React
bunfig.toml, test/           # bun test preload that resolves Vite `?raw` imports
src/
├── router.tsx               # getRouter() over the generated routeTree.gen.ts
├── routes/                  # __root.tsx shell, admin.tsx (UI); mcp.ts, health/, index.ts, $.ts (server routes)
├── runtime.server.ts        # the loaded brand and the cached link checker, created once per process
├── server.server.ts         # createServer(brand): server identity + registers every tool in the registry
├── server-options.server.ts # Nitro listener options: port 8809, 90 s idle timeout for /health/links
├── telemetry.server.ts      # OpenTelemetry → Application Insights, on when APPLICATIONINSIGHTS_CONNECTION_STRING is set
├── telemetry-plugin.server.ts # Nitro plugin: starts telemetry once, flushes it on shutdown
├── not-found.server.ts      # the 404 response for / and unknown paths
├── create-test-brand.ts     # createTestBrand(): small synthetic brand for unit tests
├── tool-calls.ts            # argumentSets(): every enum argument set of a tool, for the server and output-pin tests
├── domain/                  # browser-safe: Brand zod schema, {{key}} templates, sections, tokens CSS, HTML document, value helpers
├── brand/                   # brand files (JSON, content/*.md, slides/*.html + base.css, logos/*.svg) and loadBrand() in load-brand.server.ts
├── health/                  # brand.trifork.com link extraction and checking (links.server.ts)
└── tools/                   # browser-safe: define-tool.ts, registry.ts (tools + renderTool), one folder per tool
    └── get-trifork-tone-of-voice/
        └── index.ts         # defineTool({ name, icon, annotations, render })
```

Every tool is a pure render over one `Brand` object (`src/domain/brand.ts`, `schemaVersion: 1`): `renderTool(name, brand, args)` in `src/tools/registry.ts`. `loadBrand()` is the only code that reads the brand files, and zod validates its result. It imports the text files with Vite `?raw` imports so they are bundled into the Nitro output (no runtime file reads); `test/raw-imports.ts` gives `bun test` the same imports. `runtime.server.ts` loads the brand once and `/mcp` passes it to `createServer(brand)`. Nothing in `src/domain` or `src/tools` holds brand data at module level, so a different brand (later from the database, or edited in the admin preview) renders without a restart.

- **Values** live in `src/brand/*.json`. Tool titles and descriptions are in `tools.json`, slide layout descriptions in `slide-layouts.json`.
- **Templates** (content Markdown, slide HTML and `base.css`, tool descriptions) use `{{key}}` placeholders. `templateVars(brand)` derives every key from the brand, and `renderTemplate()` throws on an unknown key.
- **Components and social guidelines** are stored as ordered sections: prose Markdown, or a locked `html` snippet. `parseSections`/`joinSections` round-trip the Markdown byte for byte.
- `src/brand/brand-literals.test.ts` fails on literal brand colours, tints and fonts in templates and tool code.
- `/health/links` checks every brand.trifork.com URL in the loaded brand.

`src/domain`, `src/tools` and UI routes (`src/routes/**/*.tsx`) must stay browser-safe: lint rejects Node built-ins, `bun`, `Bun.*`, `*.server.ts`, the MCP server SDK, Drizzle and JSON imports there. Server-only code lives in `*.server.ts` and in server routes (`src/routes/**/*.ts`), whose handlers Start strips from the client bundle.

## Adding a tool

1. Create `src/tools/get-trifork-example/index.ts`:

   ```ts
   import { z } from "zod";
   import type { Brand } from "@/domain/brand";
   import { defineTool } from "@/tools/define-tool";

   export const example = defineTool({
     name: "get_trifork_example", // snake_case of the folder name
     icon: "talk", // name from the brand's icons
     annotations: { readOnlyHint: true, openWorldHint: false },
     inputSchema: (brand: Brand) =>
       z.object({ kind: z.enum(["a", "b"]).optional().describe("What to return. Omit for both.") }),
     render: (brand, { kind }) => ({ text: `# Example ${kind ?? ""} in ${brand.typography.family}` }),
   });
   ```

2. Add it to the `tools` array in `src/tools/registry.ts`.
3. Add its `title` and `description` to `src/brand/tools.json`.

- **The description is how the agent decides to call the tool.** Say _when_ to use it, not only what it returns.
- Lint enforces the snake_case name matching the folder, the icon and `annotations.readOnlyHint`; zod rejects empty titles and descriptions; `createServer` throws if `tools.json` lacks the tool.
- Derive input enums from the brand (`inputSchema: (brand) => ...`) when they list brand data. `.describe()` each field.
- Put content that admins should edit into the brand (with a schema field and `loadBrand()`), not into the tool.

## Tools vs. resources vs. prompts

- **Tools**: the model calls them on its own. This is the default here, because agents should pull context without the user asking.
- **Resources**: the client app or user attaches them. Many clients never surface them to the model automatically.
- **Prompts**: templates the user invokes, such as slash commands.

Expose content as a tool first. Add a resource or prompt only if a client needs it.

## Testing

Unit-test the server with `InMemoryTransport.createLinkedPair()` and a `Client`, both from `@modelcontextprotocol/client` (see `src/server.test.ts`). Test tool output directly with `renderTool(name, createTestBrand(), args)` (see `src/tools/registry.test.ts`). Don't test the HTTP wiring.

## Not yet done

- **Admin auth**: P5 configures Container Apps Easy Auth with Entra for `/admin`. `/mcp` and `/health` stay excluded; Start middleware reads `X-MS-CLIENT-PRINCIPAL` for the audit user (see `docs/data-driven-brand.md`).
- **Host/origin validation**: `hostHeaderValidationResponse` / `originValidationResponse` from the SDK, once the public hostname is fixed.
- **Structured logging.**
