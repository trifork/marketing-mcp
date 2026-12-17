# Trifork Marketing MCP

MCP server that gives AI agents Trifork marketing context: brand colors, typography, logos, imagery, layout, tone of voice, and more.

Any questions should be addressed to Malthe Kringelbach Iversen on: mki@trifork.com

## Run locally

Requires [Bun](https://bun.sh).

```sh
cd server
bun install
bun run dev
```

The server listens on `http://localhost:8809/mcp`. The repo's `opencode.json` connects to it automatically.

## Repository

- `server/` — the MCP server ([architecture](server/ARCHITECTURE.md))
- `infrastructure/` — Terraform for Azure Container Apps
- `docs/` — brand decisions
