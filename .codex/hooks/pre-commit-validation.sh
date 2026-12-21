#!/usr/bin/env bash

set -euo pipefail

hook_input="$(cat)"
pending_command="$(jq -r '.tool_input.command // ""' <<< "$hook_input")"

[[ "$pending_command" =~ ^git[[:space:]]+commit ]] || exit 0

has_staged_match() {
  local pattern="$1"
  local file_path

  while IFS= read -r file_path; do
    [[ -z "$file_path" ]] && continue
    rg -q "$pattern" "$file_path" && return 0
  done

  return 1
}

nx_scope=(run-many)
git rev-parse --verify HEAD~1 >/dev/null 2>&1 && nx_scope=(affected --base=HEAD~1)

staged_typescript_files="$(git diff --cached --name-only --diff-filter=ACMR -- '*.ts' '*.tsx')"
if [[ -n "$staged_typescript_files" ]] && has_staged_match ': any' <<< "$staged_typescript_files"; then
  printf '%s\n' 'TYPE SAFETY WARNING: staged TypeScript contains : any. Replace them with explicit types before committing.' >&2
fi

if has_staged_match "throw new Error\\('TODO'\\)" <<< "$staged_typescript_files"; then
  printf '%s\n' "BLOCKED: staged files contain throw new Error('TODO')." >&2
  exit 2
fi

if ! pnpm nx "${nx_scope[@]}" -t lint test build >&2; then
  printf '%s\n' 'BLOCKED: lint, test or build failed.' >&2
  exit 2
fi
