---
name: pr-evidence
description: Prints antes e depois das telas afetadas por uma PR, tirados na stack e2e local e anexados num comentário da PR. Use só quando o dono pedir `Evidência PR <repo>#<n>`.
---

# Evidência visual em PR (sob pedido)

Esta skill roda só sob pedido do dono e só comenta nas PRs que ele indicar. Comandos, portas e banco local vêm do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §2); conta e dados de teste, do §7.

## 1. Escopo
1. Leia a PR com `gh pr view <n> -R <repo> --json title,body,baseRefName,headRefOid,files` e `gh pr diff`.
2. Liste as telas afetadas:
   - arquivos de frontend no diff: componentes, rotas, templates e estilos, inclusive os de lib compartilhada que a tela consome;
   - para cada um, ache a rota pelo `*.routes.ts` ou pelo `loadComponent`.
3. Se a PR não tiver mudança visual (backend, refactor, testes), responda "sem tela afetada" ao dono. Não comente na PR.
4. Mais de 5 telas ou rota ambígua: confirme a lista com o dono antes de rodar.

## 2. Montar os dois lados
- **Dois worktrees em scratch:** `git -C <repo> worktree add <scratch>/pr<n>-base origin/<base>` e `... <scratch>/pr<n>-head <headRefOid>`. Instale as dependências em cada um com a instalação congelada do perfil §2.
- **Um lado por vez:** os dois worktrees disputam as mesmas portas e o mesmo banco. Antes, leia as portas no config e2e da revisão e confira se nenhum dev server do dono está nelas. Se estiver, pare e avise.
- **Credenciais:** passe ao teste só o caminho do arquivo de credenciais do e2e, como o perfil §7 indicar. Nunca leio nem imprimo o conteúdo.
- **Abrir a stack** pelo próprio teste (regra da skill `playwright-cli`: sempre passar pelo teste, nunca abrir a URL direto):
  ```bash
  PLAYWRIGHT_HTML_OPEN=never npx nx e2e <projeto-e2e> --skip-nx-cache -- \
    --project=<projeto autenticado> <spec de sessão autenticada> --debug=cli   # em background
  playwright-cli attach tw-XXXX
  playwright-cli pause-at <spec>:<penúltima linha>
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
- **Encerrar o lado:** `close`, parar o processo em background e derrubar o banco e2e com o comando do repositório.

## Armadilhas da captura
- **`pause-at` na última linha** do spec faz o teste correr até o fim e fechar o browser. Use `step-over` até parar na última linha com a tela aberta.
- **Tela de login:** capture num contexto isolado, sem sessão, com os campos vazios. Não capture durante o setup, porque um `step-over` passa direto pelo preenchimento.
- **Navegação pelo menu** (quando a rota direta perde o estado): use nomes exatos. Match parcial clica no item errado quando dois menus têm rótulos parecidos.
- **Lockfile:** se o head conflitar no merge local, mantenha o lock da base e aplique só a dependência da PR. Registre isso no comentário.
- **Comparação:** sem ImageMagick, use um script com `pngjs`; com tolerância de 25/255 por canal, ruído de antialiasing vira 0%.
- **Limites da stack e2e:** seed que cria só a conta deixa as tabelas vazias, e serviço que não sobe na stack gera aviso de erro de carga. Para a evidência mostrar linhas, o seed precisa ter dados.
- **Script de captura de exemplo:** [capture-example.sh](capture-example.sh) recebe sessão, lado, pasta de saída e a lista `slug=/rota`. Rode o mesmo comando nos dois lados. Tela que depende de interação (select ou calendário aberto) é capturada à mão.

## 3. Conferir antes de publicar
- Olhe cada PNG com Read:
  - só dados do seed e2e, nenhum dado real e nenhuma credencial;
  - nenhum toast de erro inesperado;
  - o "depois" mostra mesmo a mudança.
- Se o "depois" der erro ou crash, isso é um achado. Reporte ao dono e não esconda no print.
- O limite do anexo é 10 MB por imagem.

## 4. Comentário na PR
Use `gh pr comment <n> -R <repo> --body-file body.md --attach before-x.png --attach after-x.png ...`. O `gh` precisa ser 2.99 ou superior.

`body.md` traz:
- **Ambiente:** stack e2e local (banco descartável), base `<sha curto>` e head `<sha curto>`.
- **Testado:** rotas, viewport e passos.
- **Mudança:** uma tabela por tela, com `![antes](./before-x.png)` e `![depois](./after-x.png)`. O `gh` troca o caminho pela URL do upload.
- **Limites:** o que não foi coberto. Inclua telas sem dados por dependerem de serviço que não sobe na stack local.

Comentar na PR é escrita externa: faço só no pedido do dono para aquela PR.

## 5. Limpar
- `git worktree remove` dos dois.
- `playwright-cli close-all`.
- Apague os PNGs do scratch depois do upload.
