# Progress

The project log. Newest entries go at the top of each section. Record facts and evidence, not narrative.

## Current State

**Last Updated:** 2026-12-18
**Active phase / step:** P0 done; next: harness review, then P1
**Branch / HEAD:** main / a6f0e38
**`./init.sh`:** green

## Markers

Later phases refer to these SHAs.

| Marker | SHA | Meaning |
|---|---|---|
| P0_BASE | 1fac12c | Harness installed; P0 diff base |
| P0_PIN | ed645dc | Commit with the output-pinning snapshot test (P0.1) |
| GALLERY_SHA | | Last commit that still has `server/src/gallery/render-markdown.ts` (P1.6) |
| P0_DONE | a6f0e38 | Last P0 commit before harness review |
| P*_DONE | | Last commit of each phase, before its harness review |

## Decisions

Decisions made during implementation. Decisions from the user go in `docs/data-driven-brand.md`.

- **2026-12-18, P0.0:** the harness README goes to `docs/harness/README.md`, so it doesn't overwrite the repo README.

## Evidence

| Step | Command / check | Result |
|---|---|---|
| P0.0 | `./init.sh` | green: typecheck, lint, format, 68 tests |
| P0 | e2e: HTTP dump, gallery HTML and screenshots vs ed645dc | identical; /health 200; /health/links 680 checked, 0 broken |
| P0 | `bun run verify` | green, 96 tests, 2 snapshots |
| P0.1 | `bun test src/output-pin.test.ts` twice | 2 snapshots written, then stable (320 KB) |

## Reviews

| Phase | Pass | Round | Open findings (severity) | Resolution |
|---|---|---|---|---|
| P0 | general | 1 | 1 low: trailing whitespace in the snapshot | Declined: it is recorded tool output; editing it would break the pin |
| P0 | e2e | 1 | none | SATISFIED |

## Blockers / Risks

- 

## Notes for Next Session

Out-of-scope findings, refactoring ideas and repeated mistakes go here. The harness review reads this section.

- Rule and overview prose is still hardcoded in tool code (icons, imagery, logos, typography heading '(1920 × 1080 slide canvas)'). Admins must be able to edit rules, so it has to move into the brand before P4 (suggest P2 or P3, as long as output parity holds).
- Role colours aren't checked against the palette in the schema; it only throws at render time. This is a save-time service rule in P2/P3.
- The P0 implementer committed P0.2–P0.5 as one commit, because the intermediate states didn't pass verify.
- 
