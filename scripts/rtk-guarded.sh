#!/bin/sh
# Wrapper do hook RTK (ver .agent/System/token_efficiency.md).
# Só comandos de leitura de uma lista fechada são entregues ao rtk; qualquer outro
# segue sem reescrita e sem "allow", para que regras, hooks `if:` e o classificador
# do auto mode avaliem o comando original. Uso: rtk-guarded.sh [claude|codex]
agent="${1:-claude}"
input=$(cat)
printf '%s' "$input" | /usr/bin/python3 -I -c '
import json, re, shlex, sys

READ_ONLY = {"ls", "tree", "grep", "rg", "find", "jest", "vitest", "tsc", "eslint", "cd"}
GIT_READ = {"status", "log", "show", "branch", "blame", "ls-files"}
WRITE_FLAGS = {"--fix", "--pre", "-u", "--updateSnapshot", "--write"}
FIND_WRITE = {"-delete", "-exec", "-execdir", "-ok", "-okdir", "-fprint", "-fls"}
DIFF_SUMMARY = {"--stat", "--shortstat", "--name-only", "--name-status"}

def git_ok(args):
    if not args or args[0].startswith("-"):
        return False
    if args[0] == "diff":
        return any(a in DIFF_SUMMARY for a in args[1:])
    if args[0] == "branch":
        return all(a in {"-a", "-r", "-v", "-vv", "--list", "--show-current"} for a in args[1:])
    return args[0] in GIT_READ

def segment_ok(segment):
    try:
        words = shlex.split(segment)
    except ValueError:
        return False
    if not words or "=" in words[0]:
        return False
    if words[0] == "npx":
        words = words[1:]
    if not words:
        return False
    if any(w.split("=")[0] in WRITE_FLAGS for w in words):
        return False
    if words[0] == "find" and any(w in FIND_WRITE for w in words):
        return False
    return git_ok(words[1:]) if words[0] == "git" else words[0] in READ_ONLY

try:
    command = json.load(sys.stdin)["tool_input"]["command"]
except Exception:
    sys.exit(1)
if re.search(r"[`<>]|\$\(|\\\n", command):
    sys.exit(1)
segments = [s for s in re.split(r"&&|\|\||[;|\n]", command) if s.strip()]
sys.exit(0 if segments and all(segment_ok(s) for s in segments) else 1)
' || exit 0
printf '%s' "$input" | rtk hook "$agent"
