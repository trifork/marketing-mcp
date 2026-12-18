# Progress

The project log. Newest entries go at the top of each section. Record facts and evidence, not narrative.

## Current State

**Last Updated:** 2026-12-18
**Active phase / step:** P1 done; next: harness review, then P2
**Branch / HEAD:** main / a44abba
**`./init.sh`:** green

## Markers

Later phases refer to these SHAs.

| Marker | SHA | Meaning |
|---|---|---|
| P0_BASE | 1fac12c | Harness installed; P0 diff base |
| P0_PIN | ed645dc | Commit with the output-pinning snapshot test (P0.1) |
| P1_BASE | 1d96ad9 | P1 diff base |
| P1_DONE | a44abba | Last P1 commit before harness review |
| GALLERY_SHA | 1d96ad9 | Last commit that still has `server/src/gallery/render-markdown.ts` (P1.6) |
| P0_DONE | a6f0e38 | Last P0 commit before harness review |
| P*_DONE | | Last commit of each phase, before its harness review |

## Decisions

Decisions made during implementation. Decisions from the user go in `docs/data-driven-brand.md`.

- **2026-12-18, P0.0:** the harness README goes to `docs/harness/README.md`, so it doesn't overwrite the repo README.

## Evidence

| Step | Command / check | Result |
|---|---|---|
| P0.0 | `./init.sh` | green: typecheck, lint, format, 68 tests |
| P1 | e2e: built server run from /tmp, MCP dump vs a6f0e38 | identical (327,318 B); / 404, /admin 200, Docker uid 1000, dev MCP OK |
| P1 | `bun run verify` | green, 73 tests, 2 snapshots, build |
| P0 | e2e: HTTP dump, gallery HTML and screenshots vs ed645dc | identical; /health 200; /health/links 680 checked, 0 broken |
| P0 | `bun run verify` | green, 96 tests, 2 snapshots |
| P0.1 | `bun test src/output-pin.test.ts` twice | 2 snapshots written, then stable (320 KB) |

## Reviews

| Phase | Pass | Round | Open findings (severity) | Resolution |
|---|---|---|---|---|
| P0 | general | 1 | 1 low: trailing whitespace in the snapshot | Declined: it is recorded tool output; editing it would break the pin |
| P0 | e2e | 1 | none | SATISFIED |
| P1 | general | 1 | (cancelled: it tried to read paths outside the repo) | Restarted with a repo-only rule |
| P1 | general | 2 | 1 medium: ARCHITECTURE.md auth note contradicted Easy Auth | Fixed in a44abba; SATISFIED |
| P1 | e2e | 1 | none | SATISFIED |

## Blockers / Risks

- 

## Notes for Next Session

Out-of-scope findings, refactoring ideas and repeated mistakes go here. The harness review reads this section.

- Rule and overview prose is still hardcoded in tool code (icons, imagery, logos, typography heading '(1920 × 1080 slide canvas)'). Admins must be able to edit rules, so it has to move into the brand before P4 (suggest P2 or P3, as long as output parity holds).
- Role colours aren't checked against the palette in the schema; it only throws at render time. This is a save-time service rule in P2/P3.
- Reviewer prompts need an explicit rule: access only files inside the repo; use Context7, not package sources elsewhere. A P1 review was blocked by permissions for reading outside paths.
- P1 decisions accepted by the review: the lint guard covers src/domain, src/tools and UI *.tsx routes; the SPA shell is at /admin; the Bun idleTimeout is a global 90 s; tests use a ?raw preload shim; telemetry flush works through the Nitro shutdown hook but isn't proven with a real connection string.
- init.sh still has a fallback to server/, which can be removed.
- The P0 implementer committed P0.2–P0.5 as one commit, because the intermediate states didn't pass verify.
- 
