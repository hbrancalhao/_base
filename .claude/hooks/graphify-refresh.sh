#!/usr/bin/env bash
# Atualiza o grafo de código em background quando o projeto já tem um (ver .agent/System/token_efficiency.md).
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
[[ -f graphify-out/graph.json ]] && command -v graphify >/dev/null || exit 0
lock="graphify-out/.refresh.lock"
find "$lock" -maxdepth 0 -mmin +10 -exec rmdir {} \; 2>/dev/null
mkdir "$lock" 2>/dev/null || exit 0
( GRAPHIFY_BACKEND=none graphify update . >graphify-out/.refresh.log 2>&1; rmdir "$lock" ) </dev/null >/dev/null 2>&1 &
exit 0
