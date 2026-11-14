# painel-dev

Mod do Claude Code (hooks module) agnóstico de projeto, derivado do `specifor-4asset`.

## O que tem

- **Painel** (`/painel [uso|agentes|sessao|git|fluxo|guia|cheio|normal]`): abas de uso e limites do plano, agentes animados, timeline da sessão por ator, Git & PR com checks, Fluxo (pipeline, modelo por comando, régua de complexidade, QA local, triagem) e guia.
- **Faixa de alertas** acima do prompt: branch protegida, árvore atrás da base, CI falhando, conflito, contexto > 85%.
- **Rodapé** colorido pelo estado; **toasts** de commit, PR e transição de CI.
- `/painel-status` (resumo para colar), `/painel-sessao`, `/painel-tamanho`, `/painel-guia`.
- Envio de comandos com confirmação (`validate`, `commit`, `pr`, `review`, `spec`, `task`); o resto só preenche o prompt.

## Tamanho

Abre cheio por padrão (`/painel normal` ou `/painel-tamanho` alterna).

- Tela principal: o painel fica acima do prompt, na largura total e com toda a altura que sobra.
- Layout fullscreen (alt-screen, a partir de 110 colunas): o painel fica ao lado da transcrição, e o engine limita a largura a 45%. Para largura total, rode na tela principal: `CLAUDE_CODE_NO_FLICKER=0 claude`, ou fixe `"tui": "default"` e `"env": { "CLAUDE_CODE_NO_FLICKER": "0" }` em `~/.claude/settings.json`.
- Um tamanho que você ajustou com `ctrl+x ←/→/↑/↓` vence o pedido do plugin.

## Agnóstico

- Branch base: `origin/HEAD`, senão o primeiro de `origin/main`, `origin/master`, `origin/develop`.
- Branches protegidas: `main`, `master`, `develop`, `staging`.
- QA local: detecta pnpm/npm/yarn/bun (campo `packageManager` ou lockfile), Nx (`nx.json`), scripts `lint/typecheck/test/build/e2e/dev/start` e `compose.yaml`/`docker-compose.yml`.
- Fluxo: primeiro arquivo encontrado entre `<repo>/.claude/painel-dev.json`, `<repo>/.claude/hooks/prompt-router.config.json` e `~/.claude/painel-dev.json`; sem nenhum, usa o fluxo embutido (fable/opus/sonnet/haiku).
- Goal: filas em `.agent/Tasks/goal/*/FILA.md` (`**n/m entregues**`); ausente, fica vazio.

Formato do arquivo de fluxo:

```json
{
  "commands": { "plan": { "model": "opus", "use": "PRD" } },
  "complexity": {
    "signals": "texto",
    "levels": { "S": { "effort": "medium", "when": "..." } }
  },
  "models": { "opus": "Opus 5.5" }
}
```

## Instalação (escopo user, todos os projetos)

```sh
claude plugin marketplace add /Users/halissonbrancalhao/Development/_base/tools/claude/plugins/painel-dev
claude plugin install painel-dev@halisson-plugins --scope user
```

O marketplace é a própria pasta: edite aqui e rode `/reload-plugins`.
Atalhos `ctrl+x *`: `tools/claude/keybindings.painel-dev.json` → `~/.claude/keybindings.json`.

## Verificação

```sh
claude plugin validate .
claude plugin test .
```
