# Architecture

Trifork Marketing MCP is a small [Model Context Protocol](https://modelcontextprotocol.io) server. It gives AI agents Trifork marketing context, such as tone of voice. It runs on Bun and is deployed as an HTTP server on Azure Container Apps (see `../infrastructure`).

## Transport

- **Streamable HTTP, stateless.** `src/index.ts` serves `POST /mcp` on port `8809` with `Bun.serve`. Each request gets a fresh `McpServer` and `WebStandardStreamableHTTPServerTransport` (`sessionIdGenerator: undefined`).
- No sessions means no state shared between requests. Replicas can scale freely, and a restart loses nothing.
- There is no HTTP framework. Bun already handles web-standard `Request`/`Response`, which is what the SDK transport expects.

## Layout

```
src/
├── index.ts         # HTTP entrypoint: /mcp, /health, /health/links, gallery at / and /tools/:name; only wiring
├── server.ts        # createServer(): server identity + registration of all tools
├── telemetry.ts     # OpenTelemetry → Application Insights, on when APPLICATIONINSIGHTS_CONNECTION_STRING is set
├── brand/           # brand values (colors, typography, layout JSON), Trifork logo SVGs, renderTemplate(), tokens CSS
├── gallery/         # browser view of every tool's output, rendered through an in-memory MCP client
├── health/          # brand.trifork.com link extraction and checking for /health/links
└── tools/           # one folder per tool
    └── get-trifork-tone-of-voice/
        ├── index.ts                     # registerToneOfVoice(server)
        └── get-trifork-tone-of-voice.md # content returned to the agent
```

`server.ts` is the single place that lists the server's capabilities. Each tool exports a `register*(server)` function, and `createServer()` calls it.

Brand values live once in `src/brand/*.json`. Tool content that repeats a value (HTML snippets, slide templates) uses `{{key}}` placeholders, filled by `loadTemplate()` at startup; an unknown key throws. A test fails on literal brand colours in `src/tools`. Tool content is hardcoded with literal brand.trifork.com URLs, which `/health/links` finds by scanning `src/brand` and `src/tools`.

The gallery calls every tool like an agent would (one call per enum value) and renders the Markdown: `html` blocks become live previews, `svg` blocks and image links become thumbnails, colour values get swatches. New tools appear there automatically.

## Adding a tool

```ts
import type { McpServer } from "@modelcontextprotocol/server";
import { toolIcons } from "../../brand";
import content from "./get-trifork-tone-of-voice.md" with { type: "text" };

export function registerToneOfVoice(server: McpServer) {
  server.registerTool(
    "get_trifork_tone_of_voice",
    {
      title: "Trifork Tone of Voice",
      description: "Trifork's tone of voice guidelines. Use before writing or reviewing any text on behalf of Trifork.",
      icons: toolIcons("talk"), // name from src/brand/icons.json; also the gallery card picture when output has none
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: content }] }),
  );
}
```

- **The description is how the agent decides to call the tool.** Say _when_ to use it, not only what it returns.
- Define inputs with `inputSchema: z.object({...})` (zod ≥ 4.2) and `.describe()` each field.
- Keep content in Markdown files next to the tool, and load them with Bun's text import. Swap in a real data source later without changing the tool's contract.

## Tools vs. resources vs. prompts

- **Tools**: the model calls them on its own. This is the default here, because agents should pull context without the user asking.
- **Resources**: the client app or user attaches them. Many clients never surface them to the model automatically.
- **Prompts**: templates the user invokes, such as slash commands.

Expose content as a tool first. Add a resource or prompt only if a client needs it.

## Testing

Unit-test the server with `InMemoryTransport.createLinkedPair()` and a `Client`, both from `@modelcontextprotocol/client` (see `src/server.test.ts`). Test the logic behind a tool directly. Don't test the HTTP wiring.

## Not yet done

- **Auth**: add a check in `index.ts` before the transport, with the secret coming from Key Vault through `secrets_from_keyvault`.
- **Host/origin validation**: `hostHeaderValidationResponse` / `originValidationResponse` from the SDK, once the public hostname is fixed.
- **Structured logging.**
