#!/usr/bin/env bash
# =============================================================================
# setup-token-tools.sh - Instala RTK e Graphify na máquina (idempotente)
# =============================================================================
#
# Política e motivos: .agent/System/token_efficiency.md
#
# Uso:
#   ./scripts/setup-token-tools.sh            # máquina: rtk (hook global) + graphify (CLI)
#   ./scripts/setup-token-tools.sh --dry-run  # só mostra o que faria
#   ./scripts/setup-token-tools.sh --graph    # projeto atual: gera graphify-out/ só de código
#
# Não faz: pipelines/proxy do rtk, `graphify install` global, MCP hospedado.
# =============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

DRY_RUN=false
GRAPH_ONLY=false
RTK_EXCLUDES='["git commit", "git push", "git merge", "git rebase", "git reset", "git pull", "gh pr merge", "rm", "sudo"]'

for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=true ;;
    --graph) GRAPH_ONLY=true ;;
    -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "Opção desconhecida: $arg" >&2; exit 1 ;;
  esac
done

run() {
  if $DRY_RUN; then echo "[dry-run] $*"; else eval "$@"; fi
}

ensure_brew_pkg() {
  command -v "$1" >/dev/null && { echo "ok: $1 $("$1" --version 2>&1 | head -1)"; return; }
  run "brew install $1"
}

rtk_config_path() {
  rtk config 2>/dev/null | sed -n 's/^Config: //p'
}

copy_wrapper() {
  local wrapper="$HOME/.claude/hooks/rtk-guarded.sh"
  cmp -s "$SCRIPT_DIR/rtk-guarded.sh" "$wrapper" && return 0
  run "mkdir -p \"$HOME/.claude/hooks\" && cp \"$SCRIPT_DIR/rtk-guarded.sh\" \"$wrapper\" && chmod +x \"$wrapper\""
}

# Hook RTK atrás do wrapper: só comandos de leitura de uma lista fechada são reescritos.
install_guarded_hook() {
  local dir="$1" settings="$1/settings.json" wrapper="$HOME/.claude/hooks/rtk-guarded.sh"
  [[ -d "$dir" ]] || return 0
  if grep -q 'rtk-guarded.sh' "$settings" 2>/dev/null; then echo "ok: hook rtk protegido em $settings"; return 0; fi
  run "CLAUDE_CONFIG_DIR=\"$dir\" rtk init -g --agent claude --hook-only --auto-patch >/dev/null"
  run "sed -i '' \"s|\\\"rtk hook claude\\\"|\\\"/bin/sh '$wrapper'\\\"|\" \"$settings\""
  $DRY_RUN && return 0
  grep -q 'rtk-guarded.sh' "$settings" && ! grep -q '"rtk hook claude"' "$settings" \
    || { echo "erro: hook rtk sem wrapper em $settings; corrija à mão" >&2; exit 1; }
}

tune_rtk_config() {
  local cfg; cfg="$(rtk_config_path)"
  [[ -f "$cfg" ]] || { run "rtk config --create >/dev/null"; cfg="$(rtk_config_path)"; }
  $DRY_RUN && { echo "[dry-run] ajustar pro_hint/exclude_commands em $cfg"; return 0; }
  python3 - "$cfg" "$RTK_EXCLUDES" <<'PY'
import sys
path, excludes = sys.argv[1], sys.argv[2]
text = open(path).read()
text = text.replace("pro_hint = true", "pro_hint = false")
text = text.replace("exclude_commands = []", f"exclude_commands = {excludes}")
open(path, "w").write(text)
PY
}

configure_rtk() {
  command -v rtk >/dev/null || { $DRY_RUN && echo "[dry-run] configurar rtk após instalar"; return 0; }
  tune_rtk_config
  copy_wrapper
  for dir in "${CLAUDE_CONFIG_DIR:-$HOME/.claude}" "$HOME/.claude"; do install_guarded_hook "$dir"; done
  command -v codex >/dev/null && run "rtk init -g --codex </dev/null" && drop_codex_hook
  return 0
}

drop_codex_hook() {
  local hooks="$HOME/.codex/hooks.json"
  [[ -f "$hooks" ]] || return 0
  run "jq '.hooks.PreToolUse |= (map(.hooks |= map(select(.command != \"rtk hook codex\"))) | map(select(.hooks | length > 0)))' '$hooks' > '$hooks.tmp' && mv '$hooks.tmp' '$hooks'"
  echo "Codex: o RTK age por instrução (~/.codex/RTK.md). O hook 'rtk hook codex' não reescreve e foi removido."
}

install_graphify() {
  command -v graphify >/dev/null && { echo "ok: $(graphify --version)"; return; }
  run "uv tool install graphifyy"
}

build_graph() {
  command -v graphify >/dev/null || { echo "graphify ausente: rode sem --graph primeiro" >&2; exit 1; }
  [[ -f .graphifyignore ]] || { echo "sem .graphifyignore: copie o do _base antes" >&2; exit 1; }
  git check-ignore -q graphify-out/ 2>/dev/null || { echo "graphify-out/ não está no .gitignore: adicione antes (grafo tem dezenas de MB)" >&2; exit 1; }
  run "GRAPHIFY_BACKEND=none graphify extract . --code-only --no-viz"
  run "GRAPHIFY_BACKEND=none graphify cluster-only . --no-viz --no-label"
}

if $GRAPH_ONLY; then build_graph; exit 0; fi

ensure_brew_pkg rtk
ensure_brew_pkg uv
configure_rtk
install_graphify
echo "Pronto. Reinicie o agente. Medir: rtk gain"
