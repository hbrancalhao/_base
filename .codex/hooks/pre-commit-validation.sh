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

base_reference="HEAD~1"
git rev-parse --verify HEAD~1 >/dev/null 2>&1 || base_reference="HEAD"

staged_typescript_files="$(git diff --cached --name-only -- '*.ts' '*.tsx')"
if [[ -n "$staged_typescript_files" ]] && has_staged_match ': any' <<< "$staged_typescript_files"; then
  printf '%s\n' 'TYPE SAFETY WARNING: staged TypeScript contains : any. Run $type-audit before committing.' >&2
fi

if has_staged_match "throw new Error\\('TODO'\\)" < <(git diff --cached --name-only); then
  printf '%s\n' 'BLOCKED: staged files contain throw new Error(\047TODO\047).' >&2
  exit 2
fi

pnpm nx affected:lint --base="$base_reference"
pnpm nx affected:test --base="$base_reference"
pnpm nx affected:build --base="$base_reference"
