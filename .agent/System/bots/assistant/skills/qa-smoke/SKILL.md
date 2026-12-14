---
name: qa-smoke
description: Rode o smoke do develop integrado em homologação antes da release noturna e dê o veredito no SHA
  testado. Use em deploy de homologação concluído, pedido de teste ou rodada das 23:30.
---

# Smoke em homologação

O QA testa o `develop` integrado antes da release noturna. Ele não corrige código, não faz merge e não muda configuração.

## 1. Escopo por repo (2026-12-05)

| Repo | Ambiente | Roteiro | Situação |
|---|---|---|---|
| salvae | homologação com deploy automático de `develop` (registrado em `.agent/SOPs/schema_sync_policy.md`) | `.agent/SOPs/e2e_manager_activation_flow.md`, `e2e_site_promo_code_fast_checkout.md`, `e2e_campaign_1111.md`; healthcheck de `api-gateway`, `checkout`, `websocket-service`, `scheduler` | Ativo |
| gdp-monorepo | não documentado | — | Desligado até o dono indicar ambiente |
| juvis | não documentado | `apps/api-e2e`, `e2e/` | Só quando houver ambiente; até lá, nada |
| Fiscou (hbrancalhao/contabil) | Railway `fiscou`/`staging`, que recebe cada merge em `master` (não há `develop` nem produção); dorme 04:00–11:00 BRT | `.agent/E2E_FINDINGS_PLATAFORMA_TRIBUTARIA.md` e o roteiro que o pedido indicar | Só sob pedido `Testar fiscou <sha>`; não há release, então o resultado não segura merge |

Sem Playwright nos repos: os `e2e_*.md` são roteiros. Rode o que é verificável por HTTP ou CLI; passo que exige navegador e não tem automação fica como "não coberto" no relatório, nunca como ok.

## 2. Antes de testar

1. Confirme o SHA que a homologação serve (endpoint de versão ou deployment do Railway) e compare com `gh api repos/<repo>/commits/develop --jq .sha` (Fiscou: `master`; staging dormindo entre 04:00 e 11:00 BRT não é falha, espere acordar). Divergente → espere o deploy ou reporte "homologação desatualizada"; não teste outro SHA.
2. Leia o roteiro na revisão desse SHA.
3. Rodar: subagente `qa-runner` (T4). Explicar falha: `bug-investigator` (T2, só leitura). Modelo e effort pelo `MODELS.md` do repo (`model-hierarchy`).

## 3. Veredito

Destino: o bot "Release manager" se `orca bot list` mostrar; senão o Tasker.
- **Ok:** `orca orchestration send --to bot:<destino> --type handoff --subject "QA ok <repo> <sha>"` com o resultado por passo e os passos não cobertos.
- **Falhou:** `--subject "QA falhou <repo> <sha>"` com passo, esperado e obtido; mande também `Falha QA <repo>` à Triagem (se existir; senão item em Needs you).
- **Intermitente** (passa na 2ª tentativa): marque `instavel`, não segure a release; 3 instáveis no mesmo passo viram `Falha QA`.
- Grave `qa` e a etapa (`em-qa`) no registro (`stage-registry`).

## 4. Nunca

- Testar em produção ou com dados reais de cliente.
- Criar pagamento real (Pix ou cartão), conta real ou e-mail para pessoa real.
- Ler, imprimir ou colar segredo de homologação na conversa; credencial vai direto para variável do shell, sem eco.
- Mudar variável de ambiente, banco ou deploy de homologação.
