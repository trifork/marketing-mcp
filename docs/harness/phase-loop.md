# Phase loop (orchestrator)

The orchestrating build agent runs this loop once per phase in `feature_list.json`, in order (P0 → P5). The orchestrator implements the phase. It may delegate steps to `general` subagents, but reviews and the harness review are always done by subagents.

## 1. Start the phase

1. Follow the Startup Workflow in `AGENTS.md`.
2. Set the phase `status` to `in-progress`. Write its base SHA into `progress.md` → Markers as `P<n>_BASE`.

## 2. Implement, step by step

- Do the steps in order and set each one `in-progress` → `done`. Record evidence in `progress.md` → Evidence.
- **Delegating a step:** the prompt must stand on its own. Copy in the step text, the phase's `acceptance`, `outOfScope`, the boundaries from `AGENTS.md`, and the files involved. Don't write "based on the plan". Ask for: the diff summary, any open questions, and a ready-to-paste `progress.md` block (Evidence table rows `| <step> | <command> | <result> |` and Decisions bullets for choices or accepted deviations). Implementers don't edit `progress.md`. Implementers put throwaway files, worktrees and servers under `/tmp/opencode/impl-<PHASE_ID>/`; `/tmp/opencode/e2e-<PHASE_ID>/` belongs to the e2e reviewer (they collided in P3). Every delegation prompt also says: start servers in the background, wrap every long command (builds, browser checks, docker, terraform) in `timeout`, never wait on an interactive process, and stop what you started before returning (the P4 fix subagent hung in an agent-browser check after committing).
- **Record as you go:** paste that block into `progress.md` before starting the next step, and record a spike's decision the moment it passes. Before review, every finished step has an Evidence row (P2's reviewers flagged missing evidence).
- **Gates:** spike steps (P2.1, P4.1) block the steps after them. If a spike fails beyond its pre-approved fallback, or a decision turns out to be impossible, set the phase to `blocked` and ask the user.
- **Commits:** make one-line semantic commits at safe points. Each `git commit` asks the user for permission. Never push.
- **Before review:** run every command in the phase's `verification`, and check every `acceptance` item yourself.

## 3. Review

Set the phase to `in-review`. Start both passes as `reviewer` subagents. They can run in parallel. Fill in the templates in `reviewer-prompts.md` from the phase's entry in `feature_list.json`.

- **Pass 1, general code review** of `git diff P<n>_BASE..HEAD` against `AGENTS.md`, `acceptance` and `reviewFocus`.
- **Pass 2, end-to-end** check of the running app against `acceptance` and `e2eScenarios`.

**Satisfied** means the reviewer's last message ends with `VERDICT: SATISFIED`. That requires no open `critical`, `high` or `medium` findings. Each `low` or `nit` finding is either fixed, or declined with a one-line reason in `progress.md` → Reviews.

**Fix loop:**

1. Fix the findings and re-run `bun run verify`.
2. Send a follow-up to the same reviewer session (pass its `sessionID`) with the fix commits and how each finding was handled.
3. Re-run pass 2 after any code fix, even if pass 1 found the problem.
4. After 3 rounds without SATISFIED, stop and ask the user.

Log each round in `progress.md` → Reviews, and increment `reviews.*.rounds` in `feature_list.json`.

## 4. Close the phase

1. Make the last commits. Record `P<n>_DONE` in Markers and the phase's SHAs in `commits`. Set `status` to `done` and fill in `evidence` with a one-line summary that points to `progress.md`.
2. Commit the state files: `chore(harness): close P<n>`.

## 5. Harness review (before the next phase starts)

1. Start a `general` subagent with the prompt in `harness-review.md`. The orchestrator doesn't edit harness files itself at this point.
2. Read the subagent's report. If it asks the user anything, pass the question on before you continue.
3. Commit its changes: `chore(harness): prepare P<n+1>`. Set `harnessReview` to `done`.
4. Start the next phase from step 1.
