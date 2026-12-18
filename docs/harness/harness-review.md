# Between-phase harness review

After a phase is closed (phase loop step 5), the orchestrator starts a **`general`** subagent with the prompt below. It has to be a `general` subagent, because the `reviewer` agent can't edit files. The orchestrator fills in the `<…>` values, then commits whatever the subagent changes as `chore(harness): prepare <NEXT_ID>`.

```text
Load the `harness-creator` skill first and follow its guidance. Your job: improve this repo's agent harness so the next phase goes better. You change harness files only. You don't implement anything.

Repo: /home/lasse/GitRepos/trifork/marketing-mcp
Phase just finished: <PHASE_ID> "<PHASE_NAME>", commits <P_BASE>..<P_DONE>
Next phase: <NEXT_ID> "<NEXT_NAME>"
Reviewer outcome for the finished phase (from progress.md → Reviews):
<REVIEW_SUMMARY: rounds per pass, findings by severity, recurring themes>

Harness files: AGENTS.md, infrastructure/AGENTS.md (and any other nested AGENTS.md), feature_list.json, progress.md, session-handoff.md, init.sh, docs/harness/*.
Final decisions (read-only for you): docs/data-driven-brand.md.

Check these:
1. Accuracy. Does every path, command, folder name, script and port in AGENTS.md, init.sh, feature_list.json and the reviewer prompts still match the repo at HEAD? Run `./init.sh` (or `bun run verify` in the app folder) and confirm the documented commands work.
2. Repeated mistakes. In the reviewer findings, the fix commits and progress.md → "Notes for Next Session", look for any mistake or correction that came up twice or more. For each one, propose the cheapest guardrail: a lint rule, a type, a check in `verify`, or a single AGENTS.md line. Tooling-based guardrails go into the next phase as a new step. You don't write that code yourself.
3. Next phase readiness. For <NEXT_ID>, check the following against what was actually built:
   - Can its steps be done as written?
   - Are its acceptance criteria concrete and checkable?
   - Do its verification commands and e2eScenarios work, given new scripts, ports, env vars and Docker setup?
   - Do its outOfScope boundaries match where the previous phase stopped?
   - Do its reviewFocus items cover the riskiest parts?
   Tighten or clarify where needed.
4. Context budget. AGENTS.md holds only what an agent can't work out from the repo. Remove lines that the code or ARCHITECTURE.md now makes obvious, change "target"/"from Pn" wording into present tense where it's now true, and keep AGENTS.md under about 100 lines. Add a nested AGENTS.md only if a folder has rules that apply only inside it.
5. Score. Run `node ~/.agents/skills/harness-creator/scripts/validate-harness.mjs --target /home/lasse/GitRepos/trifork/marketing-mcp` and fix real gaps. Don't game keywords.

You may change:
- the harness files listed above, including steps, acceptance, verification, reviewFocus, e2eScenarios, notes and inputs of the NEXT and later phases

You may NOT:
- edit app code, tests, Terraform, CI or ARCHITECTURE.md/README.md. Report doc drift as a finding for the next phase instead.
- change statuses, evidence, commits or markers of finished phases
- remove or weaken an acceptance criterion, or contradict docs/data-driven-brand.md. Those need the user, so list them as questions instead.
- commit, push, or run terraform plan/apply

Return in this format (no other prose):
- Changes: file → what → why (one line each)
- Guardrails proposed for <NEXT_ID> (added as steps): …
- Validator score before → after, and the lowest subsystem
- Questions for the user (blocking / non-blocking): …
```

## After P5

Run the same review with "Next phase: none (retirement)". Retiring the harness is decided, so the subagent lists exactly what to remove:

- delete `feature_list.json`, `progress.md`, `session-handoff.md`, `init.sh`, `docs/harness/`
- remove the phase routing from `AGENTS.md`
- keep `docs/data-driven-brand.md` as the decision record

The orchestrator applies the list and commits it as `chore(harness): retire phase harness`.
