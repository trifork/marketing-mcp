# AGENTS.md

MCP server that gives AI agents Trifork marketing context (brand, tone of voice). It is being rebuilt as a database-backed TanStack Start app with a `/admin` brand editor. The decisions are in `docs/data-driven-brand.md`, and they win over any older doc. The current phase is in `feature_list.json`.

## Layout

- `server/` is the app and the only code CI builds and tests. In P1 it moves to `apps/marketing-mcp/`. Convention: applications go in `apps/`, and shared libraries would go in `packages/`. There are no Bun workspaces while there is only one app. Read the app's `ARCHITECTURE.md` before changing tools.
- `infrastructure/` holds the Terraform for Azure Container Apps. See `infrastructure/AGENTS.md`.
- `claude-design-reference-project/` is an imported Trifork design system. It is reference material only and is not built, linted or deployed.
- `docs/ambiguities.md` records brand decisions where the sources conflict. Check it before changing brand values or tool content.
- `docs/harness/` describes how phases run: the phase loop, the reviewer prompts and the harness review. The orchestrating agent reads it; implementers don't need to.

## Startup Workflow

1. Read `feature_list.json`. The active phase is the first one whose status isn't `done`. Then read `progress.md`, and `session-handoff.md` if it has content.
2. Run `git log --oneline -10`.
3. Run `./init.sh`: install, local DB (from P2), verify gate. If it fails, fix that before adding scope.

## Commands

Run these from the app folder (`server/` until P1, then `apps/marketing-mcp/`). Use Bun, never npm or node.

```sh
bun install --frozen-lockfile
bun run verify        # the CI gate: typecheck, lint, format:check, bun test (+ build from P1)
bun test src/x.test.ts
bun run format        # fixes format:check failures
bun run dev           # http://localhost:8809/mcp; the repo opencode.json connects to it
bun run db:up         # from P2: SQL Server in Docker (compose.yaml in the app folder)
```

## Working Rules

- **One feature at a time:** work on one phase, and do its steps in order. Each commit must pass `bun run verify`; if intermediate steps can't, commit them together and say which steps the commit covers. Don't start the next phase until the previous phase's commits and its harness review are done.
- **Stay in scope:** follow the phase's `outOfScope` list in `feature_list.json` and the boundaries below. If something is out of scope, write it under "Notes for next session" in `progress.md` instead of doing it.
- **Unknowns:** if a final decision turns out to be impossible, or a library behaves differently than the decision assumes, stop and ask the user. Don't work around it.
- **Library APIs:** look up current docs (Context7) before using Drizzle v1 RC, TanStack Start/Form, Nitro, shadcn/ui, TipTap (`@tiptap/markdown`), azapi or the Azure SQL free offer. These APIs move fast.

## Boundaries (all phases)

- **Git:**
  - Never `git push`, and never amend, rebase or reset commits.
  - Commit messages are one line: `<type>(<scope>): <imperative summary>`.
- **Versions:** never bump them by hand. CI bumps the app's `package.json` after each release.
- **HTML/CSS templates:** slide layouts, `base.css`, and the component and social HTML snippets are immutable. P0 may move them, and P2 moves them into the DB, but their content must not change.
- **Brand files:** delete brand JSON, MD, HTML, CSS and SVG files only in P2, and only after seed parity is proven.
- **Env files:** don't create `.env` files. Agent permissions deny reading them. Local config goes in `compose.yaml` and the `package.json` scripts. Azure config comes from Container App env vars, Key Vault and the managed identity.
- **DB access:** `/mcp`, `/health` and `/health/links` never query the DB. Don't poll it or keep idle connections open. Either would stop the free-tier DB from auto-pausing.
- **Browser safety:** `src/domain` must stay browser-safe, so it can't import `node:*`, `bun`, Drizzle, the MCP server SDK or `*.server.ts`.
- **Terraform:** never run `terraform apply` or `destroy`. Run `plan` only after the user agrees.
- **Build sessions only:** implement only in a build session. Plan-mode sessions write only under `~/.opencode/plan/`.

## Tests

- Unit-test the domain, renderers, services and upgrade functions. Build test data with `createTestBrand()` (`src/create-test-brand.ts`), not real brand data. The one exception is the output-pinning snapshot test (`src/output-pin.test.ts`): never update its snapshot (`bun test -u`) before P2 deletes it; a diff there is a parity bug.
- Don't test React components, repositories, or HTTP and framework wiring. Don't commit integration or e2e tests. The e2e reviewer checks end-to-end behaviour on the fly.

## Tool conventions (lint-enforced in `eslint.config.js`)

- There is one folder per tool, `src/tools/<kebab-name>/`, and the tool name is the folder name in snake_case. Filenames are kebab-case.
- Tools are `defineTool({ name, icon, annotations, render })` in `src/tools/<kebab-name>/index.ts` (lint error elsewhere), listed in `src/tools/registry.ts`. Lint requires `icon` and `annotations.readOnlyHint`; the title and description live in `src/brand/tools.json`.

## Definition of Done

A step or phase is done only when:

- [ ] every acceptance criterion in `feature_list.json` is met, with evidence (the command and its result) in `progress.md`
- [ ] `bun run verify` is green
- [ ] docs that describe the changed behaviour (`ARCHITECTURE.md`, `README.md`, layout lines here) are updated in the same phase
- [ ] no dead code, unused imports or orphaned files are left behind
- [ ] for a phase: both reviewers are satisfied and the phase is committed (see `docs/harness/phase-loop.md`)

## End of Session

1. Update `progress.md` with the state, the evidence and the exact next step. Update the statuses in `feature_list.json`.
2. If you stop in the middle of a step, fill in `session-handoff.md`.
3. Commit only safe states. Leave the repo in a state where `./init.sh` passes, or write down in `progress.md` why it doesn't.

## Release

- Every push to `main` that touches the app builds `ghcr.io/trifork/marketing-mcp:<version>` and `:latest`, tags `v<version>`, and has CI commit a patch bump to the app's `package.json` (`.github/workflows/release.yml`; P1 points its paths, context and version file at `apps/marketing-mcp/`).
- PRs push `:<branch>-snapshot` images.
- Prod doesn't pull `latest`. It runs the version pinned in `infrastructure/environments/prod/tf_locals.tf` (`local.version`), which is changed by hand at deploy time. Deploying is a manual Terraform step; see `infrastructure/AGENTS.md`.
