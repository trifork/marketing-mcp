# Trifork Marketing MCP — Monorepo

## Structure

```
.
├── server/            # MCP server application (Bun + TypeScript)
└── infrastructure/    # Terraform (Azure Container Apps + Key Vault)
```

## Server (`server/`)

Bun — not Node.js. Bun auto-loads `.env`, no dotenv.

- `bun run <script>` / `bun test` / `bun install` / `bunx`
- All commands run from `server/` directory.

### Project Structure

```
server/src/
├── index.ts                    # MCP server entry (HTTP transport)
├── lib/                        # Infrastructure/utilities
│   ├── cache/
│   └── logger/
├── services/                   # Business logic
│   └── brand-guidelines/
└── corax/
    ├── setup.ts                # Client config (base URL, API key header)
    └── lib/                    # Generated SDK (don't edit)
```

- Regenerate Corax SDK: `CORAX_BASE_URL=https://api.corax.app bun run generate:corax-sdk`
- Validate env vars: `bun run validate-env`

### Barrel Convention

Every module directory has an `index.ts` with explicit named re-exports:

```ts
// src/lib/cache/index.ts
export { TtlCache } from "./cache";
```

- Named re-exports only — never `export *`
- Implementation in `<name>.ts`, tests in `<name>.test.ts`, barrel in `index.ts`
- Only export the public surface; internal helpers stay private

### Testing

`bun test`. Tests live alongside implementation in the same directory.

### Linting & Formatting

- `bun run lint` — ESLint with typescript-eslint
- `bun run format` — Prettier (write)
- `bun run format:check` — Prettier (check only)
- `bun run typecheck` — `tsc --noEmit`

Use Zod for runtime validation of unknown external data (e.g., API responses).

### Environment Variables

Defined in `server/.example.env`. The `validateEnv.ts` script checks:

- All vars in code exist in `.example.env`
- All required vars in `.example.env` are set at runtime
- Mark optional vars with `validateEnv-optional` in the example value

### Docker

- `docker compose up` (from `server/`) runs the MCP server on port 8809
- Clients authenticate with `X-API-Key` header

## Infrastructure (`infrastructure/`)

Terraform deploying to Azure Container Apps.

```
infrastructure/
├── modules/                    # Reusable modules (container_app, key_vault_secret, etc.)
└── environments/
    └── prod/                   # Production stack
```

- `cd infrastructure/environments/prod && terraform init && terraform apply`
- Secrets stored in Azure Key Vault, pulled at runtime via Managed Identity
- Image version managed in `tf_locals.tf`

## CI/CD

GitHub Actions workflow in `.github/workflows/release.yml`:

- **On PR**: typecheck → lint → format:check → test → build + push snapshot Docker image to GHCR
- **On push to main**: same CI, then release Docker image (version tag + `latest`), auto-bump patch version in `server/package.json`, git tag, GitHub Release

Version lives in `server/package.json`. Every merge to main auto-increments patch.
