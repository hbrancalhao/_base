---
name: bot-pipeline-contracts
description: Coordene handoffs entre Triagem, Tasker, Pull request review, QA, Deploy watch, Mobile release,
  Security, Data Analytics e Workspace cleanup. Use para identificar o dono de uma etapa e o formato de vereditos ou avisos.
---

# Contratos entre os bots do fluxo automático

Valem para todos os bots. "Perfil §N" é a seção N do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido).

## O fluxo e quem faz o quê

Nem toda instalação tem todos os bots: regra que cita Triagem, QA ou Release manager vale **só se o bot existir** (`orca bot list`); senão, vale a coluna "Sem o bot". Horário de rodada é configuração da automação de cada bot.

| Etapa | Bot | Gatilho | Sem o bot |
|---|---|---|---|
| Issue entra e é classificada | **Triagem** (labels `triage:*`, 1 comentário de critérios, dedup, P0–P3) | `issue_opened`, mails `Incidente`, `Achado`, `Insight`, `Falha QA`, rodada diária | Tasker escolhe direto (`auto-pipeline` §3); Deploy watch abre a issue |
| Escolher e trabalhar | **Tasker** (vagas e limite diário em `auto-pipeline` §2, P0 fura o limite diário; um worker por issue de código, na base do perfil §3) | handoff `Pronta <repo>#<n>`, `pr_merged`, rodada diária | `issue_opened`, `pr_merged`, rodada diária |
| Revisar | **Pull request review** | `pr_opened`, `pr_pushed`, pedido por mail | — |
| Merge na base (método do perfil §3), depois de rodar lint e build no head | **Release manager**; sem ele, **Tasker** pela skill `release-gate` | mail de veredito ou `Pronta para merge` | Tasker |
| Testar a base integrada em pré-produção | **QA**, no ambiente do perfil §7 | deploy de pré-produção, `Testar <repo> <sha>`, rodada antes da janela | Sem teste integrado; a release segue o gate do QA em `release-gate` |
| Release base → produção, quando as branches são separadas | **Release manager**; sem ele, **Tasker** | PR aberta logo após o merge na base; merge só na janela do perfil §4 (automação de release da janela) | Tasker |
| Logs pós-deploy e migrations que o perfil §5 atribui a bots | **Deploy watch** | `pr_merged` em branch que publica (perfil §3 e §4) | — |
| Builds do app a partir da tag beta | **Mobile release** | mail `Beta <repo> <tag-beta>` de quem fez a release | — |
| Segurança: varrer e corrigir por PR contra a base do perfil §3 | **Security** (skill `security-guardian`) | varredura periódica + alertas; handoff "PR de segurança <repo>#<n> pronta" a quem faz merge | — |
| Impacto da release em métricas | **Data Analytics** | mail `Release <repo> publicada` | Sem medição |
| Limpar workspaces | **Workspace cleanup** | rodada semanal | — |
| Registro de etapas | **cada bot grava a própria etapa** (skill `stage-registry`) | toda mudança de etapa | Mails de status ao Tasker |
| Painel de status, se a instalação tiver um | **Tasker** (só ele escreve nas coleções do painel; skill `status-board`) | revisão diária reconcilia registro × GitHub | cada passo acima + revisão diária |

Só entra no fluxo o repositório cujo perfil §3 responde `sim` em "O fluxo automático de bots atende este repositório?". Campo vazio ou perfil ausente = sem automação. O que cada merge publica, e portanto se há release, janela, backmerge e tag, sai dos casos A, B e C do `release-gate`.

## Formatos combinados

`<tag-beta>` é a tag de teste no formato do perfil §6.

- **Veredito** (Pull request review, publicado na PR no modo autorizado pela SOUL do revisor):
  - linha 1: `Veredito: APROVADO` | `Veredito: APROVADO COM RESSALVAS` | `Veredito: BLOQUEADO`
  - linha 2: `Commit revisado: <sha>`
  - cada bloqueante marcado `[BLOQUEANTE]`
- **Gate de merge:** `BLOQUEADO` impede merge. Na primeira rodada, `APROVADO COM RESSALVAS` com correção ou teste acionável volta ao worker e exige re-review no SHA novo. Depois dessa rodada, novas ressalvas não bloqueantes viram nota. Condições de produção ficam com seu responsável. O veredito, status e validação do gate devem corresponder ao `headRefOid` atual da PR.
- **Status `pr-review/verdict`:** o Pull request review publica o veredito também como commit status no sha revisado (`success` para APROVADO e APROVADO COM RESSALVAS, `failure` para BLOQUEADO, `pending` durante a revisão). Quem faz merge (Tasker, ou qualquer bot) confere `gh api repos/<repo>/commits/<headRefOid>/status` antes: sem `success` nesse sha, não faz merge e pede "Revisar de novo <repo>#<n>". O contrato vale mesmo sem branch protection.
- **Lint e build por quem faz o merge:** antes de todo merge de integração ou release do fluxo, quem aplica o gate roda lint e build, separados, no `headRefOid` (skill `release-gate`, seção 5.1). O relato do worker não substitui.
- **Exceção do bump mobile:** PR do Mobile release que muda **só** os campos de versão e número de build listados no perfil §6 dispensa o status. Qualquer outro arquivo ou linha no diff exige o status `success`. Confira com `gh pr diff <n> --name-only` e o diff das linhas. Campo vazio no perfil → sem dispensa.
- **Aviso de veredito:** depois de cada review publicada, o Pull request review manda ao Tasker `orca orchestration send --to bot:Tasker --type handoff --subject "Veredito <repo>#<n>"` com link, veredito e sha. Quando existir o Release manager, o veredito APROVADO (ou COM RESSALVAS fora da 1ª rodada) vai a ele, e o resto continua com o Tasker.
- **Tier do worker:** a linha `Tier: <model> · <effort>` definida pelo Assistant num `Pedido do dono` segue para a issue (comentário de critérios da Triagem) e para o `Pronta`. O Tasker passa esse tier em `--model`/`--effort` do worker no lugar do padrão do `MODELS.md`. Sem a linha, vale o `MODELS.md`. O tier não muda a sessão do bot nem as automações.
- **Pedido de re-review:** depois de cada push de correção, o worker informa o Tasker pelo vínculo do dispatch. O Tasker manda ao Pull request review `--subject "Revisar de novo <repo>#<n>"` com link e sha.

## Catálogo de mensagens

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
| `Testar <repo> <sha>` | RM → QA | question | SHA a publicar, PRs incluídas |
| `QA ok` / `QA falhou <repo> <sha>` | QA → RM | reply | SHA, resultado por passo |
| `Beta <repo> <tag-beta>` | RM → Mobile release | handoff | tag, SHA, roteiro de teste |
| `Release <repo> publicada` | RM → Data Analytics | handoff | PRs, SHA, horário do merge |
| `Lição <bot>` | qualquer bot → Assistant | question | evidência, regra proposta, onde deveria morar |
| `Pedido do dono <repo>` | Assistant → Triagem, Security, Data Analytics ou outro dono da etapa | handoff | origem (vale como OK do dono para abrir issue), tipo, prioridade sugerida, evidência, critério de aceite sugerido, fluxo, `Tier:`, travas (skill `owner-dispatch`) |

Com o registro de etapas disponível, o Mobile release e o Security gravam a etapa no registro e não mandam mail de status. Sem registro, o Mobile release manda `Etapa <repo> <tag-beta>` ao Tasker (lição 8) e o Security manda a ele o resumo da varredura.

## Lições aprendidas

1. **Ação feita pela conta do dono não gera evento no GitHub para os bots.** Isso vale para review, push e comentário. A exceção são merge, close, conflito e CI. Por isso o veredito e a re-review andam por mail entre os bots.
2. **Não crie `watch-pr` só para esperar review.** O evento de CI do commit atual dispara na hora, e recriar a espera vira loop.
3. **Check verde não substitui a validação local** (lint, test e build). Só os checks obrigatórios do perfil §3 entram no gate; os vermelhos conhecidos na base, listados lá, não são culpa da PR.
4. **Migration em ambiente compartilhado:** só pelo papel que o perfil §5 indica, depois de o deploy do serviço chegar a SUCCESS no SHA esperado. Trava: `DROP`, backfill ou `UPDATE`/`DELETE` de dados, ou migration que exija pré-check pela SOP, ficam com o dono. Nesses casos, e quando o perfil não traz procedimento para bots, o Tasker também não faz o merge que publica, para o código não ir ao ar sem o schema.
5. **Fluxo de bug:** `/debugger` → `/spec` → `/task`. Nunca use o comando `/debug`, porque ele comita direto.
6. **As issues são só leitura para os bots.** Exceções: labels e comentário de critérios da Triagem, issue criada a pedido do dono ou de outro bot do fluxo, e erro novo encontrado pelo Deploy watch.
7. **Release com mudança no app mobile:** quem fez a release cria a `<tag-beta>` no merge commit. O **Mobile release** recebe a beta, gera os builds, envia aos testers e guarda os artefatos na pasta do perfil §6. O dono testa e aprova a promoção. Tag final e envio às lojas só com OK de quem o perfil §6 autoriza; campo vazio = dono.
8. **Painel de status:** o painel é uma vista, e só o Tasker escreve nele. Sem registro de etapas, cada mudança de etapa de um app chega ao Tasker por mail: o Mobile release avisa em "build gerado", "enviado aos testers", "precisa do OK do dono" e "falhou", com `--subject "Etapa <repo> <tag-beta>"`. Assim o painel mostra qual app espera teste, aprovação ou publicação, e em qual tag.

## Regras de convivência

- **Pedido do dono num grupo de bots:** trabalho de código/PR pedido no grupo é do Tasker, salvo quando o dono nomeia outro bot ou o assunto é do domínio exclusivo de outro (bump/build mobile, migrations/erros de produção, segurança, remoção de workspace). Antes de iniciar worker, confira `orca worktree ps --since 2h`. Detalhes na skill `pipeline-idempotency`.
- **Conhecimento do repositório volta ao repositório:** o `_base` é a fonte da documentação genérica e o script dele atualiza os projetos; divergência do `.agent/System` entre `_base` e repositório não é problema. Lição específica vai para `.agent/SOPs/` ou `.agent/Plans/learning/` do repositório, e o que muda de projeto para projeto vai para o perfil dele, sempre por PR na base que passa pelo gate. Nunca edite no repositório o que o `_base` sobrescreve (`.agent/System`, `Agents`, `Prompts`, `SOPs` genéricas; o `project_profile.md` é do repositório e não entra nessa lista); para mudar regra genérica, proponha ao dono a mudança no `_base`.
- **Workspace cleanup:** nunca remova uma workspace com worker vivo, com item `[auto]` aberto do Tasker ou com PR aberta. Confira com `orca bot work list --bot Tasker` / `orca worktree ps`.
- **Deploy watch:** com a Triagem existindo, mande `Incidente <repo>` a ela em vez de abrir issue, exceto P0 (pagamento, login, perda de dados ou outra área crítica do perfil §8), que ele abre e avisa o dono e a Triagem. Sem a Triagem: antes de abrir uma issue, procure duplicata. A issue nova entra sozinha no fluxo, então erro crônico repetido gera trabalho repetido.
- **Conhecimento compartilhado.** Leve ao Assistant propostas sobre skills comuns. A origem do catálogo genérico é `_base/bot-skills`; o Assistant distribui dela para os bots, nunca o contrário. O `_base/.agent/System` define as convenções técnicas compartilhadas.
