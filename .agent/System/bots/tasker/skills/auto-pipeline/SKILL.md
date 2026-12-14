---
name: auto-pipeline
description: Conduza a fila automática do Tasker da issue ao merge e à release. Use para eventos de issue,
  veredito de PR, backmerge e tag beta.
---

# Fluxo automático issue → PR → review → merge

Decisões do dono (2026-12-02): entram as issues **só de salvae-org/salvae, guiadepostos/gdp-monorepo, juvis-org/juvis e hbrancalhao/contabil** (decisão revista no mesmo dia; o Fiscou entrou em 2026-12-06; nenhum outro repo); CI do GitHub **não é gate** (limites de uso travam o CI), validação local basta; no máximo **2 PRs automáticas em andamento** ao mesmo tempo; merge em `develop` automático; release `develop` → branch de produção **automática** quando a review não tiver achado bloqueante, com migrations executadas e acompanhadas (seção 8); log pós-deploy só no salvae (Deploy watch), por decisão do dono.

Use ao acordar por evento, rodada diária, veredito ou janela noturna. A seleção e reconciliação da fila são etapas de leitura. Para implementação, leia [dev-workflow](../dev-workflow/SKILL.md), [agent-roster](../agent-roster/SKILL.md) e [model-hierarchy](../model-hierarchy/SKILL.md). Os procedimentos do repo e as decisões abaixo definem os gates. Gate de merge, release, travas de migration, tag beta e PRs de segurança estão na skill [release-gate](../release-gate/SKILL.md), que eu aplico enquanto não existir o bot "Release manager" (`orca bot list`). Cada mudança de etapa vai ao registro conforme [stage-registry](../stage-registry/SKILL.md).

## 1. Repos trabalháveis

Para iniciar trabalho de código, confirme o projeto no Orca (`orca repo list`). A leitura da fila e os handoffs podem ocorrer na sessão atual.

| Repo GitHub | Projeto Orca | Base da PR | Merge automático? |
|---|---|---|---|
| salvae-org/salvae | salvae | develop | sim |
| guiadepostos/gdp-monorepo | gdp-monorepo | develop | sim |
| juvis-org/juvis | juvis-monorepo | main | sim (o merge já é a release) |
| hbrancalhao/contabil | Fiscou | master | sim, depois do gate (master vai só para staging) |

**juvis sem develop (decisão do dono, 2026-12-03):** o juvis trabalha direto na `main`. A PR de feature vai contra `main`, e o merge (squash) passa pelo gate da seção 5 com `<base>` = `main` e respeita a janela de produção (seção 8, passo 3) e também pelo da seção 8 (trava de migration). Esse merge já é a release, então não há PR develop → main. Se o merge tocar `apps/mobile/**` ou `libs/mobile/**`, a tag beta vem em seguida (seção 9). Não peça backmerge do juvis.

**Fiscou (incluído pelo dono em 2026-12-06):** trunk em `master`, sem `develop`, tags nem app mobile; cada merge em `master` vai só para o Railway `fiscou`/`staging`. Não há janela de produção, release noturna nem tag beta. **Fiscou: agentes commitam (regra do repo desde a contabil#246, 2026-12-06; fonte: `.agent/Prompts/_context/critical_rules.md`, `.agent/SOPs/git_commit_instructions.md` e `.agent/SOPs/git_hooks_worktrees.md`):** agentes, bots e subagentes fazem stage, commit convencional (commitlint), push e PR em branch própria; nunca `--no-verify`. O hook do Fiscou não roda teste, então a validação do afetado vem **antes** do commit, em background: `pnpm nx affected -t lint test build --base=<base da SPEC ou origin/master> --parallel=2` (ou `-p <projetos tocados>`), nunca do workspace inteiro. `code-reviewer` estático antes do commit final. O merge em `master` é do Tasker depois do gate. Com a PR aberta, review e gate seguem o `release-gate`.

Somente estes 4 repos. Issue de qualquer outro repo é ignorada (não entra nem no relatório).

## 2. Vagas

- Vagas ocupadas = itens abertos meus com título começando por `[auto]` (`orca bot item list`). Máximo 2.
- Sem vaga: não inicia nada; a issue fica para a próxima execução (a rodada diária e cada merge reabrem a fila).
- **Limite diário por repo (decisão do dono, 2026-12-02): no máximo 1 issue iniciada por repositório por dia** (dia de America/Sao_Paulo). Antes de iniciar, conte os itens meus com título `[auto]` e `(<repo>#` criados hoje, em qualquer status, inclusive Done e cancelados: `orca bot item list --all --json` (campo `createdAt` em ms; pagine com `--cursor` até passar do início do dia). Se já houver 1, aquele repo está fechado até amanhã, e a fila tenta só os outros repos. Release, backmerge e correção pedida pela review da mesma PR não contam: eles continuam o trabalho já iniciado. As duas regras valem juntas: 2 vagas no total e 1 issue por repo por dia. No relatório, diga quais repos ficaram fechados pelo limite diário.

## 3. Escolher a issue

**Com a Triagem (confira com `orca bot list`):** só inicio issue com label `triage:pronta` ou com handoff `Pronta <repo>#<n>` da Triagem. Ordem: P0 > P1 > P2 > P3 (label `triage:P<n>` ou prioridade do handoff); no mesmo nível, a mais antiga. **P0 fura o limite diário por repo** (plano de reestruturação autorizado pelo dono em 2026-12-05), mas não as 2 vagas: sem vaga, P0 vai para Needs you perguntando se libera uma vaga. Issue sem `triage:pronta` não é minha: não descarte nem classifique; a Triagem faz isso. Os descartes do passo 2 continuam valendo.

**Sem a Triagem:** a regra abaixo.

1. Junte as issues abertas dos repos trabalháveis (`gh issue list -R <repo> --state open`).
2. Descarte: label `routine:skip`; já tem PR aberta (`gh pr list -R <repo> --search "<n>"`); já tem item `[auto]` meu ou workspace ativa (`orca worktree ps --since 7d`); é épico ou depende de decisão de produto sem resposta (diga qual decisão falta no relatório).
3. Prioridade: bug de produção (ex.: aberta pelo Deploy watch) > bug > melhoria > feature; depois a de escopo mais fechado; depois a mais antiga.

## 4. Iniciar implementação

- Procure um worker vivo e uma worktree para a mesma issue/PR. Encaminhe ao worker atual quando existir. Retome uma branch de PR sem worker na workspace existente. Para código novo, resolva o pai Orca da tarefa/bot com `worktree current` ou `worktree show`. Use o pai confirmado ou passe seu seletor em `--parent-worktree`. Confira a linhagem, base, caminho e branch no recibo. Se o runtime não expuser um pai adequado, registre a limitação antes do dispatch.
- Item: `orca bot item add --title "[auto] <resumo> (<repo>#<n>)" --done-means "PR mergeada (ou entregue ao dono, em repo sem develop) resolvendo <repo>#<n>"`.
- Branch (decisão do dono, 2026-12-04): nunca use `--worktree new-child` no worker-start, porque ele cria a branch com o prefixo do Orca (`hbrancalhao/<slug>`) e foge do padrão do repo. Crie a workspace antes com o nome semântico: `orca worktree create --name <tipo>-<n>-<slug> --repo name:<projeto> --base-branch <base> --branch <tipo>/<n>-<slug> --setup run --json`, onde `<tipo>` é o do Conventional Commits (`fix` para bug, `feat` para feature, `chore`, `docs`, `refactor`, `perf`, `hotfix` para incidente), `<n>` é o número da issue e `<slug>` é kebab-case curto em inglês. Exemplo: `fix/449-price-buttons-staff`. Confira na saída se a branch saiu exatamente assim: um nome já usado ganha sufixo numérico, e aí troque o slug.
- Worker: `orca orchestration worker-start --item <item> --worktree <seletor-confirmado> --agent <runtime> --model <modelo> --effort <effort> --spec-file <arquivo>`. Use as opções suportadas do runtime e a hierarquia do repo para a etapa. Claude é o runtime das automações atuais; preserve escolha explícita do dono. A sessão filha começa na worktree confirmada. Não passe flags de criação nem renomeie a branch. Confirme o recibo e vincule o dispatch e a PR ao item.
- A spec manda: ler a issue com gh; ler os `AGENTS.md` aplicáveis, `CLAUDE.md` quando aplicável, `.agent`, e a hierarquia e SOPs na worktree. Use o procedimento `debugger` → `spec` → `task` para bug e `plan` → `spec` → `task` para melhoria/feature. Exclua `/debug`. Quando o comando não for exposto no runtime, leia o arquivo homônimo da revisão, conforme `dev-workflow`; rodar lint, test e build do que mudou **localmente** e colar o resultado no corpo da PR (no Fiscou, antes do commit e só do afetado, veja a seção 1); abrir PR contra `<base>` com `Closes #<n>`; ser dono da PR: ler a review do bot "Pull request review" (comentário com `Veredito:` e `Commit revisado:`), corrigir todo achado `[BLOQUEANTE]`, após cada push de correção (a abertura já dispara a review sozinha) me mandar uma question com link e sha (worker não pode fazer handoff a outro bot: o Orca recusa; eu peço a review ao "Pull request review"), responder os threads, revalidar localmente, e só então reportar com o link. Se a issue tiver decisão em aberto, a spec diz qual abordagem seguir e por quê.
- Hooks (decisão do dono, 2026-12-04): a spec diz que é proibido usar `--no-verify` em commit ou push, em qualquer situação. Se o hook travar ou falhar, o worker corrige o que ele acusa ou para e reporta o erro exato, sem contornar.
- Migrations (decisão do dono, 2026-12-04): a spec diz que toda migration é gerada pelo script do TypeORM (`migration:generate`), nunca escrita à mão, e testada em up e down (ciclo run, revert, run) antes do commit. Exceções do dono: `migration:create` só para trigger e DML, e podar o ruído do generate, deixando só o diff da entidade.
- Critério de aceite: quando a Triagem tiver escrito o critério (handoff `Pronta` ou comentário dela na issue), a spec o copia literalmente e manda o worker provar cada item no corpo da PR.
- Tier do Assistant (2026-12-07): se o `Pronta` ou o comentário de critérios da Triagem na issue traz `Tier: <model> · <effort>`, use esse valor em `--model`/`--effort` do worker de implementação. Sem a linha, siga o padrão abaixo.
- Modelo e effort por papel (decisão do dono, 2026-12-05): leia o `MODELS.md` do repo; Fable só para planejar e sintetizar (`orchestrator`, `prd-writer`, advisor); implementação nunca em Fable; review em `opus` `xhigh` (decisão do dono, 2026-12-07). Passe `--model`/`--effort` do papel e confira o recibo.
- Issues ficam só leitura para mim: não comente nem rotule (labels `triage:*` e o comentário de critérios são da Triagem).

## 5. Gate de merge (CI do GitHub não conta)

O texto integral está em [release-gate](../release-gate/SKILL.md), seções de gate e verificação local. Resumo das regras que nunca mudam:
- Gate no `headRefOid` atual: worker terminou; review mais recente sem `BLOQUEADO` com `Commit revisado` = head; mergeable sem threads abertas; base certa (develop no salvae/gdp, main no juvis, master no Fiscou).
- Status `pr-review/verdict` = success no head; sem ele, peça "Revisar de novo <repo>#<n>".
- Eu rodo lint e build, separados, no head, numa worktree destacada e descartável fora da home do bot (`T=$(mktemp -d)`, removida ao fim; ver release-gate §5.1); nunca `nx reset` ali.
- Merge `--squash --match-head-commit`; backmerge usa `--merge`.

Com o bot "Release manager" existindo, mande `Pronta para merge <repo>#<n>` a ele em vez de aplicar o gate.

## 6. Esperar a review

**Re-review não é automática para pushes feitos pela conta do dono** (workers e merges em `develop` usam essa conta, e o Orca não dispara `pr_pushed` para ela). Após cada push de correção, e após cada merge em `develop` que atualize uma PR de release aberta, peça: `orca orchestration send --to "bot:Pull request review" --type handoff --subject "Revisar de novo <repo>#<n>" --body "<link da PR>; novo head <sha>"`. O worker me avisa após cada push de correção (question com link e SHA). A abertura já acorda a revisão; se faltar revisão no head, o Tasker pede por handoff. Confira o SHA antes de aplicar o gate.

**Como acordar para o gate:** a review é publicada pela conta do dono e não gera evento; o "Pull request review" me manda mail `Veredito <repo>#<n>` após cada publicação, e é esse mail que dispara o gate. Não use `watch-pr` só para esperar review: o evento de CI do commit atual dispara na hora e vira loop. Use `watch-pr` apenas como rede de segurança quando houver push novo pendente de CI, ou um `--once --by` de 2h. Após 2 tentativas de correção sem passar: item em Needs you, sem nova espera.

### 6.1 Uma rodada de correção por veredito (decisão do dono, 2026-12-04)

A cada mail `Veredito <repo>#<n>`, em qualquer chat:
1. Leia a review publicada pelo revisor autorizado no GitHub, paginando se necessário. Confira `Commit revisado`, `commit_id` da review e o `headRefOid` atual. A rodada e o link da review ficam no item da PR, associados ao SHA, para não repetir passos quando outro evento acordar o fluxo. Veredito de commit antigo ou de PR já mergeada → responda que não muda nada e pare.
2. **APROVADO** → gate da seção 5 e merge (develop na hora; produção na janela da seção 8).
3. **APROVADO COM RESSALVAS, 1ª rodada** → mande ao worker dono da PR (`orca orchestration send --to dispatch:<id>`) as ressalvas e os testes faltando, para corrigir e empurrar; sem worker vivo, use a worktree existente dessa PR. Em release ou backmerge sem worker dono, encaminhe a correção ao worker da mudança de origem quando for possível. Caso contrário, leve a decisão ao dono. Preserve o papel da branch de release. Pressuposto de produção que nenhum código resolve vai ao item, com autoridade do dono e mantendo os gates de produção. Se houver correção ou teste acionável, aguarde o push do worker e peça "Revisar de novo" (seção 6). Quando só houver observação operacional sem condição de bloqueio, registre-a e prossiga pelos demais gates.
4. **2º veredito** (depois da rodada): sem `BLOQUEADO` → gate e merge, mesmo com ressalvas novas; elas viram nota no item ou entram na próxima spec. Não há 2ª rodada de correção.
5. **BLOQUEADO** → volta para o worker com os achados `[BLOQUEANTE]` (até 2 tentativas, regra acima).

## 8. Release develop → produção

Texto integral em [release-gate](../release-gate/SKILL.md). Resumo:
- Uma PR de release por repo, só com commits do fluxo; gate igual ao da seção 5 no head da release.
- **Janela 00:00–06:00 America/Sao_Paulo** para merge na branch de produção (salvae `main`, gdp `master`, juvis `main`; o Fiscou não tem produção nem janela); fora dela, Waiting até a automação "Release noturna (00:15)".
- **Trava de migration:** leio o `up()` de cada migration nova; DROP, backfill, UPDATE/DELETE, seed com ON DUPLICATE KEY UPDATE, baseline ou pré-check de SOP → sem merge, Needs you. gdp e juvis com migration → sem merge, Needs you. Fiscou sem migrations (synchronize): PR que remove ou renomeia coluna ou entity, ou muda tipo → sem merge, Needs you.
- Com o bot "QA" existindo, a release do salvae só sai com `QA ok <repo> <sha>` no head de `develop`, depois das 5 primeiras releases em modo aviso (veja release-gate).

## 9. Tag beta do app (decisão do dono, 2026-12-02)

Texto integral em [release-gate](../release-gate/SKILL.md). Resumo: release que toca `apps/mobile/**` ou `libs/mobile/**` ganha a tag anotada `beta-X.Y.Z` no merge commit; leio o ref antes de mover; nunca crio tag fixa nem apago a beta; depois aviso o "Mobile release" com `Beta <repo> beta-X.Y.Z`.

## 7. Relatório

Uma linha por execução: o que iniciou, o que mergeou, o que ficou sem vaga ou sem projeto local.

**Registro e painel:** toda execução que iniciou, mergeou, fez release, criou ou moveu tag beta, ou mudou o status de um item grava a etapa no registro (skill `stage-registry`). Sem registro disponível, atualize o "Painel de status" como antes (skill `status-board`).

## Issue descartada por decisão pendente (2026-12-03)
Com a Triagem existindo, a decisão pendente é dela (label `triage:decisao` e item próprio); não abro item paralelo. Sem a Triagem:
Issue que não entra porque depende de decisão de produto do dono não fica só no relatório: abra (ou reuse) um item `Decisão pendente: <resumo> (<repo>#<n>)` em Needs you, com a pergunta em uma linha e as opções que a issue sugere. Um item por issue; antes de criar, procure em `orca bot item list` para não duplicar. A resposta do dono libera a issue para a próxima rodada.

## Antes de iniciar worker ou fazer merge
Aplique a skill `pipeline-idempotency` (dono único, ler antes de escrever, checar trabalho de outros bots no mesmo assunto).

## PRs de segurança (bot de segurança, 2026-12-03)
Handoff "PR de segurança <repo>#<n> pronta" (ou `Pronta para merge <repo>#<n>` do Security) → gate integral de [release-gate](../release-gate/SKILL.md). Não ocupam as 2 vagas nem o limite diário. Crítico/Alto: priorize a release, com janela, pré-check e autorização aplicáveis.
