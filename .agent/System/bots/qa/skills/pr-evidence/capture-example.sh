#!/bin/bash
# Captura as mesmas telas em um dos lados da PR (antes ou depois).
#
# Uso:
#   BASE_URL=http://localhost:<porta> capture-example.sh <sessao> <lado> <pasta-saida> <slug=/rota>...
#
# Exemplo:
#   BASE_URL=http://localhost:4200 ANON="login=/auth/login" \
#     capture-example.sh tw-abcd before ./shots users-list=/users orders-list=/orders
#
# Variáveis:
#   BASE_URL  obrigatória; origem da stack e2e local
#   VIEWPORT  opcional; largura e altura (padrão "1280 800"; igual nos dois lados)
#   ANON      opcional; telas sem sessão, "slug=/rota" separadas por espaço
set -u

if [ "$#" -lt 4 ]; then
  sed -n '2,14p' "$0" >&2
  exit 2
fi
: "${BASE_URL:?defina BASE_URL com a origem da stack e2e local}"

SESSION="$1"; SIDE="$2"; OUT_DIR="$3"; shift 3
VIEWPORT="${VIEWPORT:-1280 800}"
ANON="${ANON:-}"
FAILURES=0
mkdir -p "$OUT_DIR" || exit 1

pw() { playwright-cli -s="$SESSION" "$@" > /dev/null 2>&1; }

resize() { pw resize "${VIEWPORT% *}" "${VIEWPORT#* }"; }

settle() {
  pw run-code "async page => { await page.waitForLoadState('networkidle'); await page.waitForTimeout(1200); }"
}

shot() {
  settle && pw screenshot --filename="$OUT_DIR/$SIDE-$1.png"
}

report() { # <status> <slug>
  if [ "$1" -eq 0 ]; then echo "ok $SIDE-$2"; return; fi
  echo "FALHOU $SIDE-$2" >&2
  FAILURES=$((FAILURES + 1))
}

capture() { # <slug=/rota>
  pw goto "$BASE_URL${1#*=}" && shot "${1%%=*}"
  report $? "${1%%=*}"
}

capture_anonymous() { # <slug=/rota>: contexto isolado, sem a sessão autenticada
  if ! pw tab-new "$BASE_URL${1#*=}" --isolated-context=anon; then
    report 1 "${1%%=*}"
    return
  fi
  resize && shot "${1%%=*}"
  report $? "${1%%=*}"
  pw tab-close
}

resize || { echo "FALHOU: sessão $SESSION indisponível" >&2; exit 1; }
for screen in "$@"; do capture "$screen"; done
for screen in $ANON; do capture_anonymous "$screen"; done

[ "$FAILURES" -eq 0 ]
