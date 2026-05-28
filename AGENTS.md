# Trifork Brand Guidelines MCP Server

## Runtime

Bun — not Node.js. Bun auto-loads `.env`, no dotenv.

- `bun run <script>` / `bun test` / `bun install` / `bunx`

## Project Structure

```
src/
├── index.ts                    # MCP server entry (stdio transport)
├── lib/                        # Infrastructure/utilities
│   └── cache/
├── services/                   # Business logic
│   └── brand-guidelines/
└── corax/
    ├── setup.ts                # Client config (base URL, API key header)
    └── lib/                    # Generated SDK (don't edit)
```

- Regenerate Corax SDK: `CORAX_BASE_URL=https://api.corax.app bun run generate:corax-sdk`
- Validate env vars: `bun run validate-env`

## Barrel Convention

Every module directory has an `index.ts` with explicit named re-exports:

```ts
// src/lib/cache/index.ts
export { TtlCache } from "./cache";
```

- Named re-exports only — never `export *`
- Implementation in `<name>.ts`, tests in `<name>.test.ts`, barrel in `index.ts`
- Only export the public surface; internal helpers stay private

## Testing

`bun test`. Tests live alongside implementation in the same directory.

## Linting & Formatting

- `bun run lint` — ESLint with typescript-eslint
- `bun run format` — Prettier (write)
- `bun run format:check` — Prettier (check only)
- `bun run typecheck` — `tsc --noEmit`

Use Zod for runtime validation of unknown external data (e.g., API responses).

## Environment Variables

Defined in `.example.env`. The `validateEnv.ts` script checks:

- All vars in code exist in `.example.env`
- All required vars in `.example.env` are set at runtime
- Mark optional vars with `validateEnv-optional` in the example value

## CI/CD

GitHub Actions workflow in `.github/workflows/release.yml`:

- **On PR**: typecheck → lint → format:check → test → build + push snapshot Docker image to GHCR
- **On push to main**: same CI, then release Docker image (version tag + `latest`), auto-bump patch version in `package.json`, git tag, GitHub Release

Version lives in `package.json`. Every merge to main auto-increments patch.

## Docker

- `docker compose up` runs the MCP server on port 8809
- Clients authenticate with `X-API-Key` header
