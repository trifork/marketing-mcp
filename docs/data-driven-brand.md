# Data-driven brand: decisions

Final decisions for turning the MCP into a database-backed service with a `/admin` editor. Decided 18 Dec 2026 after grilling. They override the earlier HTML decision documents wherever the two disagree. Changing one of these needs the user's approval.

## Goal

A non-coder edits brand values in `/admin`, sees a live preview, and saves. The change is live straight away, and every MCP tool call after that returns the new value. The gallery and the homepage are removed.

## What admins can edit

Admins only get structured inputs: colour pickers, sliders, switches, list editors and text fields.

- **Editable:**
  - all brand values: palette, roles, type scale and weights, spacing, radii, slide sizes and social sizes
  - rules and short "use" descriptions
  - long prose in Markdown: tone of voice, and the prose parts of components and social guidelines
  - photo and icon lists, by URL. Photo category keys are fixed; the photos in each category and the category titles can be edited.
  - tool titles and descriptions
- **Not editable by anyone:** HTML and CSS. Templates are stored in the DB and locked, even for developers. Editing them with LLM help may come later.
- **Out of scope:** logo SVG upload, adding, removing or renaming keys, and slide layout names.
- **Components and social guidelines** are split into editable prose sections and locked HTML snippet fields.

## Values inside editable text

- Admins insert brand values as **value chips** from a picker. A chip is stored as a `{{key}}` placeholder, the same mechanism the locked HTML templates use. Every placeholder must exist.
- If someone types a literal that matches a brand token, they get a **warning**, not an error.
- Generated blocks such as `{{social.formats}}` show up as locked block cards.
- This needs a rich-text editor with inline nodes: **TipTap** with `@tiptap/markdown`.
  - A custom inline atom node renders `{{key}}` chips.
  - A locked atom block node renders generated blocks.
  - Both have Markdown tokenizers, so Markdown with placeholders round-trips.

## Saving

- **Save = live.** There is no draft, no history and no undo in the UI. Last write wins: there is usually one editor, and a save always overwrites, with no staleness check. In an emergency, use Azure SQL point-in-time restore (7 days).
- Every save logs a structured audit event to the existing Application Insights: who, when, which paths changed, and old → new values.
- The service owns the business rules:
  - the zod shape
  - role colours must reference existing palette steps
  - the social title-size count refine
  - every `{{placeholder}}` must exist
  - tool descriptions can't be empty
  - warn on literal brand values in text
  - warn, without blocking, on broken URLs that were changed

## Data

- **Database:** Azure SQL Database free offer: serverless, auto-pauses after 15 idle minutes, and returns error 40613 while it resumes. When the free limit runs out it bills the overage (BillOverUsage), and an alert fires on "free amount remaining".
- **Network:** public endpoint with "Allow Azure services", plus firewall rules for developer IPs. No private endpoint.
- **Auth:** Entra-only authentication; no SQL logins in Azure, unless the managed-identity fallback below is needed.
  - **Server Entra admin:** the Entra group `marketing-mcp-admins`, object ID `45bf3ea2-c4f2-4af2-90a7-75f11fc7c2e5`, tenant `71fc5d3e-dd2d-4818-bd3a-f1b1ac3b7bbf` (the same tenant as `tf_locals.tf`). The group is for developers only and gives SQL access.
  - **App:** the existing user-assigned identity `id-marketing-mcp-prod` becomes a database user with `db_owner`. A group member sets this up once: `CREATE USER [id-marketing-mcp-prod] FROM EXTERNAL PROVIDER; ALTER ROLE db_owner ADD MEMBER [id-marketing-mcp-prod];`
  - **Marketing editors** are not in this group. They are members of the Entra group `marketing-mcp-editors` (see Runtime → Auth).
- **Model:** one JSON row holds the whole brand. No history.
- **ORM:** Drizzle v1 RC (`drizzle-orm/mssql-core`, `nvarchar({ length: "max", mode: "json" })`). It's only adopted after a half-day spike in P2 proves Bun + mssql/tedious + the Nitro `bun` preset build, locally, with SQL password auth. If the spike fails, fall back to Prisma 7 with the SQL Server driver adapter.
- **Managed identity:** first proven at the P5 deploy. If it fails there, fix it, or fall back to a SQL password stored in Key Vault.
- **Initial data:** a drizzle-kit `CREATE TABLE` migration, plus a custom SQL migration with one `INSERT` of today's brand, generated once. Migrations run on boot via `migrate()`.
- **After seeding:** delete the old brand JSON, MD, HTML, CSS and SVG files. They are stale, not fixtures. Tests use a small, obviously synthetic `createTestBrand()`.
- **Schema evolution:** the brand JSON carries a `schemaVersion`. Ordered, unit-tested TypeScript upgrade functions run at boot after the Drizzle migrations, then zod validates the result. If an upgrade changed the brand, it's written back to the DB once, with an audit event by user `system`.

## Runtime

- **Boot:** retry the DB with backoff for about 2 minutes. Until the brand is loaded, `/health` and `/mcp` return 503. If the retries run out, the process exits non-zero and Container Apps restarts it. Never serve stale data.
- **Serving:** the MCP serves from an in-memory cache of rendered tool outputs, which is swapped on every save. There is a single replica (min = max = 1), permanently.
- **Framework:** TanStack Start (stable, Vite-based) in SPA mode, with the Nitro `bun` preset and React. One Start app in `apps/marketing-mcp/` replaces today's `server/`, which moves there in P1. Applications go in `apps/`, and shared libraries would go in `packages/`. There are no workspaces while there is only one app.
- **Routes:**
  - `/mcp`, `/health` and `/health/links` are server routes. `/health/links` scans the live brand.
  - `/` returns 404.
  - The admin UI is under `/admin`.
- **Layering:**
  - repository: Drizzle only
  - service: framework-free business rules, unit-tested with an in-memory repository
  - endpoints: one-liner server functions, `createServerFn({ method }).validator(zodSchema).middleware([auth]).handler(({ data }) => service.x(data))`
- **Code layout:**
  - `src/domain`: isomorphic and browser-safe. Holds the Brand zod schema and the pure renderers `renderTool(name, brand, args)`.
  - `*.server.ts`: repositories, services and MCP.
  - `src/routes`: routes.
- **Preview:** runs in the browser using the same pure renderers. Each admin page shows the real output of the tools its section affects: Markdown, HTML in sandboxed iframes, colour swatches, and image and SVG thumbnails. This ports the logic of the deleted gallery's `render-markdown.ts`.
- **Auth:**
  - Azure Container Apps Easy Auth (Entra), configured with azapi `Microsoft.App/containerApps/authConfigs` because azurerm has no block for it
  - `RedirectToLoginPage`, with `/mcp`, `/health` and `/health/links` as excluded paths
  - The tenant is on Entra ID Free, so the enterprise app can't be restricted by group assignment, and Easy Auth's `allowedPrincipals` only takes identities. Any tenant user can sign in; the app checks the ID token's `groups` claim for the Entra group `marketing-mcp-editors` (`f643a48c-5277-420a-80c7-728d0d95e72b`, env var `ADMIN_EDITORS_GROUP_ID`) on `/admin` and every server function, and answers 403 otherwise. A missing env var denies everyone. A user in more than ~200 groups gets a group overage claim instead of the list and is denied. This is a separate set of people from the `marketing-mcp-admins` SQL group.
  - a Start middleware reads `X-MS-CLIENT-PRINCIPAL` to get the audit user
  - local dev uses a fake principal
- **UI:** shadcn/ui, TanStack Form and zod. TanStack Router and Query come with Start.
- **Local DB:** SQL Server in Docker via docker compose.

## Process

- **`docs/ambiguities.md`** is frozen as a historical record from P2. It explains how the seeded values were chosen; the live values are in the DB and are edited via `/admin`.
- **Harness:** the tracking files (`feature_list.json`, `progress.md`, `session-handoff.md`, `init.sh`, `docs/harness/`) stay at the repo root and are retired after P5.
- **Tests:** unit tests for domain, renderers, services and upgrade functions. No tests for React components or repositories, and no integration or e2e tests unless asked. Keep `bun test`.
- **Terraform** is applied manually. CI (`release.yml`) bumps the version; never bump it by hand.
