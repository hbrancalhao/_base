---
name: bot-pipeline-contracts
description: Coordene handoffs entre Triagem, Tasker, Pull request review, QA, Deploy watch, Mobile release,
  Security, Data Analytics e Workspace cleanup. Use para identificar o dono de uma etapa e o formato de vereditos ou avisos.
---

# Contratos entre os bots do fluxo automático

Decisões do dono (2026-12-02). Elas valem para todos os bots.

## O fluxo e quem faz o quê

Reestruturação autorizada pelo dono em 2026-12-05 (plano "Reestruturação dos bots do Orca"). Bots novos entram aos poucos: toda regra que cita Triagem, QA ou Release manager vale **só se o bot existir** (`orca bot list`); senão, vale a coluna "Sem o bot novo".

| Etapa | Bot | Gatilho | Sem o bot novo |
|---|---|---|---|
| Issue entra e é classificada | **Triagem** (labels `triage:*`, 1 comentário de critérios, dedup, P0–P3) | `issue_opened`, mails `Incidente`, `Achado`, `Insight`, `Falha QA`, rodada 08:30 | Tasker escolhe direto (`auto-pipeline` §3); Deploy watch abre a issue |
| Escolher e trabalhar | **Tasker** (máx. 2 PRs automáticas e 1 issue por repo por dia, P0 fura o limite diário; um worker por issue de código, na base de integração do repo) | handoff `Pronta <repo>#<n>`, `pr_merged`, rodada 09:00 | `issue_opened`, `pr_merged`, rodada 09:00 |
| Revisar | **Pull request review** | `pr_opened`, `pr_pushed`, pedido por mail | — |
| Merge na base do fluxo (squash), depois de rodar lint e build no head | **Release manager** (futuro; até lá, **Tasker** pela skill `release-gate`) | mail de veredito ou `Pronta para merge` | Tasker |
| Testar `develop` integrado em homologação | **QA** (só salvae por enquanto; Fiscou só sob pedido `Testar fiscou <sha>` em staging) | deploy de homologação, `Testar <repo> <sha>`, 23:30 | Sem teste integrado; release segue o gate atual |
| Release `develop` → produção (merge commit) | **Release manager** (futuro; até lá, **Tasker**) | PR aberta logo após o merge em `develop`; merge só entre 00:00 e 06:00 BRT (automação "Release noturna") | Tasker |
| Migrations + logs pós-deploy (só salvae) | **Deploy watch** | `pr_merged` em `main` | — |
| Logs do staging do Fiscou (sem produção; só relatório) | **Deploy watch** | `pr_merged` em `master` de hbrancalhao/contabil | — |
| Builds do app a partir da tag beta | **Mobile release** | mail `Beta <repo> beta-X.Y.Z` de quem fez a release | — |
| Segurança: varrer, corrigir por PR (base `develop` no salvae/gdp, `main` no juvis, `master` no Fiscou) | **Security** (skill `security-guardian`) | varredura periódica + alertas; handoff "PR de segurança <repo>#<n> pronta" a quem faz merge | — |
| Impacto da release em métricas | **Data Analytics** | mail `Release <repo> publicada` | Sem medição |
| Limpar workspaces | **Workspace cleanup** | semanal | — |
| Registro de etapas | **cada bot grava a própria etapa** (skill `stage-registry`) | toda mudança de etapa | Mails de status ao Tasker |
| Painel de status (artifact) | **Tasker** (só ele escreve nas coleções do painel; skill `status-board`) | revisão diária 08:45 reconcilia registro × GitHub | cada passo acima + revisão diária 08:45 |

Repos do fluxo: **só** salvae-org/salvae, guiadepostos/gdp-monorepo, juvis-org/juvis e hbrancalhao/contabil (Fiscou, desde 2026-12-06). Nenhum outro repo entra.

**Fiscou (hbrancalhao/contabil):** trunk em `master`, sem `develop`, sem tags e sem app mobile. Cada merge em `master` faz deploy só no Railway `fiscou`/`staging`; não existe produção, release noturna nem tag beta. **Fiscou:** agentes fazem stage, commit, push e PR em branch própria e validam só o afetado antes do commit (regra do repo desde 2026-12-06). Detalhes em `repo-guardrails` e `release-gate`.

## Formatos combinados

- **Veredito** (Pull request review, publicado na PR no modo autorizado pela SOUL do revisor):
  - linha 1: `Veredito: APROVADO` | `Veredito: APROVADO COM RESSALVAS` | `Veredito: BLOQUEADO`
  - linha 2: `Commit revisado: <sha>`
  - cada bloqueante marcado `[BLOQUEANTE]`
- **Gate de merge:** `BLOQUEADO` impede merge. Na primeira rodada, `APROVADO COM RESSALVAS` com correção ou teste acionável volta ao worker e exige re-review no SHA novo. Depois dessa rodada, novas ressalvas não bloqueantes viram nota. Condições de produção ficam com seu responsável. O veredito, status e validação do gate devem corresponder ao `headRefOid` atual da PR.
- **Status `pr-review/verdict` (2026-12-03):** o Pull request review publica o veredito também como commit status no sha revisado (`success` para APROVADO e APROVADO COM RESSALVAS, `failure` para BLOQUEADO, `pending` durante a revisão). Quem faz merge (Tasker, ou qualquer bot) confere `gh api repos/<repo>/commits/<headRefOid>/status` antes: sem `success` nesse sha, não faz merge e pede "Revisar de novo <repo>#<n>". O contrato vale mesmo sem branch protection.
- **Lint e build pelo Tasker (2026-12-03, decisão do dono):** antes de todo merge de integração ou release do fluxo, o Tasker roda lint e build, separados, no `headRefOid` (skill `auto-pipeline`, seção 5.1). O relato do worker não substitui.
- **Exceção do bump mobile:** PR do Mobile release que muda **só** a versão/build (`package.json` `version`, `app.json` `expo.version`/`ios.buildNumber`/`android.versionCode`, `build.gradle` `versionCode`/`versionName`, `Info.plist` `CFBundleShortVersionString`/`CFBundleVersion`) dispensa o status. Qualquer outro arquivo ou linha no diff exige o status `success`. Confira com `gh pr diff <n> --name-only` e o diff das linhas.
- **Aviso de veredito:** depois de cada review publicada, o Pull request review manda ao Tasker `orca orchestration send --to bot:Tasker --type handoff --subject "Veredito <repo>#<n>"` com link, veredito e sha. Quando existir o Release manager, o veredito APROVADO (ou COM RESSALVAS fora da 1ª rodada) vai a ele, e o resto continua com o Tasker.
- **Tier do worker (2026-12-07):** a linha `Tier: <model> · <effort>` definida pelo Assistant num `Pedido do dono` segue para a issue (comentário de critérios da Triagem) e para o `Pronta`. O Tasker passa esse tier em `--model`/`--effort` do worker no lugar do padrão do `MODELS.md`. Sem a linha, vale o `MODELS.md`. O tier não muda a sessão do bot nem as automações.
- **Pedido de re-review:** depois de cada push de correção, o worker informa o Tasker pelo vínculo do dispatch. O Tasker manda ao Pull request review `--subject "Revisar de novo <repo>#<n>"` com link e sha.

## Catálogo de mensagens (2026-12-05)

Mail serve para pedir ação; status vai ao registro de etapas. Enquanto não houver Release manager, o destinatário marcado "RM" é o **Tasker**.

| Assunto | De → Para | Tipo | Corpo mínimo |
|---|---|---|---|
| `Pronta <repo>#<n>` | Triagem → Tasker | handoff | link, tipo, prioridade, área, travas, critério de aceite |
| `Incidente <repo>` | Deploy watch → Triagem | handoff | serviço, assinatura do erro, janela, contagem antes e depois, SHA do deploy |
| `Achado <repo>` | Security → Triagem | handoff | severidade, superfície, arquivo e linha, exploração |
| `Insight <repo>` | Data Analytics → Triagem | handoff | métrica, antes, depois, SQL |
| `Falha QA <repo>` | QA → Triagem | handoff | passo, esperado, obtido, SHA |
| `Veredito <repo>#<n>` | Pull request review → Tasker (RM quando existir e aprovado) | handoff | link, veredito, SHA revisado, bloqueantes |
| `Revisar de novo <repo>#<n>` | Tasker → Pull request review | handoff | link, SHA novo |
| `Pronta para merge <repo>#<n>` | Tasker ou Security → RM | handoff | link, SHA, worker id |
| `Corrigir <repo>#<n>` | RM → Tasker (só quando o RM existir) | handoff | comando que falhou e saída |
| `Testar <repo> <sha>` | RM → QA | question | SHA de develop, PRs incluídas |
| `QA ok` / `QA falhou <repo> <sha>` | QA → RM | reply | SHA, resultado por passo |
| `Beta <repo> beta-X.Y.Z` | RM → Mobile release | handoff | tag, SHA, roteiro de teste |
| `Release <repo> publicada` | RM → Data Analytics | handoff | PRs, SHA, horário do merge |
| `Lição <bot>` | qualquer bot → Assistant | question | evidência, regra proposta, onde deveria morar |
| `Pedido do dono <repo>` | Assistant → Triagem, Security, Data Analytics ou outro dono da etapa | handoff | origem (vale como OK do dono para abrir issue), tipo, prioridade sugerida, evidência, critério de aceite sugerido, fluxo, `Tier:`, travas (skill `owner-dispatch`) |

Com o registro de etapas disponível, deixam de existir o `Etapa <repo> beta-X.Y.Z` do Mobile release e o resumo do Security para o painel: os dois gravam a etapa no registro. Sem registro, continuam como antes (lição 8).

## Lições aprendidas (com evidência)

1. **Ação feita pela conta do dono não gera evento no GitHub para os bots.** Isso vale para review, push e comentário. A exceção são merge, close, conflito e CI. Por isso o veredito e a re-review andam por mail entre os bots. Evidência: salvae #127, 2026-12-02.
2. **Não crie `watch-pr` só para esperar review.** O evento de CI do commit atual dispara na hora, e recriar a espera vira loop. Evidência: #127 disparou duas esperas seguidas.
3. **O CI do GitHub não é gate.** Os limites de uso do GitHub travam o CI, então vale a validação local (lint, test e build). Os checks vermelhos que já existem no `develop` do salvae (gitleaks, Typecheck spec, `pnpm audit`, claude-review) não bloqueiam o fluxo.
4. **Migration de produção (salvae):** só pelo Deploy watch, logo após o deploy do `api-prod` chegar a SUCCESS. Trava: `DROP`, backfill ou `UPDATE`/`DELETE` de dados, ou migration que exija pré-check pela SOP, ficam com o dono. Nesses casos o Tasker também não faz o merge da release, para o código não ir para produção sem o schema.
5. **Fluxo de bug:** `/debugger` → `/spec` → `/task`. Nunca use o comando `/debug`, porque ele comita direto.
6. **As issues são só leitura para os bots.** Exceções: issue criada a pedido do dono, ou erro novo encontrado pelo Deploy watch.

7. **Release com mudança no app mobile:** o Tasker cria a tag `beta-X.Y.Z` no merge da release. O dono testa e aprova a promoção. O **Mobile release** recebe a beta, gera os builds, envia aos testers e deixa os artefatos na pasta `releases/` um nível acima do repo (gdp: `guia/releases/GuiadePostos-<v>-<build>.aab`; salvae: `salvae/releases/salvae-<v>-<build>.aab`; juvis: `juvis/releases/`). Tag fixa e envio às lojas só com OK do dono. Na promoção, o Mobile release usa `mobile-vX.Y.Z` para GDP e `X.Y.Z` para Salvae e Juvis.

8. **Painel de status:** o Painel de status é uma vista. Só o Tasker escreve nele. Cada mudança de etapa de um app chega ao Tasker por mail: o Mobile release avisa em "build gerado", "enviado aos testers", "precisa do OK do dono" e "falhou", com `--subject "Etapa <repo> beta-X.Y.Z"`. Assim o painel mostra qual app espera teste, aprovação ou publicação, e em qual tag.

## Regras de convivência
- **Pedido do dono no grupo (2026-12-03):** trabalho de código/PR em repo pedido no grupo "Equipe de DEV" é do Tasker, salvo quando o dono nomeia outro bot ou o assunto é do domínio exclusivo de outro (bump/build mobile, migrations/erros de produção, segurança, remoção de workspace). Antes de iniciar worker, confira `orca worktree ps --since 2h`. Detalhes na skill `pipeline-idempotency`.
- **Conhecimento do repo volta ao repo (decisão do dono, 2026-12-03):** o `_base` é a fonte da documentação genérica e o script dele atualiza os projetos; divergência do `.agent/System` entre `_base` e repo não é problema. Lição específica de um repo vai para `.agent/SOPs/` ou `.agent/Plans/learning/` desse repo, por PR em `develop` que passa pelo gate. Nunca edite o que o `_base` sobrescreve (`.agent/System`, `Agents`, `Prompts`, `SOPs` genéricas) no repo; para mudar regra genérica, proponha ao dono a mudança no `_base`.

- **Workspace cleanup:** nunca remova uma workspace com worker vivo, com item `[auto]` aberto do Tasker ou com PR aberta. Confira com `orca bot work list --bot Tasker` / `orca worktree ps`.
- **Deploy watch:** com a Triagem existindo, mande `Incidente <repo>` a ela em vez de abrir issue, exceto P0 (pagamento, Pix, login), que ele abre e avisa o dono e a Triagem. Sem a Triagem: antes de abrir uma issue, procure duplicata. A issue nova entra sozinha no fluxo, então erro crônico repetido gera trabalho repetido.
- **Conhecimento compartilhado.** Leve ao Assistant propostas sobre skills comuns. O catálogo fica em `Assistant/skills`, espelhado em `_base/bot-skills`. O `_base/.agent/System` define as convenções técnicas compartilhadas.
