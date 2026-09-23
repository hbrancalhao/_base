#!/usr/bin/env bash

set -euo pipefail

hook_input="$(cat)"
prompt="$(jq -r '.prompt // ""' <<< "$hook_input")"

if [[ "$(git branch --show-current 2>/dev/null)" == design/* ]]; then
  printf '%s\n' 'DESIGN BRANCH: follow .agent/SOPs/design_to_dev_workflow.md; use PrimeNG components, surface colors, data-testid, signals, and @if/@for.'
elif [[ "$prompt" =~ (scaffold|new[[:space:]]domain|create[[:space:]]lib|new[[:space:]]entity|criar[[:space:]]dominio|nova[[:space:]]lib|nova[[:space:]]entidade) ]]; then
  printf '%s\n' 'SCAFFOLD: use $scaffold / domain-scaffolder. Create only the required domain, data-access, data-source, and feature layers with tags and aliases.'
elif [[ "$prompt" =~ (migrate|migrar|upgrade[[:space:]]pattern|modernize|modernizar|convert[[:space:]]ngIf|convert[[:space:]]to[[:space:]]signals) ]]; then
  printf '%s\n' 'MIGRATION: use $migrate / migration-assistant. Preserve behavior while moving to standalone, @if/@for, function inputs/outputs, inject(), and signals.'
elif [[ "$prompt" =~ (implement|criar|adicionar|refactor|nx[[:space:]]g|gerar|build|develop) ]]; then
  printf '%s\n' 'IMPLEMENTATION: read .agent/System/libs_architecture_pattern.md and base_rules.md first. Use facades, standalone components, and direct imports.'
fi
