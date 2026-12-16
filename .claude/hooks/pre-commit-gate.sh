#!/usr/bin/env bash
# PreToolUse (Bash, if: "Bash(git commit *)"): gate de validação antes de commit.
# - Lê o input como JSON no stdin (não existe $CLAUDE_TOOL_INPUT).
# - Bloqueia com exit 2 + motivo no stderr; avisos não-bloqueantes vão como additionalContext.
set -uo pipefail

INPUT=$(cat)
CMD=$(jq -r '.tool_input.command // empty' <<<"$INPUT")
CWD=$(jq -r '.cwd // empty' <<<"$INPUT")
[[ "$CMD" == *"git commit"* ]] || exit 0
cd "${CWD:-${CLAUDE_PROJECT_DIR:-.}}" || exit 0

BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")
STAGED_TS=$(git diff --cached --name-only --diff-filter=ACMR -- '*.ts' '*.tsx' 2>/dev/null)

WARNING=""
if [[ -n "$STAGED_TS" ]]; then
  ANY_COUNT=$(echo "$STAGED_TS" | xargs grep -l ': any' 2>/dev/null | wc -l | tr -d ' ')
  [[ "$ANY_COUNT" -gt 0 ]] && WARNING="$ANY_COUNT arquivo(s) staged contêm ': any'. /type-audit lista os casos."
  if echo "$STAGED_TS" | xargs grep -l "throw new Error('TODO')" >/dev/null 2>&1; then
    echo "Commit bloqueado: há throw new Error('TODO') em arquivos staged." >&2
    exit 2
  fi
fi

NX_SCOPE=(run-many)
git rev-parse --verify HEAD~1 >/dev/null 2>&1 && NX_SCOPE=(affected --base=HEAD~1)

run_targets() {
  for target in "$@"; do
    if ! npx nx "${NX_SCOPE[@]}" -t "$target" >/dev/null 2>&1; then
      echo "Commit bloqueado: 'nx $target' falhou. Rode 'npx nx ${NX_SCOPE[*]} -t $target' para ver o erro." >&2
      exit 2
    fi
  done
}

if [[ "$BRANCH" == design/* ]]; then
  run_targets lint build
else
  run_targets lint test build
fi

if [[ -n "$WARNING" ]]; then
  jq -nc --arg msg "$WARNING" '{hookSpecificOutput: {hookEventName: "PreToolUse", additionalContext: $msg}}'
fi
exit 0
