#!/usr/bin/env bash

set -euo pipefail

hook_input="$(cat)"
patch_content="$(jq -r '.tool_input.command // ""' <<< "$hook_input")"
issues=()

[[ "$patch_content" == *"NgModule"* ]] && issues+=("NgModule")
[[ "$patch_content" == *"@Input("* ]] && issues+=("@Input")
[[ "$patch_content" == *"@Output("* ]] && issues+=("@Output")
[[ "$patch_content" == *"BehaviorSubject"* ]] && issues+=("BehaviorSubject")
[[ "$patch_content" == *"*ngIf"* || "$patch_content" == *"*ngFor"* ]] && issues+=("legacy-control-flow")

[[ ${#issues[@]} -eq 0 ]] && exit 0

message="Component pattern warning: ${issues[*]}. Use standalone components, input()/output(), signals, and @if/@for."
jq -n --arg message "$message" '{hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: $message}}'
