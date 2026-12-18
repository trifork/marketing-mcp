# Progress

The project log. Newest entries go at the top of each section. Record facts and evidence, not narrative.

## Current State

**Last Updated:** 2026-12-18
**Active phase / step:** P3 done; next: harness review, then P4
**Branch / HEAD:** main / 4ae2a7e
**`./init.sh`:** green

## Markers

Later phases refer to these SHAs.

| Marker | SHA | Meaning |
|---|---|---|
| P0_BASE | 1fac12c | Harness installed; P0 diff base |
| P0_PIN | ed645dc | Commit with the output-pinning snapshot test (P0.1) |
| P3_BASE | 7024b8a | P3 diff base |
| P3_DONE | 4ae2a7e | Last P3 commit before harness review |
| P2_BASE | 61cf540 | P2 diff base |
| P2_DONE | 153cc3e | Last P2 commit before harness review |
| P1_BASE | 1d96ad9 | P1 diff base |
| P1_DONE | a44abba | Last P1 commit before harness review |
| GALLERY_SHA | 1d96ad9 | Last commit that still has `server/src/gallery/render-markdown.ts` (P1.6) |
| P0_DONE | a6f0e38 | Last P0 commit before harness review |
| P*_DONE | | Last commit of each phase, before its harness review |

## Decisions

Decisions made during implementation. Decisions from the user go in `docs/data-driven-brand.md`.

- **2026-12-18, P3:** server functions live in `src/server-fns/` (importable by the P4 UI); the `/admin` loader calls `getBrand`, because Start only bundles server functions reachable from the client.
- **2026-12-18, P3:** auth middleware puts the ready `BrandService` on the context (503 until loaded); other failures map to a generic 500 (400 for a bad envelope).
- **2026-12-18, P3 review (user choice):** audit events are App Insights custom events: OTel log records with `microsoft.custom_event.name`, via `AzureMonitorLogExporter`; added `@opentelemetry/api-logs` + `sdk-logs` ~0.200.0 to match the exporter. Real arrival in `customEvents` is checked after the P5 deploy.
- **2026-12-18, P3:** `user` is the Entra object id; the display name is in `details.userName`.
- **2026-12-18, P3:** `saveBrand` returns `{ok, brand, warnings} | {ok:false, errors, warnings}`; link checks are bounded (5 s per URL, 10 s total).
- **2026-12-18, P3:** Start's CSRF check needs a same-origin `Sec-Fetch-Site`/`Origin`/`Referer`; curl/e2e/P5 smoke tests must send one.
- **2026-12-18, P2.1 spike (done before P2.3; recorded at phase close):** Drizzle v1 RC chosen, no Prisma fallback (drizzle-orm/kit 1.0.0-rc.6, mssql 12.8.9, tedious 20.6). Proven: Bun runtime, nvarchar(max) JSON round-trip (æøå, emoji, quotes), `migrate()` from the built Nitro `.output`.
- **2026-12-18, P2:** migrations are bundled into the server (`import.meta.glob` `?raw`) and written to a temp folder for the migrator at boot, so boot works from any cwd and the image holds only `.output`. Replaced the Dockerfile COPY + cwd-relative path after e2e found the cwd bug.
- **2026-12-18, P2:** boot skips the `/admin` prerender via `process.env.TSS_PRERENDERING`; `import.meta.prerender` is false there.
- **2026-12-18, P2:** brand cache lives on `globalThis` (Symbol.for), because the Nitro plugin and the Start route bundles get separate copies of `runtime.server.ts`.
- **2026-12-18, P2:** the seed is the v1 brand; tool prose moved via immutable upgrades 1→2 and 2→3, so the first boot exercises upgrade + write-back as `system`. `.describe()` strings and per-argument headings stay in code (structure, accepted by review).
- **2026-12-18, P2:** tools may only take optional enum arguments, because all outputs are pre-rendered into the cache.
- **2026-12-18, P0.0:** the harness README goes to `docs/harness/README.md`, so it doesn't overwrite the repo README.

## Evidence

| Step | Command / check | Result |
|---|---|---|
| P0.0 | `./init.sh` | green: typecheck, lint, format, 68 tests |
| P3 review fix | `bun /tmp/opencode/p3-fix/envelope.ts` (app audit sink → AzureMonitor `logToEnvelope`, no network) | `Microsoft.ApplicationInsights.Event`, baseType `EventData`, name `brand.saved`, audit.* properties |
| P3 review fix | prod build with APPLICATIONINSIGHTS_CONNECTION_STRING, 2 saves, SIGTERM | boot OK, saves 200 ×2, clean shutdown; network send not captured (HTTPS only) |
| P3 review fix | `bun run verify` (DB down) | exit 0; 139 pass |
| P3.0 | `bunx eslint` on a probe file using process.cwd(), import.meta.dirname, __dirname | 3× local/no-cwd-paths errors; `bunx eslint .` clean |
| P3.1 | prod build from /tmp/opencode/e2e-P3: getBrand without / with garbage x-ms-client-principal | 401 "Not signed in." both; hand-made base64 principal → 200 |
| P3.1 | `grep -rl dev-fake-user .output` | no matches |
| P3.2 | prod: save with invalid role colour | 200 {ok:false, errors:[{path:"colors.roles.0.color"}]} |
| P3.2 | dev: saveBrand orange 500 → #123456, then /mcp get_trifork_colors | shows #123456; restored #FF6600 |
| P3.2 | prod, DB stopped: saveBrand | 500 generic; /mcp unchanged; no audit line |
| P3.2 | prod without principal: /mcp, /health, /health/links | 200, 200, 200 |
| P3.3 | server logs after saves | one `brand.saved` per save with user and path old→new; long strings as {length,hash} |
| P3.4 | prod: save adding a 404 URL | ok:true, warning "Broken link … (HTTP 404)" |
| P3 | `bun test` / `bun run verify` (DB down) | 139 pass; exit 0 |
| P2 | e2e: built server from unrelated cwd, fresh DB (`down -v`, `db:up`) | 1 system audit 1→3, 1 row; restart: no write (updated_at unchanged) |
| P2 | e2e: DB-backed MCP dump vs af4d356 | identical (327,318 B); implementer also proved parity at ba13640 before the delete commit 132ff0a |
| P2 | e2e: DB stopped at boot | /health,/mcp 503; exit 1 after 120 s; DB started at 30 s → 200 |
| P2 | e2e: `sys.dm_exec_sessions` around /health, /health/links, full dump | 0 before, 0 after |
| P2 | e2e: hand-edited palette hex in DB | shows in dump after restart; restored |
| P2 | e2e: Docker image (only `.output`) vs compose DB | boots, uid 1000, migrations applied, no temp folders left |
| P2 | `bun run db:down && bun run verify` | green, 122 tests, /admin prerendered |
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
| P2 | general | 1 | 2 medium: tool prose hardcoded; P2 evidence missing in progress.md | Prose → 2→3 upgrade (50c95f2); evidence recorded at close |
| P2 | general | 2 | none | SATISFIED |
| P2 | e2e | 1 | 1 high: boot fails from another cwd (migrations path); 1 medium: progress.md | Fixed in 153cc3e; evidence recorded at close |
| P3 | general | 1 | 1 medium: audit sent as a span (dependency), not a custom event | User chose custom event; fixed in 4ae2a7e |
| P3 | general | 2 | none | SATISFIED |
| P3 | e2e | 1 | none | SATISFIED |
| P2 | e2e | 2 | none; fresh-DB "no audit" anomaly not reproduced | SATISFIED |

## Blockers / Risks

- 

## Notes for Next Session

Out-of-scope findings, refactoring ideas and repeated mistakes go here. The harness review reads this section.

- P1 decisions accepted by the review: the lint guard covers src/domain, src/tools and UI *.tsx routes; the SPA shell is at /admin; the Bun idleTimeout is a global 90 s; tests use a ?raw preload shim; telemetry flush works through the Nitro shutdown hook but isn't proven with a real connection string.
- The P0 implementer committed P0.2–P0.5 as one commit, because the intermediate states didn't pass verify.
- 
