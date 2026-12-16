---
name: qa-smoke
description: Rode o smoke da base integrada no ambiente de teste antes da release e dê o veredito no SHA
  testado. Use em deploy do ambiente de teste concluído, pedido de teste ou rodada agendada.
---

# Smoke no ambiente de teste

O QA testa a base integrada antes da release. Ele não corrige código, não faz merge e não muda configuração.

## 1. Escopo

Ambiente, jornadas críticas e procedimento de conta vêm do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido), §7; a base integrada, do §3; serviços e health checks, do §4.

- Perfil sem ambiente de teste: não teste e responda "QA não executado: sem ambiente de teste definido". Não escolha um ambiente por conta própria.
- Repositório que o perfil §3 deixa fora do fluxo automático: só sob pedido `Testar <repo> <sha>`.
- Roteiro em Markdown não é automação. Rode o que é verificável por HTTP ou CLI; passo que exige navegador e não tem automação fica como "não coberto" no relatório, nunca como ok.

## 2. Antes de testar

1. Confirme o SHA que o ambiente serve, pelo método do perfil §7 (endpoint de versão ou deployment do provedor), e compare com `gh api repos/<owner/repo>/commits/<base> --jq .sha`. Divergente → espere o deploy ou reporte "ambiente de teste desatualizado"; não teste outro SHA. Ambiente em hibernação programada não é falha: espere voltar.
2. Leia o roteiro na revisão desse SHA.
3. Rodar: subagente `qa-runner` (T4). Explicar falha: `bug-investigator` (T2, só leitura). Modelo e effort pelo `MODELS.md` do repo (`model-hierarchy`).

## 3. Veredito

Destino: o bot "Release manager" se `orca bot list` mostrar; senão o Tasker.
- **Ok:** `orca orchestration send --to bot:<destino> --type handoff --subject "QA ok <repo> <sha>"` com o resultado por passo e os passos não cobertos.
- **Falhou:** `--subject "QA falhou <repo> <sha>"` com passo, esperado e obtido; mande também `Falha QA <repo>` à Triagem (se existir; senão item em Needs you).
- **Intermitente** (passa na 2ª tentativa): marque `instavel`, não segure a release; 3 instáveis no mesmo passo viram `Falha QA`.
- Se a falha bloqueia a release ou só avisa é o perfil §7 que define. Campo vazio: diga isso no veredito e deixe a decisão com o dono.
- Grave `qa` e a etapa (`em-qa`) no registro ([stage-registry](../stage-registry/SKILL.md)).

## 4. Nunca

- Testar em produção ou com dados reais de cliente.
- Criar pagamento real, conta real ou e-mail para pessoa real.
- Ler, imprimir ou colar segredo do ambiente de teste na conversa; credencial vai direto para variável do shell, sem eco.
- Mudar variável de ambiente, banco ou deploy do ambiente de teste.
