# Architecture

Trifork Marketing MCP is a small [Model Context Protocol](https://modelcontextprotocol.io) server. It gives AI agents Trifork marketing context, such as tone of voice. It runs on Bun and is deployed as an HTTP server on Azure Container Apps (see `../infrastructure`).

## Transport

- **Streamable HTTP, stateless.** `src/index.ts` serves `POST /mcp` on port `8809` with `Bun.serve`. Each request gets a fresh `McpServer` and `WebStandardStreamableHTTPServerTransport` (`sessionIdGenerator: undefined`).
- No sessions means no state shared between requests. Replicas can scale freely, and a restart loses nothing.
- There is no HTTP framework. Bun already handles web-standard `Request`/`Response`, which is what the SDK transport expects.

## Layout

```
src/
├── index.ts             # HTTP entrypoint: loads the brand once, serves /mcp, /health, /health/links, gallery at / and /tools/:name
├── server.ts            # createServer(brand): server identity + registers every tool in the registry
├── create-test-brand.ts # createTestBrand(): small synthetic brand for unit tests
├── telemetry.ts         # OpenTelemetry → Application Insights, on when APPLICATIONINSIGHTS_CONNECTION_STRING is set
├── domain/              # browser-safe: Brand zod schema, {{key}} templates, sections, tokens CSS, HTML document, value helpers
├── brand/               # brand files (JSON, content/*.md, slides/*.html + base.css, logos/*.svg) and loadBrand() in load-brand.server.ts
├── gallery/             # browser view of every tool's output, rendered through an in-memory MCP client
├── health/              # brand.trifork.com link extraction and checking for /health/links
└── tools/               # browser-safe: define-tool.ts, registry.ts (tools + renderTool), one folder per tool
    └── get-trifork-tone-of-voice/
        └── index.ts     # defineTool({ name, icon, annotations, render })
```

Every tool is a pure render over one `Brand` object (`src/domain/brand.ts`, `schemaVersion: 1`): `renderTool(name, brand, args)` in `src/tools/registry.ts`. `loadBrand()` is the only code that reads the brand files, and zod validates its result. `index.ts` loads the brand once and passes it to `createServer(brand)` and `createGallery(brand)`. Nothing in `src/domain` or `src/tools` holds brand data at module level, so a different brand (later from the database, or edited in the admin preview) renders without a restart.

- **Values** live in `src/brand/*.json`. Tool titles and descriptions are in `tools.json`, slide layout descriptions in `slide-layouts.json`.
- **Templates** (content Markdown, slide HTML and `base.css`, tool descriptions) use `{{key}}` placeholders. `templateVars(brand)` derives every key from the brand, and `renderTemplate()` throws on an unknown key.
- **Components and social guidelines** are stored as ordered sections: prose Markdown, or a locked `html` snippet. `parseSections`/`joinSections` round-trip the Markdown byte for byte.
- `src/brand/brand-literals.test.ts` fails on literal brand colours, tints and fonts in templates and tool code.
- `/health/links` checks every brand.trifork.com URL in the loaded brand.

`src/domain` and `src/tools` must stay browser-safe: lint rejects Node built-ins, `bun`, `Bun.*`, `*.server.ts`, the MCP server SDK, Drizzle and JSON imports there.

The gallery calls every tool like an agent would (one call per enum value) and renders the Markdown: `html` blocks become live previews, `svg` blocks and image links become thumbnails, colour values get swatches. New tools appear there automatically.

## Adding a tool

1. Create `src/tools/get-trifork-example/index.ts`:

   ```ts
   import { z } from "zod";
   import type { Brand } from "@/domain/brand";
   import { defineTool } from "@/tools/define-tool";

   export const example = defineTool({
     name: "get_trifork_example", // snake_case of the folder name
     icon: "talk", // name from the brand's icons; shown on the gallery card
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

- **Auth**: add a check in `index.ts` before the transport, with the secret coming from Key Vault through `secrets_from_keyvault`.
- **Host/origin validation**: `hostHeaderValidationResponse` / `originValidationResponse` from the SDK, once the public hostname is fixed.
- **Structured logging.**
