# Reviewer prompts

Before sending a template, replace every `<…>` in it with values from the phase's entry in `feature_list.json` and from `progress.md` → Markers. Paste each list as-is. Both passes use the `reviewer` agent. That agent can't edit files, but it can run shell commands.

## Pass 1: general code review

```text
Review phase <PHASE_ID> "<PHASE_NAME>" of the repo /home/lasse/GitRepos/trifork/marketing-mcp.

Only access files inside /home/lasse/GitRepos/trifork/marketing-mcp (e2e may also use /tmp/opencode/e2e-<PHASE_ID>/ for throwaway files and worktrees). Use Context7 for library docs; don't read package sources outside the repo.

Diff to review: git diff <P_BASE>..HEAD (plus `git status --short` for anything uncommitted).
App folder: <APP_DIR>/. Read AGENTS.md, every nested AGENTS.md, and docs/data-driven-brand.md (final decisions; they override everything else) before reading the diff.

Phase goal: <DESCRIPTION>

Acceptance criteria (check each one, and say met / not met / can't tell, with file:line):
<ACCEPTANCE>

Out of scope for this phase (flag anything in the diff that does these):
<OUT_OF_SCOPE>

Focus areas:
<REVIEW_FOCUS>

Also check:
- Tests follow AGENTS.md: unit tests for domain/renderers/services/upgrades, built from createTestBrand(); no component, repository, wiring or integration tests.
- No dead code, unused exports, or files left orphaned by the diff. No filler comments.
- Docs that describe changed behaviour (ARCHITECTURE.md, README.md) were updated.
- Boundaries: no version bump, no HTML/CSS template content changed (`git diff <P_BASE>..HEAD -- '*.html' '*.css'` shows moves only, unless this is P2 moving them into the seed migration), no .env files.
- Docs drift: grep ARCHITECTURE.md, README.md and every AGENTS.md for statements that contradict docs/data-driven-brand.md or the code at HEAD (auth, storage, paths, commands, boot); each one is a medium finding.
- Library usage matches current docs (look up Drizzle v1 RC, TanStack Start, Nitro, the MCP SDK and azapi with Context7 when in doubt).

Run `cd <APP_DIR> && bun run verify` yourself, and report the result.

Return findings in your usual format. End with exactly one line:
VERDICT: SATISFIED   (no open critical/high/medium findings)
VERDICT: NOT SATISFIED
```

## Pass 2: end-to-end test against the requirements

```text
End-to-end test phase <PHASE_ID> "<PHASE_NAME>" of /home/lasse/GitRepos/trifork/marketing-mcp. Act as a tester, not a code reviewer. Your job is to show, by running the app, that each acceptance criterion holds.

Only access files inside /home/lasse/GitRepos/trifork/marketing-mcp (e2e may also use /tmp/opencode/e2e-<PHASE_ID>/ for throwaway files and worktrees). Use Context7 for library docs; don't read package sources outside the repo.

Read AGENTS.md and docs/data-driven-brand.md first. App folder: <APP_DIR>/. Phase base commit: <P_BASE>. Markers: <MARKERS>.

Acceptance criteria:
<ACCEPTANCE>

Scenarios to run (at least these; add any the criteria need):
<E2E_SCENARIOS>

Rules:
- Don't edit, commit or delete repo files. Put any throwaway files under /tmp/opencode/e2e-<PHASE_ID>/. If you change DB data, restore it before you finish.
- Start every built server from an unrelated cwd under /tmp/opencode/e2e-<PHASE_ID>/ (`bun run <absolute APP_DIR>/.output/server/index.mjs` with the env vars from the `start` script), never from <APP_DIR>; cwd bugs slipped past twice.
- Restart any server left over from earlier runs (check port 8809 first), so you don't test a stale build.
- Local DB: `cd <APP_DIR> && bun run db:up`. Stop and start the container with `docker compose` from <APP_DIR>.
- Scripted server-function calls need same-origin `Sec-Fetch-Site`/`Origin`/`Referer` headers, or Start's CSRF check rejects them. Scripted calls don't replace driving the real UI with agent-browser.
- Load the agent-browser skill for anything in a browser. Save screenshots to /tmp/opencode/e2e-<PHASE_ID>/.
- To dump every MCP tool output (tools/list + one call per argument set) from a running server:
    cd <APP_DIR> && MCP_URL=http://localhost:8809/mcp MCP_OUT=/tmp/opencode/e2e-<PHASE_ID>/dump.json bun -e "$(cat /home/lasse/GitRepos/trifork/marketing-mcp/docs/harness/mcp-dump.ts)"
  To get a baseline from an older commit:
    git worktree add /tmp/opencode/e2e-<PHASE_ID>/base <SHA>
  then install and run it there, and diff the two dumps with `diff <(jq -S . a.json) <(jq -S . b.json)`.
  Remove the worktree when you're done.
- Start servers in the background and wrap every long command (build, agent-browser, docker, terraform) in `timeout`. Never wait on an interactive process; if something hangs, kill it and report NOT TESTABLE.
- Ask before running `terraform plan`. Never run apply.
- Stop every server and container you started.

Report: a table with each acceptance criterion → PASS / FAIL / NOT TESTABLE, the exact commands, and the evidence (output excerpts, screenshot paths). List failures as findings with a severity. End with exactly one line:
VERDICT: SATISFIED   (every criterion PASS, or NOT TESTABLE with a reason the orchestrator accepts)
VERDICT: NOT SATISFIED
```

## Follow-up after fixes (same reviewer session)

```text
Fixed in <SHAS>. How each finding was handled:
<FINDING → FIX or DECLINED: reason>
Only access files inside /home/lasse/GitRepos/trifork/marketing-mcp (e2e may also use /tmp/opencode/e2e-<PHASE_ID>/ for throwaway files and worktrees). Use Context7 for library docs; don't read package sources outside the repo.
Background servers, `timeout` on every long command, never wait on an interactive process. Re-check those findings, then re-run anything the fixes could have affected. Same output format and VERDICT line as before.
```
