#!/usr/bin/env bash
set -euo pipefail

# Safe preflight helper for RankForge. It DOES NOT auto-edit application code.
# Use it before asking Replit Agent to implement the accompanying prompt.

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

echo "=== RankForge preflight ==="
echo "Repo: $ROOT"
echo

if ! command -v git >/dev/null 2>&1; then
  echo "ERROR: git is not installed."
  exit 1
fi

echo "--- Current branch ---"
git branch --show-current || true
echo

echo "--- Working tree status (do not ignore this) ---"
git status --short || true
echo

if [[ -n "$(git status --porcelain 2>/dev/null || true)" ]]; then
  echo "WARNING: You have uncommitted changes."
  echo "No files will be reset or overwritten. Commit/stash only if YOU decide it is safe."
else
  echo "Working tree is clean."
  branch="backup/before-connect-upgrade-$(date +%Y%m%d-%H%M%S)"
  if git rev-parse --verify "$branch" >/dev/null 2>&1; then
    echo "Backup branch already exists: $branch"
  else
    git branch "$branch"
    echo "Created local backup branch: $branch"
  fi
fi
echo

echo "--- Required project files ---"
for f in package.json pnpm-workspace.yaml replit.md \
  artifacts/rankforge-exam-arena/src/App.tsx \
  artifacts/api-server/src/routes/index.ts \
  lib/api-spec/openapi.yaml; do
  if [[ -f "$f" ]]; then echo "OK   $f"; else echo "MISS $f"; fi
done
echo

echo "--- Available scripts ---"
node -e "const p=require('./package.json'); console.log(JSON.stringify(p.scripts||{},null,2))" 2>/dev/null || true
echo

echo "--- Next steps ---"
echo "1) Review RANKFORGE_CONNECT_UPGRADE_PROMPT.md."
echo "2) Open Replit Agent and ask it to read that file and execute Phase 0, then Phase 1 only."
echo "3) Review its diff before accepting changes."
echo "4) After changes, run: pnpm run build"
echo
echo "This script did not alter app source code or database data."
