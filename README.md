# Trifork Marketing MCP

MCP server that gives AI agents Trifork marketing context: brand colors, typography, logos, imagery, layout, tone of voice, and more.

Any questions should be addressed to Malthe Kringelbach Iversen on: mki@trifork.com

## Run locally

Requires [Bun](https://bun.sh).

```sh
cd apps/marketing-mcp
bun install
bun run dev
```

The server listens on `http://localhost:8809/mcp`. The repo's `opencode.json` connects to it automatically. `bun run build` then `bun run start` runs the production build on the same port.

## Repository

- `apps/marketing-mcp/` — the MCP server and (soon) the `/admin` brand editor ([architecture](apps/marketing-mcp/ARCHITECTURE.md))
- `infrastructure/` — Terraform for Azure Container Apps
- `docs/` — brand decisions
