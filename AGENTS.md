# AGENTS.md

MCP server that serves Trifork marketing context (brand, tone of voice) to AI agents.

## Layout

- `server/` — the Bun/TypeScript MCP server. The only code CI builds and tests. Read `server/ARCHITECTURE.md` before adding tools.
- `infrastructure/` — Terraform for Azure Container Apps (`environments/prod` + `modules/`).
- `claude-design-reference-project/` — imported Trifork design system (HTML/CSS/JSX, brand rules in `README.md`, `SKILL.md`). Reference material for writing tool content; not built, linted, or deployed.
- `docs/ambiguities.md` — resolved brand decisions (palette, weights, logos, overlays, etc.) where sources conflict. Check it before changing brand values or tool content.

## Server commands

Run from `server/` with Bun (not npm/node). CI runs, in order:

```sh
bun install --frozen-lockfile
bun run typecheck
bun run lint
bun run format:check   # `bun run format` to fix; also formats the tool .md content files
bun test               # single file: bun test src/server.test.ts
```

`bun run dev` serves `http://localhost:8809/mcp`; the repo `opencode.json` connects to it as the `trifork_marketing_mcp` MCP server.

## Tool conventions (lint-enforced in `server/eslint.config.js`)

- One folder per tool: `src/tools/<kebab-name>/`, tool name = folder name in snake_case. `registerTool` outside `src/tools/` is a lint error.
- Tool name must be an inline string literal; config must have `description` and `annotations.readOnlyHint`.
- Filenames are kebab-case.

## Release and deploy

- Every push to `main` builds `ghcr.io/trifork/marketing-mcp:<version>` + `:latest`, tags `v<version>`, and CI commits a patch bump to `server/package.json`. Don't bump the version by hand.
- PRs push `:<branch>-snapshot` images.
- Terraform has no CI; it is applied manually from `infrastructure/environments/prod`. State lives in a shared backend (`rg-corax-tfstate`). Prod runs the `latest` tag.
- The `ghcr-token` Key Vault secret is a `<changeme>` placeholder in Terraform and is set manually in Azure.
