---
name: release-gate
description: Aplique o gate de merge no SHA atual, integre na base do repositório, faça a release na janela com as travas
  de migration e crie a tag beta. Use em veredito, pedido de merge, PR de segurança pronta e janela de produção.
---

# Gate de merge, release e tag beta

**Quem aplica:** o Tasker. Se `orca bot list` mostrar o bot "Release manager", ele assume esta skill inteira e o Tasker para de fazer merge, release e tag.

"Perfil §N" é a seção N do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido); "seção N" é desta skill. A seção 6 (esperar review) e a §6.1 (uma rodada de correção por veredito) ficam no [auto-pipeline](../auto-pipeline/SKILL.md). Antes de qualquer merge ou tag, aplique [pipeline-idempotency](../pipeline-idempotency/SKILL.md); regras do repositório em [repo-guardrails](../repo-guardrails/SKILL.md). A cada mudança de etapa (`pronta-merge`, `integrada`, `aguarda-janela`, `em-producao`, `beta`), grave no registro ([stage-registry](../stage-registry/SKILL.md)).

## Base e produção: leia o perfil

Leia o perfil §3 (fluxo Git), §4 (ambientes e janela) e §5 (schema) na base da PR, nunca no head dela: `git show origin/<base>:.agent/System/project_profile.md`. Uma PR que altera o próprio perfil altera as travas: Needs you.

**Campo vazio ou perfil ausente = não faça merge, release nem tag.** Abra item em Needs you dizendo qual campo falta. `não se aplica` e `sem restrição` são respostas; vazio não é. Só siga se o perfil §3 disser que o fluxo automático atende o repositório e que o seu papel pode mergear.

| Caso (perfil §3 e §4) | Merge da PR de feature | Depois |
|---|---|---|
| **A.** A base não publica em produção e existe branch de produção | Gate da seção 5, a qualquer hora | PR de release base → produção (seção 8), tag beta (seção 9) |
| **B.** O merge na base já publica em produção | Gate da seção 5 **mais** a janela (seção 8, passo 3) e a trava de migration (seção 8, passo 4) | Esse merge é a release: sem PR de release e sem backmerge. Tag beta pela seção 9 |
| **C.** A base só publica em pré-produção e a produção está como `não se aplica` | Gate da seção 5 **mais** a trava de migration (seção 8, passo 4), a qualquer hora | Sem release, janela, tag beta nem backmerge |

Situação que não cabe em nenhum dos três → leve ao dono.

**Schema por synchronize (perfil §5):** se o ambiente publicado pelo merge roda com synchronize ativo, o deploy aplica a entity e pode apagar dado. PR que remove ou renomeia coluna ou entity, ou muda tipo de coluna, não recebe merge automático em nenhum dos casos: Needs you. O mesmo vale para PR que acrescenta SQL de aplicação manual.

## Gate do QA

Vale conforme o perfil §7, "O resultado do QA bloqueia a release?":

- **sim:** só publique com mail `QA ok <repo> <sha>` cujo SHA é o que vai ser publicado: o head da base incluído na release (caso A) ou o `headRefOid` da PR (caso B). `QA falhou` → não faça merge; item em Waiting até nova rodada do QA ou decisão do dono. `QA não executado` → não faça merge; item em Needs you com o que falta, sem esperar um `QA ok` que não virá. Sem bot QA (`orca bot list`) para cumprir a exigência → Needs you.
- **só avisa:** o resultado vai ao item e não segura a release.
- **vazio:** trate como `sim` e reporte o campo faltante.

Com o bot QA ativo, peça o teste ao abrir a PR de release e a cada merge novo nela: `orca orchestration send --to bot:QA --type question --subject "Testar <repo> <sha>" --body "<sha a publicar>; PRs incluídas"`.

## 5. Gate de merge

Check verde no GitHub não substitui este gate. Antes de validar, confirme PR aberta e pronta, base esperada e rodada de ressalvas (§6.1 do auto-pipeline). Todas as condições abaixo são exigidas:

1. O worker **terminou** (`worker_done`, ou status `idle` com nota final em `orca bot work list`) e reportou lint, test e build locais passando no último commit. Worker ainda `working` → não faça merge: ele pode estar subindo uma correção, e o merge levaria o SHA antigo.
2. A publicação de review do "Pull request review" mais recente para a PR, identificada pela autoria autorizada, tem `Veredito: APROVADO` (ou `APROVADO COM RESSALVAS`) e a linha `Commit revisado: <sha>` igual ao `headRefOid` atual (`gh pr view <n> -R <repo> --json headRefOid`). `Veredito: BLOQUEADO` → volta para o worker (achados marcados `[BLOQUEANTE]`).
3. `gh pr view <n> -R <repo> --json mergeable,reviewDecision` com estado mergeable confirmado e sem changes requested; nenhum thread de review sem resposta. Resultado desconhecido pede releitura.
4. A base da PR é a do perfil §3 (ou a branch de produção, na PR de release). Nos casos B e C, aplique também as condições extras da tabela acima.
5. **Status `pr-review/verdict` = success no `headRefOid`** (contrato com o Pull request review): `gh api repos/<repo>/commits/<headRefOid>/status --jq '.statuses[]|select(.context=="pr-review/verdict")'`. Sem status, `pending` ou `failure` → não faça merge; peça "Revisar de novo <repo>#<n>". Use o status mais recente desse contexto, com descrição/veredito e link coerentes com a review. O contrato do bot é obrigatório mesmo quando não houver proteção de branch.
6. **Checks obrigatórios do perfil §3** passando no `headRefOid`. Check fora dessa lista não é gate. Check obrigatório vermelho não passa por já estar vermelho na base: leve ao dono.
7. **Eu rodo lint e build, cada um separado, no `headRefOid`.** O relato do worker não basta. Ver seção 5.1. Falhou → não faça merge; mande ao worker (`orca orchestration send --to dispatch:<id>`) a saída do comando que falhou, ou, sem worker, item em Needs you.

### 5.1 Verificação local (lint e build)

A cada gate, uma worktree destacada e descartável **fora da home do bot** (regra do Orca: nada de checkout, `git worktree` ou instalação de dependências dentro da home). Crie em `T=$(mktemp -d)`, verifique ali e remova ao fim, inclusive quando falhar. Serialize a verificação por repositório quando eventos se sobrepuserem. Confira o SHA após lint e build antes de registrar o resultado. Nunca edite nada nela.

```
REPO=<caminho local do projeto>; T=$(mktemp -d); V="$T/wt"
git -C "$REPO" fetch origin "refs/heads/<base>:refs/remotes/origin/<base>" "pull/<n>/head"
git -C "$REPO" worktree add --detach "$V" <headRefOid>
cd "$V" && test "$(git rev-parse HEAD)" = "<headRefOid>"
<install>   # instalação congelada do perfil §2; confirme lockfile, scripts e versão fixados no ref
NX_DAEMON=false npx nx affected -t lint  --base=origin/<base> --head=HEAD --parallel=<paralelismo> --skip-nx-cache
NX_DAEMON=false npx nx affected -t build --base=origin/<base> --head=HEAD --parallel=<paralelismo> --skip-nx-cache
test "$(git rev-parse HEAD)" = "<headRefOid>"
cd / && git -C "$REPO" worktree remove --force "$V"; rm -rf "$T"; git -C "$REPO" worktree prune
```

- O exemplo é de um workspace Nx. Comandos e paralelismo vêm do perfil §2 (comandos e limites de máquina). Perfil sem instalação, lint ou build → Needs you: no gate, não infira comando. Sem limite de paralelismo definido, omita a flag.
- **Nunca rode `nx reset`** no diretório de verificação. O Nx compartilha `.nx/cache` e `workspace-data` com o checkout principal e com as worktrees dos workers, e o reset apaga esses dados para todos. O resultado é ENOENT nos hooks dos workers. Se o grafo do daemon ficar inconsistente ("Could not find project"), rode o comando de novo com `NX_DAEMON=false`.
- Rode lint e build como **comandos separados** e registre o resultado de cada um (exit code e projetos afetados) num comentário do item, com o sha. Build demora: use `run_in_background` ou timeout de 600000 ms.
- `<base>` é a base da PR: a base do fluxo no merge de feature, a branch de produção na release (seção 8).
- **App Expo com build só na nuvem:** o target de build do app não roda local. Se o perfil §6 definir um export local como validação, rode-o no lugar e conte o export passando como build do app; os outros projetos afetados continuam com o build normal, excluindo só o app. Quando o export for por plataforma, rode Android e iOS em comandos separados, com `--output-dir` dentro de `$T` (`--platform all` falha se o app não declarar web). Sem export definido no perfil → Needs you; não dispense o build.
- Erro de ambiente (dependência, disco, Node) não é falha do código: diga isso no item e tente de novo uma vez; persistindo, Needs you. Nunca faça merge sem os dois passando.
- Não há verificação a fazer se o diff só toca `.md`/`.agent/**`: registre "só docs, lint/build não se aplicam" e siga.

### Merge

Passou → releia o estado e o SHA antes de escrever e faça o merge com o método do perfil §3 para feature:

`gh pr merge <n> -R <repo> --match-head-commit <headRefOid> --<método> --delete-branch`

**PR de backmerge (branch de produção de volta para a base; título ou branch com "backmerge") usa sempre `--merge`, nunca squash**, porque o squash descarta o segundo pai e o conflito da release volta. Se o perfil disser outra coisa para backmerge, não faça o merge: leve a divergência ao dono.

Depois do merge, comente o resultado no item e feche-o quando seu Done means for atendido. Caso A: processe a release pela seção 8 e rode a fila para preencher a vaga. Se o merge foi em produção, o evento `pr_merged` assume a tag da seção 9.

## 8. Release base → produção

Os passos 1, 2 e 5 valem só para o caso A. O passo 3 vale para todo merge que publica em produção (A e B). O passo 4 vale na PR de release (A) e na PR de feature (B e C).

**Antes de abrir a release:** confira `git log origin/<prod>..origin/<base>`. Se houver commits fora do fluxo (que não vieram de PR `[auto]` minha nem de PR de segurança do fluxo) ou se o histórico mostrar releases feitas de feature → produção, não abra: item em Needs you. A release só leva o que o fluxo produziu.

`<prod>` é a branch de produção do perfil §3. Se ela divergir do que o repositório mostra, pare e reporte.

1. Uma PR de release por repositório. Se já existe aberta (`gh pr list -R <repo> --base <prod> --head <base>`), ela já recebeu o merge novo; senão crie: `gh pr create -R <repo> --base <prod> --head <base> --title "release: <resumo das issues>" --body-file <arquivo>` listando as PRs incluídas e **se há migration nova** (detecção no passo 4).
2. Gate da release: aplique a rodada de ressalvas (§6.1) e exija veredito do "Pull request review" sem `BLOQUEADO` (APROVADO ou APROVADO COM RESSALVAS) posterior ao último push, sem conflito, status `pr-review/verdict` success no head, checks obrigatórios do perfil §3, gate do QA e lint e build rodados por mim no head (seção 5.1, base = branch de produção). Sem veredito ainda → espera da seção 6 do auto-pipeline (para a PR de release).
3. **Janela de produção: merge que publica em produção só dentro da janela do perfil §4, no fuso indicado lá.** Campo vazio → Needs you; só `sem restrição` escrito libera qualquer hora. Fora da janela, com o gate passando, não faça o merge: deixe o item em Waiting com a nota "gate ok no head <sha>; merge na janela". Quem faz é a automação de release da janela, que reconfere gate, rodada de ressalvas e estado no head atual (sha mudou → lint/build de novo) e faz o merge. Exceção: correção crítica (produção quebrada, segurança crítica explorável) → item em Needs you perguntando se faz agora.
   Dentro da janela, a PR de release usa `gh pr merge <n> -R <repo> --match-head-commit <headRefOid> --<método de release do perfil §3>`, sem `--delete-branch`: a base continua existindo. Respeite as travas do perfil §9 que reservam merges ao dono.
4. **Trava de migration.** Detecte antes de decidir: `git diff --name-only <destino>...<head> | grep -iE 'migration|\.sql$'`, com `origin/<prod>...origin/<base>` na PR de release e `origin/<base>...<headRefOid>` na PR de feature dos casos B e C. Some os caminhos que o perfil §5 ou a SOP indicar; o grep é o piso. Leia o `up()` de cada migration nova e todo SQL que o merge publica.
   - `DROP TABLE`, `DROP COLUMN`, backfill, `UPDATE`, `DELETE`, seed com upsert (`ON DUPLICATE KEY UPDATE`, `ON CONFLICT DO UPDATE`), baseline e qualquer pré-check de SOP impedem o merge automático. Item em Needs you com o link, as migrations e o motivo. O perfil §5 pode acrescentar operações a essa lista, nunca retirar.
   - **Sem procedimento para bots:** se o perfil §5 não disser quem aplica no ambiente de destino e qual SOP seguir, ou reservar a aplicação ao dono, não faça o merge de nada que traga migration: Needs you com o link e a lista. Código publicado sem o schema dele quebra o serviço.
   - **Com procedimento para bots:** o merge dispara o bot que o perfil §5 indica (em geral o Deploy watch). Ele confere o SHA do deploy e aplica apenas a migration elegível e autorizada, seguindo a skill `deploy-monitoring` e a SOP do perfil. O Tasker registra a presença de migrations, sem operar produção. Avise no corpo da PR que há migration.
   - **Synchronize ativo:** vale a trava da seção "Base e produção".
5. Bloqueado na release → não faça merge; o worker não é dono dela: item em Needs you com os achados.

## 9. Tag beta do app

"Tag beta" é a tag de teste do perfil §6; `<tag-beta>` segue o formato definido lá. Sem app (`não se aplica`), pule esta seção. Se faltar no perfil §6 o formato da tag de teste, o da tag final, o arquivo da versão ou os caminhos que exigem build, não crie tag: Needs you.

Sempre que um merge em produção levar mudança no app, crie a tag `<tag-beta>` no merge commit. Considera-se mudança no app quando `git diff --name-only <merge>^1 <merge>` (primeiro pai = produção antes da release) toca os caminhos que exigem build novo no perfil §6. O Mobile release gera os builds. O dono testa e autoriza a promoção antes da tag final. **Nunca crie a tag final nem apague a beta.**

1. **Versão X.Y.Z:** compare a versão do app no merge com a versão da última tag final acrescida de um patch e use a maior. Leia a versão no arquivo e campo do perfil §6 com `git show "${M}:<arquivo>"`, com chaves para evitar o modificador do zsh. Para achar a última tag final, use o formato de tag final do perfil. Se ainda não houver tag final do app, use a versão do app no merge.
2. **Antes de mover a tag, leia o ref** (`gh api repos/<repo>/git/refs/tags/<tag-beta>` e, depois, o commit do tag object). Se ele já aponta para o merge da release, outra execução fez o trabalho: não mova de novo, só siga para o aviso. Sem essa leitura, a execução `pr_merged` e um handoff sobre o mesmo merge movem a tag em paralelo. A execução `pr_merged` da Fila automática é a dona da tag. Outros caminhos só conferem e deixam o evento de merge aplicar esta seção e avisar o Mobile release.
   **Já existe `<tag-beta>`** porque o dono ainda não promoveu a anterior: mova a tag para o merge novo (`git tag -fa` + `git push -f origin <tag-beta>`) e acumule na mensagem o que já estava nela. Nunca crie uma segunda beta.
3. **A tag é anotada.** A mensagem leva a lista de PRs e issues incluídas e, para cada uma, "como testar" no app: os passos tirados da PR ou da issue.
4. **Ordem:** release mergeada → Deploy watch (backend) → tag beta. Registre no item e avise no relatório: "`<tag-beta>` pronta para teste".
5. **Depois da tag:** se o bot "Mobile release" existir (`orca bot list`), mande `orca orchestration send --to "bot:Mobile release" --type handoff --subject "Beta <repo> <tag-beta>"` com o repo, a tag, o sha e a lista do que testar. Ele faz o bump, gera os builds e envia para os testers.

## PRs de segurança

Handoff "PR de segurança <repo>#<n> pronta" → aplique o gate da seção 5 inteiro (worker terminado é o do bot de segurança: confira com `orca bot work list --bot <nome>`) e o caso do repositório na tabela de base e produção. Entram na próxima release, quando aplicável, como trabalho do fluxo. Não ocupam as vagas nem o limite diário. Crítico/Alto: priorize a release, com janela, pré-check e autorização aplicáveis.

## Avisos depois da release

- Corpo da PR de release: PRs e issues incluídas (changelog) e se há migration nova.
- Mudança de produto mergeada em produção: se `orca bot list` mostrar "Data Analytics", mande `orca orchestration send --to "bot:Data Analytics" --type handoff --subject "Release <repo> publicada"` com as PRs, o SHA e o horário do merge.
- Gate reprovado com worker vivo: mande ao worker a saída do comando que falhou. Se quem aplica for o Release manager, mande `Corrigir <repo>#<n>` ao Tasker com a mesma saída.
