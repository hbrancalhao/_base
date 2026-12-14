---
name: pr-evidence
description: Prints antes e depois das telas afetadas por uma PR, tirados na stack e2e local e anexados num comentário da PR. Use só quando o dono pedir `Evidência PR <repo>#<n>` (salvae ou gdp).
---

# Evidência visual em PR (fase 3, sob pedido)

O dono decidiu em 2026-12-06: esta skill roda só sob pedido e só comenta nas PRs que ele indicar. A automação para toda PR fica para depois, se esta funcionar bem.

## 1. Escopo
1. Leia a PR com `gh pr view <n> -R <repo> --json title,body,baseRefName,headRefOid,files` e `gh pr diff`.
2. Liste as telas afetadas:
   - arquivos em `apps/panel/**` e `libs/panel/**`: componentes, rotas, templates e estilos;
   - para cada um, ache a rota pelo `*.routes.ts` ou pelo `loadComponent`.
3. Se a PR não tiver mudança visual (backend, refactor, testes), responda "sem tela afetada" ao dono. Não comente na PR.
4. Mais de 5 telas ou rota ambígua: confirme a lista com o dono antes de rodar.

## 2. Montar os dois lados
- **Dois worktrees em scratch:** `git -C <repo> worktree add <scratch>/pr<n>-base origin/<base>` e `... <scratch>/pr<n>-head <headRefOid>`. Instale as dependências em cada um (`pnpm i` no salvae, `npm ci` no gdp).
- **Um lado por vez:** as portas são fixas (salvae 3010/4210/3396; gdp 3021/4220/5436). Antes, confira se nenhum dev server do dono está nelas. Se estiver, pare e avise.
- **Credenciais:** `QA_ENV_FILE=<arquivo de credenciais do e2e>`. Nunca leio nem imprimo o conteúdo.
- **Abrir a stack** pelo próprio teste (regra da skill `playwright-cli`: sempre passar pelo teste, nunca abrir a URL direto):
  ```bash
  PLAYWRIGHT_HTML_OPEN=never npx nx e2e panel-e2e --skip-nx-cache -- \
    --project=<projeto autenticado> src/authenticated/authenticated-session.spec.ts --debug=cli   # em background
  playwright-cli attach tw-XXXX
  playwright-cli pause-at authenticated-session.spec.ts:<última linha>
  playwright-cli resume
  ```
- **Capturar cada tela:**
  ```bash
  playwright-cli goto <rota>
  playwright-cli snapshot
  playwright-cli screenshot --filename=<lado>-<slug>.png
  ```
  - Mesma viewport nos dois lados: `resize 1280 800`.
  - Desktop sempre. Mobile (`resize 390 844`) só quando o diff mexe em responsivo.
- **Encerrar o lado:** `close`, parar o processo em background e `nx run panel-e2e:e2e-db-down`.

## Lições da 1ª execução (salvae#121, 2026-12-06)
- **`pause-at` na última linha** do spec faz o teste correr até o fim e fechar o browser. Use `step-over` até parar na última linha com a tela aberta.
- **Tela de login:** capture num contexto isolado, sem sessão, com os campos vazios. Não capture durante o setup, porque um `step-over` passa direto pelo preenchimento.
- **Navegação pelo menu:** use nomes exatos. Match parcial clicou "Listar Usuários" no lugar de "Listar" Estabelecimentos.
- **Lockfile:** se o head conflitar no merge local, mantenha o lock da base e aplique só a dependência da PR (`pnpm add x@versão`). Registre isso no comentário.
- **Comparação:** sem ImageMagick na máquina. Script com `pngjs`; com tolerância de 25/255 por canal, ruído de antialiasing vira 0%.
- **Limites da stack e2e:** o seed cria só a conta (tabelas vazias), e sem os microservices TCP aparecem avisos de erro de carga. Precisa de um seed com dados para a evidência mostrar linhas.
- **Script de captura reutilizável:** `skills/pr-evidence/capture-salvae.sh` (copiado da 1ª execução).

## 3. Conferir antes de publicar
- Olhe cada PNG com Read:
  - só dados do seed e2e, nenhum dado real e nenhuma credencial;
  - nenhum toast de erro inesperado;
  - o "depois" mostra mesmo a mudança.
- Se o "depois" der erro ou crash, isso é um achado. Reporte ao dono e não esconda no print.
- O limite do anexo é 10 MB por imagem.

## 4. Comentário na PR
Use `gh pr comment <n> -R <repo> --body-file body.md --attach before-x.png --attach after-x.png ...`. O `gh` precisa ser 2.99 ou superior; aqui é 2.106.

`body.md` traz:
- **Ambiente:** stack e2e local (banco `_e2e` descartável), base `<sha curto>` e head `<sha curto>`.
- **Testado:** rotas, viewport e passos.
- **Mudança:** uma tabela por tela, com `![antes](./before-x.png)` e `![depois](./after-x.png)`. O `gh` troca o caminho pela URL do upload.
- **Limites:** o que não foi coberto. No gdp, telas que dependem da API remota não têm dados porque o bff não sobe.

Comentar na PR é escrita externa: faço só no pedido do dono para aquela PR.

## 5. Limpar
- `git worktree remove` dos dois.
- `playwright-cli close-all`.
- Apague os PNGs do scratch depois do upload.
