#!/usr/bin/env bash
# Session start: install, start the local DB once it exists (P2+), run the verify gate.
# Agent permissions ask before running *.sh; inside a session, run `bun run verify` directly.
set -euo pipefail

root="$(cd "$(dirname "$0")" && pwd)"
app="$root/apps/marketing-mcp"

cd "$app"
bun install --frozen-lockfile

if [ -f compose.yaml ]; then
  bun run db:up
fi

bun run verify

git -C "$root" log --oneline -5
echo "Next steps: feature_list.json (active phase) -> progress.md -> session-handoff.md"
