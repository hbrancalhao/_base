---
name: release-gate
description: Aplique o gate de merge no SHA atual, integre na base do repo, faça a release noturna com as travas
  de migration e crie a tag beta. Use em veredito, pedido de merge, PR de segurança pronta e janela noturna.
---

# Gate de merge, release e tag beta

**Quem aplica (decisão D2, 2026-12-05):** o Tasker. Se `orca bot list` mostrar o bot "Release manager", ele assume esta skill inteira e o Tasker para de fazer merge, release e tag.

Regras extraídas do `auto-pipeline` sem mudança de conteúdo. Números de seção (5, 5.1, 8, 9) são os desta skill, e "seção 1" é a tabela Bases por repo; a seção 6 (esperar review) e a §6.1 (uma rodada de correção por veredito) continuam no `auto-pipeline`. Antes de qualquer merge ou tag, aplique `pipeline-idempotency`; regras do repo em `repo-guardrails`. A cada mudança de etapa (`pronta-merge`, `integrada`, `aguarda-janela`, `em-producao`, `beta`), grave no registro (`stage-registry`).

## Bases por repo

| Repo GitHub | Projeto Orca | Base da PR | Produção |
|---|---|---|---|
| salvae-org/salvae | salvae | develop | main |
| guiadepostos/gdp-monorepo | gdp-monorepo | develop | master |
| juvis-org/juvis | juvis-monorepo | main | main (o merge já é a release) |
| hbrancalhao/contabil | Fiscou | master | não há (master vai só para o Railway `fiscou`/`staging`) |

**juvis sem develop (decisão do dono, 2026-12-03):** a PR de feature vai contra `main`; o merge (squash) passa pelo gate da seção 5 com `<base>` = `main`, respeita a janela da seção 8, passo 3, e a trava de migration da seção 8. Não há PR develop → main. Se tocar `apps/mobile/**` ou `libs/mobile/**`, a tag beta vem em seguida (seção 9). Não peça backmerge do juvis.

**Fiscou (2026-12-06):** PR de feature contra `master`, merge com squash. Sem janela de produção, release noturna, tag beta nem backmerge: com o gate passando, o merge sai a qualquer hora. **Fiscou: agentes commitam (regra do repo desde a contabil#246, 2026-12-06; fonte: `.agent/Prompts/_context/critical_rules.md`, `.agent/SOPs/git_commit_instructions.md` e `.agent/SOPs/git_hooks_worktrees.md`):** agentes, bots e subagentes fazem stage, commit convencional (commitlint), push e PR em branch própria; nunca `--no-verify`. O hook do Fiscou não roda teste, então a validação do afetado vem **antes** do commit, em background: `pnpm nx affected -t lint test build --base=<base da SPEC ou origin/master> --parallel=2` (ou `-p <projetos tocados>`), nunca do workspace inteiro. `code-reviewer` estático antes do commit final. O merge em `master` é do Tasker depois do gate. O gate é o mesmo dos outros repos, inclusive a verificação local da seção 5.1 numa worktree descartável em `mktemp -d`, com `pnpm install --frozen-lockfile` e lint e build só do afetado contra `origin/master`. Trava: PR que remove ou renomeia coluna ou entity, ou muda tipo de coluna, não recebe merge: Needs you (o `DB_SYNCHRONIZE=true` aplica o schema no deploy e apaga dado no staging). PR que acrescenta SQL em `apps/api/src/app/database/migrations/` também: o rollout desse SQL é manual e do dono.

## Gate do QA (2026-12-05)

Se `orca bot list` mostrar o bot "QA": ao abrir a PR de release do salvae ou quando ela receber merge novo, peça o teste com `orca orchestration send --to bot:QA --type question --subject "Testar salvae <sha>" --body "<head de develop>; PRs incluídas"`. A release do salvae só é mergeada com mail `QA ok <repo> <sha>` cujo SHA é o head de `develop` incluído na release. `QA falhou` → não faça merge; item em Waiting até nova rodada do QA ou decisão do dono. Modo aviso (decisão D6): nas 5 primeiras releases do salvae com QA, `QA falhou` só vai ao item e não segura; conte-as pelo registro (`qa` preenchido em `salvae@release-*`) e, a partir da sexta, aplique a trava. Nos outros repos, o resultado do QA é só aviso no item. Sem bot QA, siga sem este gate.

## 5. Gate de merge (CI do GitHub não conta)

Antes de validar, confirme PR aberta e pronta, base esperada e rodada de ressalvas (§6.1). Todas as condições abaixo são exigidas:
1. O worker **terminou** (`worker_done`, ou status `idle` com nota final em `orca bot work list`) e reportou lint, test e build locais passando no último commit. Worker ainda `working` → não faça merge: ele pode estar subindo correção (lição gdp #451/#452).
2. A publicação de review do "Pull request review" mais recente para a PR, identificada pela autoria autorizada, tem `Veredito: APROVADO` (ou `APROVADO COM RESSALVAS`) e a linha `Commit revisado: <sha>` igual ao `headRefOid` atual (`gh pr view <n> -R <repo> --json headRefOid`). `Veredito: BLOQUEADO` → volta para o worker (achados marcados `[BLOQUEANTE]`).
3. `gh pr view <n> -R <repo> --json mergeable,reviewDecision` com estado mergeable confirmado e sem changes requested; nenhum thread de review sem resposta. Resultado desconhecido pede releitura.
4. A base coincide com a seção 1: `develop` no salvae/gdp, `main` no juvis e `master` no Fiscou. A `main` do juvis também exige a janela e a trava de migrations da seção 8.
5. **Status `pr-review/verdict` = success no `headRefOid`** (contrato com o Pull request review, 2026-12-03): `gh api repos/<repo>/commits/<headRefOid>/status --jq '.statuses[]|select(.context=="pr-review/verdict")'`. Sem status, `pending` ou `failure` → não faça merge; peça "Revisar de novo <repo>#<n>". Use o status mais recente desse contexto, com descrição/veredito e link coerentes com a review. O contrato do bot continua obrigatório mesmo quando não houver proteção de branch.
6. **Eu rodo lint e build, cada um separado, no `headRefOid`** (decisão do dono, 2026-12-03). O relato do worker não basta. Ver seção 5.1. Falhou → não faça merge; mande ao worker (`orca orchestration send --to dispatch:<id>`) a saída do comando que falhou, ou, sem worker, item em Needs you.

### 5.1 Verificação local (lint e build)
A cada gate, uma worktree destacada e descartável **fora da home do bot** (regra do Orca: nada de checkout, `git worktree` ou instalação de dependências dentro da home). Crie em `T=$(mktemp -d)`, verifique ali e remova ao fim, inclusive quando falhar. Serialize a verificação por repo quando eventos se sobrepuserem. Confira o SHA após lint e build antes de registrar o resultado. Nunca edite nada nela.
```
REPO=<caminho local do projeto>; T=$(mktemp -d); V="$T/wt"
git -C "$REPO" fetch origin "refs/heads/<base>:refs/remotes/origin/<base>" "pull/<n>/head"
git -C "$REPO" worktree add --detach "$V" <headRefOid>
cd "$V" && test "$(git rev-parse HEAD)" = "<headRefOid>"
<install>   # salvae/juvis/Fiscou: pnpm install --frozen-lockfile · GDP: npm ci; confirme lockfile, scripts e versão fixados no ref
NX_DAEMON=false npx nx affected -t lint  --base=origin/<base> --head=HEAD --parallel=3 --skip-nx-cache
NX_DAEMON=false npx nx affected -t build --base=origin/<base> --head=HEAD --parallel=3 --skip-nx-cache
test "$(git rev-parse HEAD)" = "<headRefOid>"
cd / && git -C "$REPO" worktree remove --force "$V"; rm -rf "$T"; git -C "$REPO" worktree prune
```
- **Nunca rode `nx reset`** no diretório de verificação (lição de 2026-12-05). O Nx compartilha `.nx/cache` e `workspace-data` com o checkout principal e com as worktrees dos workers, e o reset apaga esses dados para todos. O resultado é ENOENT nos hooks dos workers. Se o grafo do daemon ficar inconsistente ("Could not find project"), rode o comando de novo com `NX_DAEMON=false`.
- Rode lint e build como **comandos separados** e registre o resultado de cada um (exit code e projetos afetados) num comentário do item, com o sha. Build demora: use `run_in_background` ou timeout de 600000 ms.
- `<base>` é a base da PR: `develop` no merge de feature, a branch de produção na release (seção 8).
- **App mobile Expo (gdp, juvis):** o `mobile:build` é EAS (build na nuvem) e não roda local. Rode o export no lugar: o export passando vale como build do app (decisão do dono, 2026-12-03). gdp: `npx nx run mobile:export`. juvis (quando a revisão não tiver target de export local): em `apps/mobile`, `pnpm exec expo export --platform android` e depois `--platform ios`, cada um com `--output-dir` no scratchpad (`--platform all` falha porque o app não declara web). Os outros projetos afetados continuam com `-t build`, com `--exclude=mobile`.
- Erro de ambiente (dependência, disco, Node) não é falha do código: diga isso no item e tente de novo uma vez; persistindo, Needs you. Nunca faça merge sem os dois passando.
- Não há verificação a fazer se o diff só toca `.md`/`.agent/**`: registre "só docs, lint/build não se aplicam" e siga.

Passou → releia o estado e o SHA antes de escrever; `gh pr merge <n> -R <repo> --match-head-commit <headRefOid> --squash --delete-branch`; **exceção: PR de backmerge (merge de master/main em develop, título ou branch com "backmerge") usa `--merge`**, porque squash descarta o segundo pai e o conflito da release volta. Depois do merge, comente o resultado no item e feche-o quando seu Done means for atendido. Se for integração, processe a release aplicável pela seção 8 e rode a fila para preencher a vaga. Se for produção, o evento `pr_merged` assume a tag da seção 9.
Juvis: siga os gates e a janela indicados nas seções 1 e 8. Fiscou: gate da seção 1, sem seção 8 nem 9. Para qualquer outro repo sem a base prevista, leve o caso ao dono.


## 8. Release develop → produção

**Antes de abrir a release:** confira `git log origin/<prod>..origin/develop`. Se houver commits fora do fluxo (que não vieram de PR `[auto]` minha) ou se o histórico mostrar releases feitas de feature → produção (como no gdp-monorepo), não abra: item em Needs you. A release só leva o que o fluxo produziu.

Branch de produção por repo: salvae → `main`; gdp-monorepo → `master`; juvis → `main`; Fiscou não tem (confira com `gh repo view <repo> --json defaultBranchRef`).

1. Uma PR de release por repo. Se já existe aberta (`gh pr list -R <repo> --base <prod> --head develop`), ela já recebeu o merge novo; senão crie: `gh pr create -R <repo> --base <prod> --head develop --title "release: <resumo das issues>" --body-file <arquivo>` listando as PRs incluídas e **se há migration nova** (`git diff --name-only origin/<prod>...origin/develop | grep -i migration`).
2. Gate da release: aplique a rodada de ressalvas (§6.1) e exija veredito do "Pull request review" sem `BLOQUEADO` (APROVADO ou APROVADO COM RESSALVAS) posterior ao último push, sem conflito, status `pr-review/verdict` success no head e lint e build rodados por mim no head (seção 5.1, base = branch de produção). Sem veredito ainda → espera da seção 6 (para a PR de release).
3. **Janela de produção (decisão do dono, 2026-12-03): merge na branch de produção só entre 00:00 e 06:00 (America/Sao_Paulo).** Fora da janela, com o gate passando, não faça o merge: deixe o item em Waiting com a nota "gate ok no head <sha>; merge na janela noturna". Quem faz é a automação "Release noturna (00:15)", que reconfere gate, rodada de ressalvas e estado no head atual (sha mudou → lint/build de novo) e faz o merge. Vale também para o merge de feature do juvis na `main`. Exceção: correção crítica (produção quebrada, segurança crítica explorável) → item em Needs you perguntando se faz agora.
   Dentro da janela, a release de `develop` para produção usa `gh pr merge <n> -R <repo> --match-head-commit <headRefOid> --merge` e mantém `develop`. No juvis, a PR de feature para `main` usa squash conforme a seção 1. Respeite as exceções da execução noturna que reservam merges ao dono.
4. Migrations:
   - **salvae:** o merge em `main` dispara o Deploy watch. O bot confere o SHA do deploy e aplica apenas a migration elegível autorizada, seguindo `deploy-monitoring` e as SOPs `.agent/SOPs/enterprise_operations.md` e `schema_sync_policy.md` do salvae. O Tasker registra a presença de migrations, sem operar produção. Na PR de release, avise no corpo que há migration.
   - **Trava (salvae):** leia o `up()` de cada migration nova. `DROP TABLE`, `DROP COLUMN`, backfill, `UPDATE`, `DELETE`, seed com `ON DUPLICATE KEY UPDATE`, baseline e qualquer pré-check das SOPs impedem o merge automático. Item em Needs you com o link, as migrations e o motivo.
   - **gdp-monorepo e juvis:** não há procedimento documentado para os bots. Se a release tiver migration, **não faça o merge**: item em Needs you com o link e a lista de migrations.
5. Bloqueado na release → não faça merge; o worker não é dono dela: item em Needs you com os achados.

## 9. Tag beta do app (decisão do dono, 2026-12-02)

Sempre que uma release para produção levar mudança no app mobile, crie a tag `beta-X.Y.Z` no merge commit da release. Considera-se mudança no app quando `git diff --name-only <merge>^1 <merge>` (primeiro pai = produção antes da release) toca `apps/mobile/**` ou `libs/mobile/**`. O Mobile release gera os builds. O dono testa e autoriza a promoção antes da tag fixa. **Nunca crie a tag fixa nem apague a beta.**

1. **Versão X.Y.Z:** compare a versão do app no merge com a versão da última tag fixa acrescida de um patch e use a maior. No GDP e no Juvis, leia `expo.version` de `apps/mobile/app.json`. No Salvae, leia `version` de `apps/mobile/package.json`. Use `git show "${M}:<arquivo>"` com chaves para evitar o modificador do zsh. Considere tags fixas `mobile-vX.Y.Z` no GDP e `X.Y.Z` no Salvae e no Juvis. Se ainda não houver tag fixa do app, use a versão do app no merge.
2. **Antes de mover a tag, leia o ref** (`gh api repos/<repo>/git/refs/tags/beta-X.Y.Z` e, depois, o commit do tag object). Se ele já aponta para o merge da release, outra execução fez o trabalho: não mova de novo, só siga para o aviso. Lição de 2026-12-03, quando a execução `pr_merged` e um handoff sobre o mesmo merge moveram a tag em paralelo. A execução `pr_merged` da Fila automática é a dona da tag. Outros caminhos só conferem e deixam o evento de merge aplicar esta seção e avisar o Mobile release.
   **Já existe `beta-X.Y.Z`** porque o dono ainda não promoveu a anterior: mova a tag para o merge novo (`git tag -fa` + `git push -f origin beta-X.Y.Z`) e acumule na mensagem o que já estava nela. Nunca crie uma segunda beta.
3. **A tag é anotada.** A mensagem leva a lista de PRs e issues incluídas e, para cada uma, "como testar" no app: os passos tirados da PR ou da issue.
4. **Ordem:** release mergeada → Deploy watch (backend) → tag beta. Registre no item e avise no relatório: "beta-X.Y.Z pronta para teste".
5. **Depois da tag:** se o bot "Mobile release" existir (`orca bot list`), mande `orca orchestration send --to "bot:Mobile release" --type handoff --subject "Beta <repo> beta-X.Y.Z"` com o repo, a tag, o sha e a lista do que testar. Ele faz o bump, gera os builds e envia para os testers.


## PRs de segurança (bot de segurança, 2026-12-03)
Handoff "PR de segurança <repo>#<n> pronta" → aplique o gate da seção 5 inteiro (worker terminado é o do bot de segurança: confira com `orca bot work list --bot <nome>`), merge pela base e pelo gate do repositório, entram na próxima release quando aplicável como trabalho do fluxo. Não ocupam as 2 vagas nem o limite diário. Crítico/Alto: priorize a release, com janela, pré-check e autorização aplicáveis.

## Avisos depois da release (2026-12-05)

- Corpo da PR de release: PRs e issues incluídas (changelog) e se há migration nova.
- Release com mudança de produto mergeada em produção: se `orca bot list` mostrar "Data Analytics", mande `orca orchestration send --to "bot:Data Analytics" --type handoff --subject "Release <repo> publicada"` com as PRs, o SHA e o horário do merge.
- Gate reprovado com worker vivo: mande ao worker a saída do comando que falhou. Se quem aplica for o Release manager, mande `Corrigir <repo>#<n>` ao Tasker com a mesma saída.
