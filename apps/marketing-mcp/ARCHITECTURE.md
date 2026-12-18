# Architecture

Trifork Marketing MCP is a small [Model Context Protocol](https://modelcontextprotocol.io) server. It gives AI agents Trifork marketing context, such as tone of voice. It is a [TanStack Start](https://tanstack.com/start) app (React, SPA mode) built by Vite with the Nitro `bun` preset, and is deployed on Azure Container Apps (see `../../infrastructure`). The brand lives in one JSON row in SQL Server.

## Transport

- **Streamable HTTP, stateless.** The `/mcp` server route (`src/routes/mcp.ts`) gives each request a fresh `McpServer` and `WebStandardStreamableHTTPServerTransport` (`sessionIdGenerator: undefined`) and passes every method to the transport.
- No sessions means no state shared between requests, and a restart loses nothing.
- The server listens on port `8809` in dev (`vite.config.ts`) and prod (`src/server-options.server.ts`; `PORT` overrides it).

## Routes

| Path               | What                                                         |
| ------------------ | ------------------------------------------------------------ |
| `/mcp`             | MCP endpoint, any method; 503 until the brand is loaded      |
| `/health`          | `{"status":"ok"}`; 503 `{"status":"starting"}` until loaded  |
| `/health/links`    | brand.trifork.com link check, 200 or 503 JSON, cached 30 min |
| `/admin`           | SPA shell (placeholder page; its loader calls `getBrand`)    |
| `/_serverFn/*`     | server functions `getBrand` (GET) and `saveBrand` (POST)     |
| `/`, anything else | 404                                                          |

## Layout

```
vite.config.ts               # TanStack Start (SPA, shell at /admin) + Nitro (bun preset, telemetry + boot plugins) + React
compose.yaml                 # local SQL Server 2022 (db:up / db:down)
drizzle.config.ts, drizzle/  # drizzle-kit config and migrations: CREATE TABLE + one seed INSERT (schemaVersion 1)
src/
├── router.tsx               # getRouter() over the generated routeTree.gen.ts
├── routes/                  # __root.tsx shell, admin.tsx (UI); mcp.ts, health/, index.ts, $.ts (server routes)
├── runtime.server.ts        # the process-wide brand cache and service (on globalThis) and the 503 "starting" response
├── boot-plugin.server.ts    # Nitro plugin: boots the brand from the database in the background (composition root)
├── server.server.ts         # createServer(rendered): server identity + registers the rendered tools
├── server-options.server.ts # Nitro listener options: port 8809, 90 s idle timeout for /health/links
├── telemetry.server.ts      # OpenTelemetry traces + logs → Application Insights (on when APPLICATIONINSIGHTS_CONNECTION_STRING is set) + audit sink
├── server-fns/              # auth.ts (function middleware: principal, service, errors), brand.ts (getBrand, saveBrand)
├── telemetry-plugin.server.ts # Nitro plugin: starts telemetry once, flushes it on shutdown
├── not-found.server.ts      # the 404 response for / and unknown paths
├── create-test-brand.ts     # createTestBrand(): small synthetic brand for unit tests
├── db/                      # repository: the only code that imports Drizzle/mssql (schema, connection config, transient errors)
├── service/                 # framework-free: ports, brand rules, BrandService, boot + retry, rendered-output cache, principal parser, audit diff, changed links
├── upgrades/                # ordered schemaVersion upgrades (n → n + 1) and their runner
├── domain/                  # browser-safe: Brand zod schema, {{key}} templates, text fields + literal-value warnings, sections, tokens CSS, HTML document, value helpers
├── health/                  # brand.trifork.com link extraction and checking (links.server.ts)
└── tools/                   # browser-safe: define-tool.ts, registry.ts (tools + renderTool), render-all.ts, one folder per tool
    └── get-trifork-tone-of-voice/
        └── index.ts         # defineTool({ name, icon, annotations, render })
```

Every tool is a pure render over one `Brand` object (`src/domain/brand.ts`, `schemaVersion: 3`): `renderTool(name, brand, args)` in `src/tools/registry.ts`. Nothing in `src/domain` or `src/tools` holds brand data at module level, so a different brand (a save, or an edit in the admin preview) renders without a restart.

- **Values, prose and templates** live in the brand row. Tool titles and descriptions are in `brand.tools`, slide layout descriptions in `brand.slides.layouts`, and every tool's prose (headings, intros, guidance) in `brand.content` as Markdown templates. Tools only add structure around brand data; nothing they output as guidance is hardcoded.
- **Templates** (content Markdown, slide HTML and `baseCss`, tool descriptions) use `{{key}}` placeholders. `templateVars(brand)` derives every key from the brand: values such as `{{role.accent}}` or `{{slide.margin.value}}`, and generated blocks (`src/domain/blocks.ts`) such as `{{colors.palette}}` or `{{tokens.css}}`, which the admin shows as locked cards. `renderTemplate()` throws on an unknown key.
- **Components and social guidelines** are stored as ordered sections: prose Markdown, or a locked `html` snippet. `joinSections` joins them into the tool output.
- `/health/links` checks every brand.trifork.com URL in the live brand.

`src/domain`, `src/tools` and UI routes (`src/routes/**/*.tsx`) must stay browser-safe: lint rejects Node built-ins, `bun`, `Bun.*`, `*.server.ts`, the MCP server SDK, Drizzle, mssql and JSON imports there. Server-only code lives in `*.server.ts` and in server routes (`src/routes/**/*.ts`), whose handlers Start strips from the client bundle.

Lint (`local/no-cwd-paths`) rejects `process.cwd()`, `__dirname`, `__filename` and `import.meta.dirname`/`filename` in non-test `src` files, because the built server runs from any working directory. It also keeps the layers apart: only `src/db` (and `drizzle.config.ts`) may import `drizzle-orm`, `drizzle-kit`, `mssql` or `tedious`; `src/routes/mcp.ts`, `src/routes/health/**` and `src/service` may not import `@/db/*`; and `src/service` may not import `@tanstack/*`, `@modelcontextprotocol/*` or `nitro`.

## Data flow

```
boot:  migrate() → repository.get() → upgradeBrand() → validateBrand() → renderAllTools() → cache.swap()
save:  saveBrand → auth middleware → validateBrand() → repository.save() → cache.swap() → audit → check changed links
serve: /mcp → createServer(cache tools) → stored outputs       (no rendering, no database)
```

- **Repository** (`src/db/brand-repository.server.ts`): `migrate()`, `get()`, `save(brand, user)`. Each call opens a connection and closes it afterwards (pool `min: 0`, `max: 1`), so nothing stays connected and the Azure SQL free tier can auto-pause. Transient errors (connection refused or dropped, timeouts, Azure SQL 40613 and similar, SQL Server still starting) become `DbUnavailableError`; nothing else is retried.
- **Service** (`src/service/`): `validateBrand()` returns errors with field paths (zod shape, role → existing palette colour, social title sizes, unknown `{{placeholder}}`, empty or missing tool text) and warnings (literal brand colours, tints, radii and fonts in text). `BrandService.save` persists before it swaps the cache, so a failed write leaves the cache unchanged. Last write wins; there is no staleness check.
- **Cache** (`src/service/brand-cache.server.ts`): one snapshot of the brand, every tool's metadata and its output for every argument combination (tools only take optional enum arguments), and a link checker. A swap is one assignment. `runtime.server.ts` keeps the cache on `globalThis` because the Nitro plugins and Start's routes are separate bundles.
- **Upgrades** (`src/upgrades/`): `upgrades[n - 1]` turns schemaVersion n into n + 1. When the brand's shape changes, bump `schemaVersion` in `src/domain/brand.ts` and append an upgrade. If boot upgraded the stored brand, it writes it back once as user `system` and logs a `brand.upgraded` audit event.

## Server functions, auth and audit

- **Endpoints** are TanStack Start server functions in `src/server-fns/brand.ts`, served under `/_serverFn/` (outside `/mcp` and `/health`, so Easy Auth protects them). Each handler is one `BrandService` call. `getBrand` returns the cached brand. `saveBrand` validates only the envelope `{ brand }` with zod, so brand rule failures come back from `service.save` as `{ ok: false, errors }` with field paths; a successful save returns `{ ok: true, brand, warnings }`.
- **Auth** (`src/server-fns/auth.ts`): function middleware on every server function. It decodes Easy Auth's `X-MS-CLIENT-PRINCIPAL` (base64 JSON claims; `parsePrincipal` in `src/service/principal.ts`) into `{ id, name }` (object id, display name). Without a valid principal it answers 401; only in `vite dev` it falls back to the fake user `dev-fake-user` (`import.meta.env.DEV`, so the production build doesn't contain it). It answers 503 until boot has loaded the brand, and turns any other failure into a generic 500 (400 for a bad envelope); details are logged on the server only. Start's built-in CSRF check additionally requires a same-origin `Sec-Fetch-Site`, `Origin` or `Referer` header.
- **One service:** the boot plugin creates the `BrandService` and registers it in `runtime.server.ts` next to the cache, so a save swaps the cache `/mcp` reads.
- **Audit:** after a successful persist, `service.save` logs exactly one `brand.saved` event: the user id, `details.userName` and `details.changes`, the changed leaf paths with old → new (`diff` in `src/service/audit-diff.ts`; strings over 120 characters and replaced objects appear as `{ length, hash }`). With `APPLICATIONINSIGHTS_CONNECTION_STRING` the boot plugin uses `telemetryAuditSink`: an OpenTelemetry log record with `microsoft.custom_event.name` set to the action, which the Azure Monitor log exporter sends as an Application Insights custom event (`customEvents` table) with `audit.user`, `audit.at`, `audit.userName` and `audit.changes` (JSON) as customDimensions. Otherwise events are JSON on stdout.
- **Link warnings:** a save checks only the brand.trifork.com URLs it added (`changedBrandLinks`), within 10 s, and returns broken ones as warnings with their field path. Literal-value warnings (`literalWarnings` in `src/domain/brand-text.ts`) are browser-safe for live UI hints.
- **Database access:** only boot and `saveBrand` touch the database. `getBrand`, `/mcp`, `/health` and `/health/links` read the cache.

## Boot

`src/boot-plugin.server.ts` runs in the background once the server listens. `/mcp`, `/health` and `/health/links` answer 503 until the brand is cached. Boot retries an unavailable database with exponential backoff (1 s up to 15 s) for about 2 minutes, then exits the process non-zero so Container Apps restarts it. Any other error (bad credentials, an invalid stored brand, no brand row) exits at once. It never falls back to files or stale data.

The plugin is skipped while `vite build` prerenders the `/admin` shell: TanStack Start does that by running the built server with `TSS_PRERENDERING=true` (Nitro's `import.meta.prerender` is false there). So `bun run build` and `bun test` never need a database.

## Database

- **Migrations** are in `drizzle/` and run on every boot; `migrate()` skips applied ones (journal: `drizzle.__drizzle_migrations`). The repository bundles every `drizzle/*/migration.sql` into the server at build time (`import.meta.glob` with `?raw`) and writes them to a temporary folder for Drizzle's migrator, so the built server and the Docker image work from any working directory. To change the table, edit `src/db/schema.server.ts` and run `bunx drizzle-kit generate`. Brand content changes go through upgrades, not migrations.
- **Connection** comes from env vars: `DB_SERVER`, `DB_PORT` (default 1433), `DB_NAME`, `DB_TRUST_SERVER_CERTIFICATE`, and `DB_AUTH`: `sql` (default; `DB_USER`, `DB_PASSWORD`) or `managed-identity` (Entra with the user-assigned identity in `AZURE_CLIENT_ID`). The `dev` and `start` scripts set the local values inline. Managed identity is first proven at the P5 deploy.
- **Local**: `bun run db:up` starts SQL Server 2022 from `compose.yaml` (fixed local-only SA password) and creates the `marketing` database. The first app boot creates the table and seeds the brand.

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
3. Give it a `title` and `description` in `brand.tools`: in `createTestBrand()`, and in the stored brand through a schemaVersion upgrade that adds the entry.

- **The description is how the agent decides to call the tool.** Say _when_ to use it, not only what it returns.
- Lint enforces the snake_case name matching the folder, the icon and `annotations.readOnlyHint`; `validateBrand` rejects missing or empty titles and descriptions.
- Arguments must be optional enums, so every output can be rendered into the cache up front. Derive enums from the brand (`inputSchema: (brand) => ...`) when they list brand data. `.describe()` each field.
- Put content that admins should edit into the brand (a schema field plus an upgrade that fills it), not into the tool.

## Tools vs. resources vs. prompts

- **Tools**: the model calls them on its own. This is the default here, because agents should pull context without the user asking.
- **Resources**: the client app or user attaches them. Many clients never surface them to the model automatically.
- **Prompts**: templates the user invokes, such as slash commands.

Expose content as a tool first. Add a resource or prompt only if a client needs it.

## Testing

Unit-test the server with `InMemoryTransport.createLinkedPair()` and a `Client`, both from `@modelcontextprotocol/client` (see `src/server.test.ts`). Test tool output directly with `renderTool(name, createTestBrand(), args)` (see `src/tools/registry.test.ts`). Test the service with `InMemoryBrandRepository` (`src/service/in-memory-repository.ts`) and `createTestBrand()`. Don't test the repository or the HTTP wiring; no unit test needs a database.

## Not yet done

- **Easy Auth**: P5 configures Container Apps Easy Auth with Entra for everything except `/mcp`, `/health` and `/health/links` (see `docs/data-driven-brand.md`).
- **Admin editors**: P4.
- **Host/origin validation**: `hostHeaderValidationResponse` / `originValidationResponse` from the SDK, once the public hostname is fixed.
- **Structured logging.**
