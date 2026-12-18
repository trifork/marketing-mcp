# Harness for the data-driven brand project

This is the agent harness for this repo, installed in P0.0 (`1fac12c`). The table below maps the original harness files to their repo paths. This README itself lives at `docs/harness/README.md`, not the repo root. `validate-harness.mjs` scores the harness 100/100. That only checks structure; it says nothing yet about how well the harness works in practice.

## Files → repo paths

| File here | Repo path | Purpose |
|---|---|---|
| `AGENTS.md` | `AGENTS.md` (replaces the current one) | Startup workflow, commands, boundaries, test policy, definition of done. Valid from the start of P0. |
| `infrastructure/AGENTS.md` | `infrastructure/AGENTS.md` (new) | Terraform rules, moved out of the root file. Corrects "prod runs `latest`": prod actually pins `local.version`. Adds the SQL admin group and the editor assignment. |
| `docs/data-driven-brand.md` | `docs/data-driven-brand.md` (new) | The final decisions. Overrides the HTML decision docs, which live outside the repo. |
| `feature_list.json` | `feature_list.json` | Phases P0–P5, each with steps, acceptance criteria, scope limits, verification commands, review focus, e2e scenarios and status fields. |
| `progress.md` | `progress.md` | Log: markers (`P0_PIN`, `GALLERY_SHA`, `P<n>_BASE/DONE`), decisions, evidence, review rounds, notes for the next session. |
| `session-handoff.md` | `session-handoff.md` | Filled in only when a session stops in the middle of a step. |
| `init.sh` | `init.sh` (`chmod +x`) | Session start: install, `db:up` once a `compose.yaml` exists, then `bun run verify`. It finds `server/` or `apps/marketing-mcp/` on its own. |
| `docs/harness/phase-loop.md` | same | The orchestrator loop: implement → two reviews → fix → commit → harness review. |
| `docs/harness/reviewer-prompts.md` | same | Templates for the general review, the e2e review and the follow-up after fixes. |
| `docs/harness/harness-review.md` | same | Prompt for the between-phase harness review subagent, plus how to retire the harness after P5. |
| `docs/harness/mcp-dump.ts` | same | Dumps every tool output over HTTP, for parity diffs in e2e. Tested against today's server: 11 tools, exit 0. It isn't a committed test, and it sits outside the app, so CI doesn't lint it. |

**Install (step P0.0):**

1. Copy the files (this README goes to `docs/harness/README.md`; never overwrite the repo `README.md`).
2. `chmod +x init.sh`.
3. Add `"verify": "bun run typecheck && bun run lint && bun run format:check && bun test"` to `server/package.json`.
4. Run `./init.sh`.
5. Commit `chore(harness): add phase harness`.

## Key design choices

- **Gate:** `bun run verify` is the one gate, shared by implementers, reviewers and CI. Your opencode permissions ask before any `*.sh*` command and every `git commit`, and that stays as it is. So `init.sh` only runs at session start, and each commit asks you to approve it.
- **Phase rules:**
  - Each phase lists its acceptance criteria, `outOfScope`, and e2e scenarios.
  - Reviewers finish with `VERDICT: SATISFIED`, which means no open critical, high or medium findings.
  - After 3 review rounds without SATISFIED, the orchestrator escalates to you.
- **Behaviour parity is proven by diffs, not snapshots kept forever:**
  - P0.1 pins the current output in its own commit (`P0_PIN`).
  - P0 and P1 must keep it byte-identical.
  - P2 compares the DB-backed HTTP dump with it, then deletes the pin together with the old files.
- **Refinements to your phase order** (the order itself is unchanged):
  - P0.0 installs the harness. P0.1 pins the output before any refactor.
  - The Dockerfile and `release.yml` move to `apps/marketing-mcp/` in P1, so `main` keeps releasing.
  - Spikes gate the phases that depend on them: P2.1 (Drizzle/tedious/Nitro, with Prisma 7 as the pre-approved fallback) and P4.1 (TipTap round-trip).
  - P1 records `GALLERY_SHA`, so P4 can port `render-markdown.ts` from git history.
- **Harness review:** a `general` subagent (the `reviewer` agent can't edit) loads `harness-creator` after each phase. It may only change harness files and upcoming phases. It turns repeated mistakes into guardrail steps and must not weaken criteria. After P5 the harness is retired, as decided: the tracking files are removed from the repo root.
- **Gotchas built into the rules:**
  - Agents can't read `.env` files, so local DB config goes in `compose.yaml` and the scripts.
  - `/health*` must never touch the DB, so free-tier auto-pause keeps working.
  - Bun text imports and `readFileSync(import.meta.url)` don't survive the Nitro bundle (P1 note).
  - `src/domain` browser-safety is enforced by lint.
- **TipTap:** checked against current docs (Context7). `@tiptap/markdown` supports custom nodes with `markdownTokenizer`, `parseMarkdown` and `renderMarkdown`. Inline atom nodes (`inline: true, atom: true`) fit chips, and atom block nodes fit locked cards. Whether the round-trip on real prose is byte-identical (list markers, tables, escaping) isn't proven yet. P4.1 tests it and asks you if it isn't.

## Proposal: creating the managed identity's DB user

Use the **one-time SQL in the runbook**, run by a member of `marketing-mcp-admins`. Don't use the Terraform `mssql` provider. The provider would need the machine running Terraform to reach SQL (a firewall rule for your IP) and to be signed in as an Entra admin. It's also an extra provider for two statements that run once.

## Open questions

None. All of them are resolved in `docs/data-driven-brand.md`. The only remaining input is the list of `/admin` editors (users, or a group name + object ID), which is optional and asked for at the start of P5.
