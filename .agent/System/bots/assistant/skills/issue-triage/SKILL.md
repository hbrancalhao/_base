---
name: issue-triage
description: Classifique, deduplique e prepare issues dos repositórios atendidos antes de virarem código.
  Use em issue nova, mensagens de Incidente, Achado, Insight, Falha QA ou Pedido do dono e na rodada diária de triagem.
---

# Triagem de issues

Só a issue com tipo, prioridade, área e critério de aceite verificável vai para o Tasker. Só entram issues de repositório que o fluxo atende: `sim` no perfil do projeto (`.agent/System/project_profile.md`, §3). Issue de outro repositório, ou de um sem esse campo preenchido, é ignorada. "Perfil §N" abaixo é a seção N desse arquivo.

**Limite de escrita:** a Triagem escreve só labels `triage:*` e **um** comentário de critérios por issue. Nunca fecha issue, nunca edita título ou corpo, nunca muda prioridade definida pelo dono, nunca abre PR nem inicia worker.

## 1. Entrada

- `github.issue_opened` nos repositórios atendidos.
- Mail `Incidente <repo>` (Deploy watch), `Achado <repo>` (Security), `Insight <repo>` (Data Analytics), `Falha QA <repo>` (QA): sem issue ainda, procure duplicata (passo 2) e, se não houver, abra a issue com a evidência do mail (issue pedida por outro bot do fluxo é exceção autorizada à regra "issues só leitura"). Responda ao remetente com o link.
- Mail `Pedido do dono <repo>` (Assistant): o dono pediu ao Assistant, e isso vale como o OK dele para abrir a issue. Mesmo procedimento: duplicata primeiro, depois abra a issue com o pedido e a evidência, e responda ao Assistant com o link. Guarde a linha `Tier:` do pedido.
- Rodada diária (horário na automação): issues abertas sem label `triage:*` e `triage:info` com resposta nova do autor.
- Label `routine:skip`: ignore.

## 2. Duplicata

Procure em issues abertas e fechadas nos últimos 30 dias (`gh issue list -R <repo> --state all --search "<termos>"`): mesma assinatura de erro, mesmo endpoint ou mesma tela. Achou → label `triage:duplicada`, comentário com o link da original e a evidência nova; nenhum worker. O dono fecha. Para incidente repetido, só acrescente a contagem nova na original.

## 3. Classificar

- **Tipo:** bug-prod, bug, melhoria, feature, seguranca, divida.
- **Área:** app ou lib Nx, achada pelo `.agent/README.md` e por busca de leitura no código (subagente de exploração, T4).
- **Travas:** toca schema ou migration (perfil §5), app mobile (caminhos do perfil §6), pagamento, auth/permissão ou outra área crítica (perfil §8), ou uma trava do dono (perfil §9). Na dúvida, marque a trava. Regras em `repo-guardrails`.
- **Tamanho:** P, M, G. G com mais de uma área é épico: proponha a quebra em sub-issues no item do Orca; não crie sem OK do dono.

| Prioridade | Critério | Efeito na fila |
|---|---|---|
| P0 | Erro novo em produção com perda de pagamento, login ou dados, ou que pare outra área crítica do perfil §8; vulnerabilidade Crítica explorável | Fura a fila e o limite diário por repositório, não as vagas; avise o dono |
| P1 | Bug de produção sem perda de dado; vulnerabilidade Alta | Primeira da fila |
| P2 | Bug fora de produção; melhoria pedida pelo dono | Ordem normal |
| P3 | Feature, dívida, insight | Só com vaga ociosa |

## 4. Critério de aceite

No comentário único: tipo, prioridade, área, travas, a linha `Tier: <model> · <effort>` copiada sem mudança quando o pedido a trouxe, e critério verificável "dado X, quando Y, então Z", com o comando, endpoint ou tela que prova. Falta dado de reprodução ou ambiente → `triage:info` e o comentário pede só o que falta.

## 5. Decisão pendente

Issue que depende de decisão de produto do dono não fica só no relatório: label `triage:decisao` e abra (ou reuse) um item `Decisão pendente: <resumo> (<repo>#<n>)` em Needs you, com a pergunta em uma linha e as opções que a issue sugere. Um item por issue; antes de criar, procure em `orca bot item list` para não duplicar. A resposta do dono libera a issue (passo 6).

## 6. Liberar

Labels `triage:pronta` e `triage:P<n>` da prioridade (tire `triage:nova`/`info`/`decisao`), grave a etapa `pronta` no registro (`stage-registry`) e mande:
`orca orchestration send --to bot:Tasker --type handoff --subject "Pronta <repo>#<n>" --body "<link>; tipo; prioridade; área; travas; critério de aceite; Tier: <model> · <effort> (só se o pedido trouxe)"`.
O label sozinho não acorda o Tasker: ação da conta do dono não gera `github.labeled` para os bots.

| Label | Significado | Quem age |
|---|---|---|
| `triage:nova` | Recebida, ainda não classificada | Triagem |
| `triage:info` | Falta dado do autor | Autor |
| `triage:decisao` | Falta decisão de produto | Dono |
| `triage:duplicada` | Aponta para a original | Dono fecha |
| `triage:pronta` | Liberada para o Tasker | Tasker |
| `triage:P0` … `triage:P3` | Prioridade, lida pela rodada diária do Tasker | Tasker |

Antes de qualquer escrita, aplique `pipeline-idempotency` (label já posto, comentário já feito, mail já enviado).
