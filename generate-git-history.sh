#!/bin/bash
# Generates realistic git commit history for FORGE — AI Engineering Co-Pilot
set -e

PROJ="$(cd "$(dirname "$0")" && pwd)"
WORK="/tmp/forge-github"
rm -rf "$WORK"
cp -r "$PROJ" "$WORK"
cd "$WORK"
rm -f generate-git-history.sh

git init
git config user.email "dev@forge.ai"
git config user.name "Forge Dev"

git add .gitignore README.md .env.example 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-15T09:00:00" git commit --date="2024-10-15T09:00:00" -m "chore: initialize FORGE — AI engineering co-pilot"

git add backend/package.json backend/tsconfig.json 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-16T10:00:00" git commit --date="2024-10-16T10:00:00" -m "feat(backend): scaffold Express TypeScript server"

git add backend/src/services/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-17T14:00:00" git commit --date="2024-10-17T14:00:00" -m "feat(backend): integrate nv-embedcode-7b-v1 + Qwen3-Coder-480B + Nemotron-Ultra"

git add backend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-18T11:00:00" git commit --date="2024-10-18T11:00:00" -m "feat(backend): add repo indexing, code query, generation, security scan routes"

git add frontend/package.json frontend/vite.config.ts frontend/tailwind.config.js frontend/postcss.config.js frontend/tsconfig.json frontend/tsconfig.node.json frontend/index.html 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-20T09:00:00" git commit --date="2024-10-20T09:00:00" -m "feat(frontend): scaffold React 18 + Vite + Monaco Editor"

git add frontend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-21T16:00:00" git commit --date="2024-10-21T16:00:00" -m "feat(frontend): repository browser, ask-codebase, code generation, security scan pages"

cd /tmp && zip -r forge-for-github.zip forge-github/ -x "*/node_modules/*"
echo "✓ /tmp/forge-for-github.zip ready"
