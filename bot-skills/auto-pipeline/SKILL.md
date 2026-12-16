---
name: auto-pipeline
description: Conduza a fila automática do Tasker da issue ao merge e à release. Use para eventos de issue,
  veredito de PR, backmerge e tag beta.
---

# Fluxo automático issue → PR → review → merge

Use ao acordar por evento, rodada diária, veredito ou janela de produção. A seleção e reconciliação da fila são etapas de leitura. Para implementação, leia [dev-workflow](../dev-workflow/SKILL.md), [agent-roster](../agent-roster/SKILL.md) e [model-hierarchy](../model-hierarchy/SKILL.md). Gate de merge, release, travas de migration, tag beta e PRs de segurança estão na skill [release-gate](../release-gate/SKILL.md), que eu aplico enquanto não existir o bot "Release manager" (`orca bot list`). Cada mudança de etapa vai ao registro conforme [stage-registry](../stage-registry/SKILL.md).

O que muda de projeto para projeto vem do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido), citado aqui como "perfil §N". O que é da instalação (vagas no total, horário das rodadas, fuso, prioridade entre projetos) vem da SOUL do Tasker e das automações. Se os dois trouxerem limite, vale o menor.

## 1. Repositórios atendidos

Um repositório entra no fluxo quando está no Orca (`orca repo list`) **e** o perfil §3 responde `sim` em "O fluxo automático de bots atende este repositório?". A leitura da fila e os handoffs podem ocorrer na sessão atual.

- Resposta `não`, ou repositório fora do Orca: nenhuma automação. A issue é ignorada e não entra no relatório.
- Campo vazio ou perfil ausente: nenhuma automação. Abra (ou reuse) um único item em Needs you pedindo o preenchimento.
- Base das PRs, branch de produção, método de merge e papéis que podem commitar: perfil §3. O efeito do merge (a base já publica em produção, só em pré-produção, ou há release separada) define o caso A, B ou C do [release-gate](../release-gate/SKILL.md).
- Backmerge só existe quando base e produção são branches diferentes. Não peça backmerge nos casos B e C.

## 2. Vagas

- Vagas ocupadas = itens abertos meus com título começando por `[auto]` (`orca bot item list`). O máximo de PRs simultâneas vem da SOUL e do perfil §3. Sem limite definido em nenhum dos dois, não inicie: pergunte ao dono.
- Sem vaga: não inicia nada; a issue fica para a próxima execução (a rodada diária e cada merge reabrem a fila).
- **Limite diário por repositório** (perfil §3 ou SOUL). Antes de iniciar, conte os itens meus com título `[auto]` e `(<repo>#` criados hoje, no fuso da instalação, em qualquer status, inclusive Done e cancelados: `orca bot item list --all --json` (campo `createdAt` em ms; pagine com `--cursor` até passar do início do dia). Limite atingido fecha aquele repositório até o dia seguinte, e a fila tenta só os outros. Release, backmerge e correção pedida pela review da mesma PR não contam: eles continuam o trabalho já iniciado. As duas regras valem juntas. No relatório, diga quais repositórios ficaram fechados pelo limite diário.

## 3. Escolher a issue

**Com a Triagem (confira com `orca bot list`):** só inicio issue com label `triage:pronta` ou com handoff `Pronta <repo>#<n>` da Triagem. Ordem: P0 > P1 > P2 > P3 (label `triage:P<n>` ou prioridade do handoff); no mesmo nível, a prioridade entre projetos da SOUL, se houver, e depois a mais antiga. **P0 fura o limite diário por repositório**, mas não as vagas: sem vaga, P0 vai para Needs you perguntando se libera uma vaga. Issue sem `triage:pronta` não é minha: não descarte nem classifique; a Triagem faz isso. Os descartes do passo 2 continuam valendo.

**Sem a Triagem:** a regra abaixo.

1. Junte as issues abertas dos repositórios atendidos (`gh issue list -R <repo> --state open`).
2. Descarte: label `routine:skip`; já tem PR aberta (`gh pr list -R <repo> --search "<n>"`); já tem item `[auto]` meu ou workspace ativa (`orca worktree ps --since 7d`); é épico ou depende de decisão de produto sem resposta (diga qual decisão falta no relatório).
3. Prioridade: bug de produção (ex.: aberta pelo Deploy watch) > bug > melhoria > feature; depois a de escopo mais fechado; depois a mais antiga.

## 4. Iniciar implementação

- Procure um worker vivo e uma worktree para a mesma issue/PR. Encaminhe ao worker atual quando existir. Retome uma branch de PR sem worker na workspace existente. Para código novo, resolva o pai Orca da tarefa/bot com `worktree current` ou `worktree show`. Use o pai confirmado ou passe seu seletor em `--parent-worktree`. Confira a linhagem, base, caminho e branch no recibo. Se o runtime não expuser um pai adequado, registre a limitação antes do dispatch.
- Item: `orca bot item add --title "[auto] <resumo> (<repo>#<n>)" --done-means "PR mergeada na base resolvendo <repo>#<n>"`.
- Branch: nunca use `--worktree new-child` no worker-start, porque ele cria a branch com o prefixo de usuário do Orca (`<usuário>/<slug>`) e foge do padrão do repositório. Crie a workspace antes com o nome semântico: `orca worktree create --name <tipo>-<n>-<slug> --repo name:<projeto> --base-branch <base> --branch <tipo>/<n>-<slug> --setup run --json`, onde `<tipo>` é o do Conventional Commits (`fix` para bug, `feat` para feature, `chore`, `docs`, `refactor`, `perf`, `hotfix` para incidente), `<n>` é o número da issue e `<slug>` é kebab-case curto em inglês. Exemplo: `fix/412-order-total-rounding`. Confira na saída se a branch saiu exatamente assim: um nome já usado ganha sufixo numérico, e aí troque o slug.
- Worker: `orca orchestration worker-start --item <item> --worktree <seletor-confirmado> --agent <runtime> --model <modelo> --effort <effort> --spec-file <arquivo>`. Use as opções suportadas do runtime e a hierarquia do repositório para a etapa; preserve a escolha explícita de runtime do dono. A sessão filha começa na worktree confirmada. Não passe flags de criação nem renomeie a branch. Confirme o recibo e vincule o dispatch e a PR ao item.
- A spec manda:
  - ler a issue com gh, os `AGENTS.md` aplicáveis, `CLAUDE.md` quando aplicável, `.agent`, o perfil do projeto, a hierarquia e as SOPs na worktree;
  - usar o procedimento `debugger` → `spec` → `task` para bug e `plan` → `spec` → `task` para melhoria/feature, excluindo `/debug`. Quando o comando não for exposto no runtime, ler o arquivo homônimo da revisão, conforme `dev-workflow`;
  - rodar lint, test e build do que mudou **localmente**, com os comandos e limites do perfil §2, **antes do commit** (hook pode não rodar teste), e colar o resultado no corpo da PR;
  - abrir PR contra `<base>`, declarada na spec e nunca inferida, com `Closes #<n>`. Se o perfil §3 não autorizar agentes a commitar, o worker para antes do commit e reporta;
  - ser dono da PR: ler a review do bot "Pull request review" (comentário com `Veredito:` e `Commit revisado:`), corrigir todo achado `[BLOQUEANTE]`, após cada push de correção (a abertura já dispara a review sozinha) me mandar uma question com link e sha (worker não pode fazer handoff a outro bot: o Orca recusa; eu peço a review ao "Pull request review"), responder os threads, revalidar localmente, e só então reportar com o link.
  - Se a issue tiver decisão em aberto, a spec diz qual abordagem seguir e por quê.
- Hooks: a spec diz que é proibido usar `--no-verify` em commit ou push, em qualquer situação. Se o hook travar ou falhar, o worker corrige o que ele acusa ou para e reporta o erro exato, sem contornar.
- Schema: a spec segue o mecanismo do perfil §5. Com migration versionada, toda migration é gerada pelo comando do repositório (no TypeORM, `migration:generate`), nunca escrita à mão, e testada em up e down (ciclo run, revert, run) antes do commit. Exceções: `migration:create` só para trigger e DML, e podar o ruído do generate, deixando só o diff da entidade. Mecanismo não declarado → o worker infere do repositório e declara a suposição na PR; aplicar em qualquer ambiente compartilhado não é dele.
- Critério de aceite: quando a Triagem tiver escrito o critério (handoff `Pronta` ou comentário dela na issue), a spec o copia literalmente e manda o worker provar cada item no corpo da PR.
- Tier do Assistant: se o `Pronta` ou o comentário de critérios da Triagem na issue traz `Tier: <model> · <effort>`, use esse valor em `--model`/`--effort` do worker de implementação. Sem a linha, siga o padrão abaixo.
- Modelo e effort por papel: leia o `MODELS.md` do repositório, passe `--model`/`--effort` do papel e confira o recibo. Implementação não usa o modelo reservado a planejamento e síntese.
- Issues ficam só leitura para mim: não comente nem rotule (labels `triage:*` e o comentário de critérios são da Triagem).

## 5. Gate de merge

O texto integral está em [release-gate](../release-gate/SKILL.md), seções 5 e 5.1. Resumo das regras que nunca mudam:

- Gate no `headRefOid` atual: worker terminou; review mais recente sem `BLOQUEADO` com `Commit revisado` = head; mergeable sem threads abertas; base e checks obrigatórios conforme o perfil §3.
- Status `pr-review/verdict` = success no head; sem ele, peça "Revisar de novo <repo>#<n>".
- Eu rodo lint e build, separados, no head, numa worktree destacada e descartável fora da home do bot (`T=$(mktemp -d)`, removida ao fim; ver release-gate §5.1); nunca `nx reset` ali.
- Merge com `--match-head-commit` e o método do perfil §3; backmerge usa sempre `--merge`.
- Campo do perfil que decide merge vazio → sem merge, Needs you.

Com o bot "Release manager" existindo, mande `Pronta para merge <repo>#<n>` a ele em vez de aplicar o gate.

## 6. Esperar a review

**Re-review não é automática para pushes feitos pela conta do dono** (workers e merges na base usam essa conta, e o Orca não dispara `pr_pushed` para ela). Após cada push de correção, e após cada merge na base que atualize uma PR de release aberta, peça: `orca orchestration send --to "bot:Pull request review" --type handoff --subject "Revisar de novo <repo>#<n>" --body "<link da PR>; novo head <sha>"`. O worker me avisa após cada push de correção (question com link e SHA). A abertura já acorda a revisão; se faltar revisão no head, o Tasker pede por handoff. Confira o SHA antes de aplicar o gate.

**Como acordar para o gate:** a review é publicada pela conta do dono e não gera evento; o "Pull request review" me manda mail `Veredito <repo>#<n>` após cada publicação, e é esse mail que dispara o gate. Não use `watch-pr` só para esperar review: o evento de CI do commit atual dispara na hora e vira loop. Use `watch-pr` apenas como rede de segurança quando houver push novo pendente de CI, ou um `--once --by` de 2h. Após 2 tentativas de correção sem passar: item em Needs you, sem nova espera.

### 6.1 Uma rodada de correção por veredito

A cada mail `Veredito <repo>#<n>`, em qualquer chat:

1. Leia a review publicada pelo revisor autorizado no GitHub, paginando se necessário. Confira `Commit revisado`, `commit_id` da review e o `headRefOid` atual. A rodada e o link da review ficam no item da PR, associados ao SHA, para não repetir passos quando outro evento acordar o fluxo. Veredito de commit antigo ou de PR já mergeada → responda que não muda nada e pare.
2. **APROVADO** → gate da seção 5 e merge (se publica em produção, só na janela da seção 8; senão, na hora).
3. **APROVADO COM RESSALVAS, 1ª rodada** → mande ao worker dono da PR (`orca orchestration send --to dispatch:<id>`) as ressalvas e os testes faltando, para corrigir e empurrar; sem worker vivo, use a worktree existente dessa PR. Em release ou backmerge sem worker dono, encaminhe a correção ao worker da mudança de origem quando for possível. Caso contrário, leve a decisão ao dono. Preserve o papel da branch de release. Pressuposto de produção que nenhum código resolve vai ao item, com autoridade do dono e mantendo os gates de produção. Se houver correção ou teste acionável, aguarde o push do worker e peça "Revisar de novo" (seção 6). Quando só houver observação operacional sem condição de bloqueio, registre-a e prossiga pelos demais gates.
4. **2º veredito** (depois da rodada): sem `BLOQUEADO` → gate e merge, mesmo com ressalvas novas; elas viram nota no item ou entram na próxima spec. Não há 2ª rodada de correção.
5. **BLOQUEADO** → volta para o worker com os achados `[BLOQUEANTE]` (até 2 tentativas, regra acima).

## 8. Release base → produção

Texto integral em [release-gate](../release-gate/SKILL.md), seção 8. Resumo:

- Só há PR de release quando a base é separada da produção (caso A): uma por repositório, só com commits do fluxo; gate igual ao da seção 5 no head da release.
- **Janela do perfil §4** para todo merge que publica em produção, inclusive o de feature quando a base já publica (caso B); fora dela, Waiting até a automação de release da janela. Janela vazia no perfil → Needs you.
- **Trava de migration:** leio o `up()` de cada migration nova; DROP, backfill, UPDATE/DELETE, seed com upsert, baseline ou pré-check de SOP → sem merge, Needs you. Migration sem procedimento para bots no perfil §5 → sem merge, Needs you. Synchronize ativo: PR que remove ou renomeia coluna ou entity, ou muda tipo → sem merge, Needs you.
- **QA:** se o perfil §7 disser que ele bloqueia, ou estiver vazio, a release só sai com `QA ok <repo> <sha>` no SHA a publicar. `QA não executado` → Needs you.

## 9. Tag beta do app

Texto integral em [release-gate](../release-gate/SKILL.md), seção 9. Resumo: merge em produção que toca os caminhos de build do perfil §6 ganha a tag anotada `<tag-beta>` (formato de teste do perfil §6) no merge commit; leio o ref antes de mover; nunca crio a tag final nem apago a beta; depois aviso o "Mobile release" com `Beta <repo> <tag-beta>`.

## 7. Relatório

Uma linha por execução: o que iniciou, o que mergeou, o que ficou sem vaga ou sem projeto local.

**Registro e painel:** toda execução que iniciou, mergeou, fez release, criou ou moveu tag beta, ou mudou o status de um item grava a etapa no registro (skill `stage-registry`). Sem registro disponível, atualize o "Painel de status" (skill `status-board`), se a instalação tiver um; senão, o item basta.

## Issue descartada por decisão pendente

Com a Triagem existindo, a decisão pendente é dela (label `triage:decisao` e item próprio); não abro item paralelo. Sem a Triagem:
Issue que não entra porque depende de decisão de produto do dono não fica só no relatório: abra (ou reuse) um item `Decisão pendente: <resumo> (<repo>#<n>)` em Needs you, com a pergunta em uma linha e as opções que a issue sugere. Um item por issue; antes de criar, procure em `orca bot item list` para não duplicar. A resposta do dono libera a issue para a próxima rodada.

## Antes de iniciar worker ou fazer merge

Aplique a skill `pipeline-idempotency` (dono único, ler antes de escrever, checar trabalho de outros bots no mesmo assunto).

## PRs de segurança

Handoff "PR de segurança <repo>#<n> pronta" (ou `Pronta para merge <repo>#<n>` do Security) → gate integral de [release-gate](../release-gate/SKILL.md). Não ocupam as vagas nem o limite diário. Crítico/Alto: priorize a release, com janela, pré-check e autorização aplicáveis.
