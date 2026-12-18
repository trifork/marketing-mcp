# Trifork Marketing MCP

MCP server that gives AI agents Trifork marketing context: brand colors, typography, logos, imagery, layout, tone of voice, and more.

Any questions should be addressed to Malthe Kringelbach Iversen on: mki@trifork.com

## Run locally

Requires [Bun](https://bun.sh) and Docker (the brand lives in SQL Server).

```sh
cd apps/marketing-mcp
bun install
bun run db:up   # SQL Server 2022 in Docker on port 1433; waits until healthy and creates the `marketing` database
bun run dev
```

The server listens on `http://localhost:8809/mcp`, and the brand editor is at `http://localhost:8809/admin` (signed in as a fake dev user). The repo's `opencode.json` connects to it automatically. `bun run build` then `bun run start` runs the production build on the same port. On boot the app runs the migrations (the first boot creates the table and seeds the brand), so `/mcp` and `/health` answer 503 for a moment. `bun run db:down` stops the database and keeps its data; `docker compose down -v` deletes it.

`bun run verify` (typecheck, lint, format, tests, build) doesn't need the database.

## Repository

- `apps/marketing-mcp/` — the MCP server and the `/admin` brand editor ([architecture](apps/marketing-mcp/ARCHITECTURE.md))
- `infrastructure/` — Terraform for Azure Container Apps
- `docs/` — brand decisions
