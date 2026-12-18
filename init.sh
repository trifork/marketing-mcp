#!/usr/bin/env bash
# Session start: install, start the local DB once it exists (P2+), run the verify gate.
# Agent permissions ask before running *.sh; inside a session, run `bun run verify` directly.
set -euo pipefail

root="$(cd "$(dirname "$0")" && pwd)"
app="$root/apps/marketing-mcp"
[ -d "$app" ] || app="$root/server" # moved to apps/marketing-mcp/ in P1

cd "$app"
bun install --frozen-lockfile

if [ -f compose.yaml ]; then
  bun run db:up
fi

if bun -e 'process.exit(require("./package.json").scripts?.verify ? 0 : 1)'; then
  bun run verify
else
  # Before P0.0 adds the verify script
  bun run typecheck
  bun run lint
  bun run format:check
  bun test
fi

git -C "$root" log --oneline -5
echo "Next steps: feature_list.json (active phase) -> progress.md -> session-handoff.md"
