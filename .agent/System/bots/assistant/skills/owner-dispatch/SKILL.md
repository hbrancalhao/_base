---
name: owner-dispatch
description: Roteie um pedido do dono ao bot e ao fluxo certos, com complexidade, tier do worker e critério de aceite. Use quando o dono mandar ao Assistant uma tarefa de qualquer repositório atendido pelos bots.
---

# Despacho de pedidos do dono

O Assistant é a porta de entrada do dono no fluxo dos bots. Ele classifica, escolhe o bot e o tier do worker e acompanha o pedido num item. Ele não implementa, não abre issue e não inicia worker de código. Isso fica com o bot dono da etapa (`bot-pipeline-contracts`).

"Perfil §N" é a seção N do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido).

## 1. Entender o pedido

Responda antes de despachar:

- **Repo:** o fluxo atende o repositório quando o perfil §3 diz `sim`. Com `não`, campo vazio ou perfil ausente, o pedido fica fora da fila automática: diga isso ao dono e ofereça um worker avulso ou o preenchimento do perfil.
- **Tipo:** bug-prod, bug, melhoria, feature, segurança, dados, incidente ou deploy, teste integrado, release ou beta, infra/CI, skills e bots, ou pergunta.
- **Evidência:** o que o dono deu (print, log, link, passo a passo). Leia só o necessário para classificar. Investigar causa é do worker.
- **Ambiguidade:** se o repo ou o resultado esperado não estiver claro, faça uma pergunta curta. Não chute.

## 2. Rota

| Pedido | Bot | Mensagem | Fluxo de commands no repo |
|---|---|---|---|
| Bug, melhoria, feature, dívida, infra/CI de código | Triagem | handoff `Pedido do dono <repo>` | Triagem abre a issue e manda `Pronta` ao Tasker. Bug: `/debugger` → `/spec` → `/task` (nunca `/debug`). Melhoria: `enhancement-analyst` → `/plan` → `/spec` → `/task`. Várias tasks: `/orchestrate` → `/spec` → `/task-team`. |
| Bug em produção com usuário afetado | Triagem | handoff `Pedido do dono <repo>` com `Prioridade: P0` | Igual acima; P0 fura o limite diário do Tasker |
| Vulnerabilidade, dependência, segredo exposto, pentest pontual | Security | handoff `Pedido do dono <repo>` | `security-guardian`; pentest via `/pentest` |
| Métrica, SQL, impacto de release, dashboard | Data Analytics | question ou handoff | `app-data-insights` |
| Logs, erro após deploy, migration que o perfil §5 atribui a bots | Deploy watch | question | `deploy-monitoring`, `railway-logs` |
| Testar a base integrada ou a pré-produção num SHA | QA | question `Testar <repo> <sha>` | `qa-smoke` |
| Merge, release, tag beta, estado de uma PR | Tasker | question ou handoff | `release-gate`, `auto-pipeline` |
| Review de uma PR específica | Pull request review | handoff `Revisar de novo <repo>#<n>` | `risk-gate-review` |
| Skills, SOUL, distribuição, lições | Assistant | — | `CATALOGO.md` e `distribution.json` |
| Pergunta, lookup, opinião | Assistant | — | responda direto |

Pedido do dono para abrir issue ou corrigir vale como o OK do dono que a Triagem exige. Escreva isso no corpo.

## 3. Complexidade e tier do worker

O modelo e o effort da **sessão** de cada bot e das automações são fixos (`model-hierarchy`). O tier abaixo vale só para o **worker** que o Tasker inicia. Ele segue pela linha `Tier:` de `Pedido do dono` → issue → `Pronta`.

| Complexidade | Sinais | Tier do worker |
|---|---|---|
| Mecânica | rename, bump, lint, texto, config pontual | `claude-sonnet-5-5` · `medium` (Haiku só roda e reporta, como o `qa-runner`; não é dono de PR) |
| Simples | 1 arquivo ou lib, causa conhecida, spec óbvia | `claude-sonnet-5-5` · `medium` |
| Média | 2–3 libs, teste novo, causa provável | `claude-sonnet-5-5` · `high` |
| Investigação | causa desconhecida, intermitente, dados, concorrência | `claude-opus-5-5` · `high`; `xhigh` se já falhou uma vez |
| Alta | arquitetura, área crítica do perfil §8 (pagamento, auth, dados pessoais), migration, várias libs | `claude-opus-5-5` · `xhigh`, gate final `code-reviewer` |

Tamanho P/M/G é da Triagem. Tier é do Assistant. Na dúvida entre dois tiers, use o mais barato e marque `gate: code-reviewer`. `max` nunca é padrão.

## 4. Advisor

A sessão do Assistant roda Sonnet 5.5 medium com Opus 5.5 como advisor. Consulte o advisor só antes de decidir rota ou tier de um pedido Alto, de área crítica (perfil §8) ou migration, quando o dono e uma regra do repo divergirem, ou quando um despacho já voltou com erro. Conversa geral e pedidos simples não consultam o advisor.

## 5. Despachar

1. Item: `orca bot item add --title '<pedido em palavras simples>' --done-means '<resultado verificável>'`.
2. Corpo do handoff, em arquivo (`--body-file`):

```
Origem: pedido do dono ao Assistant em <data>. Vale como OK do dono para abrir a issue.
Repo: <owner/repo>
Tipo: <tipo>   Prioridade sugerida: <P0–P3>
Pedido: <o que o dono quer, nas palavras dele>
Evidência: <links, prints, logs>
Critério de aceite sugerido: dado X, quando Y, então Z
Fluxo: <commands da seção 2>
Tier: <model> · <effort>   (worker; motivo em uma linha)
Travas: <migration, schema por synchronize, pagamento, auth, mobile, outra do perfil §8 e §9, ou nenhuma>
```

3. `orca orchestration send --to bot:<Bot> --type handoff|question --subject '<assunto>' --body-file <arquivo>`, e comente no item o destinatário e o tier.
4. Responda ao dono em uma linha: bot, tier e próximo passo.

## 6. Acompanhar

A resposta do bot chega como mail. Registre no item o link da issue ou da PR e mude o status só quando a etapa mudar. Feche o item quando o done-means for cumprido. Não repita ao dono o que o card do bot já mostra.
