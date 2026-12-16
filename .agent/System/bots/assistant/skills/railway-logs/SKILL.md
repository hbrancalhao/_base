---
name: railway-logs
description: Compare logs e métricas do Railway entre deployments e janelas explícitas. Use para classificar erros novos,
  agravados ou crônicos a partir da janela pós-deploy e da linha de base.
---

# Logs e métricas do Railway

Confirme projeto, ambiente, serviço e IDs de deploy no contexto autorizado. O projeto e os serviços vêm do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §4); o modo de execução, de [deploy-monitoring](../deploy-monitoring/SKILL.md). A sintaxe abaixo foi conferida com Railway 5.77.1.

## Logs: armadilhas já pagas

1. **Sem ID explícito, o CLI seleciona um deployment.** Uma janela de 24 h pode atravessar vários. Para ela:
   - `railway deployment list --service <s> --json` → pegue os deployments anteriores ao deploy;
   - `railway logs --deployment <id> --since <ISO> --until <ISO>` em cada um.
2. **Limite de retorno depende da consulta.** Use filtro por nível e janela com limite explícito. Se atingir o limite ou houver retenção, divida por tempo para evitar truncamento e deduplique as bordas. Registre cobertura inconclusiva quando não houver como provar a coleta.
3. **Erro multilinha:** conte só as linhas `ERROR [Classe]`; stack trace não é ocorrência nova.
4. **zsh:** não passe `"--since X --until Y"` numa variável só (zsh não faz word-split). Use array ou escreva os argumentos.
5. **HTTP:** `railway logs --http --status 500..599` (ou `-f "@httpStatus:>=500"`) para erros de rota; `--path` filtra uma rota.

## Classificação

Antes de comparar, verifique a cobertura das duas janelas pelos IDs de deploy, horários e limites de retorno. Quando a ausência de ocorrências puder ser efeito de erro, lacuna ou truncamento da coleta, marque a comparação como inconclusiva.

- NOVO: ausente na linha de base com cobertura confirmada. Antes de abrir uma issue autorizada, confira duplicatas.
- PIOROU: taxa por hora bem maior que a da linha de base (normalize pela duração das janelas).
- CRÔNICO: mesma classe, taxa parecida → só uma linha no relatório, sem issue.
- Não é problema: ruído conhecido e registrado no perfil §4 (por exemplo, 5xx intencional para o provedor reenviar um webhook). Sem registro, trate como erro. Alerta estruturado pode sair sempre como `ERROR`: classifique pelo tipo, não pelo nível (skill [production-runbooks](../production-runbooks/SKILL.md)).

## Métricas (além dos logs)

Logs não mostram vazamento de memória, CPU presa nem aumento de 5xx sem stack. Depois do deploy, para cada serviço afetado:

```
railway metrics -s <s> -e <ambiente> --since <ISO do deploy>          # depois
railway metrics -s <s> -e <ambiente> --since <ISO deploy-24h> --until <ISO deploy>   # antes
railway metrics --all -e <ambiente> --since 2h                         # visão geral
```

- `--http` dá total e % de 2xx/4xx/5xx; `--memory --raw` dá a série para ver crescimento contínuo.
- Sinal para relatar: 5xx% subiu de forma clara, memória crescendo sem platô desde o deploy, ou max perto do limite. Vale como PIOROU com evidência, mesmo sem linha `ERROR`.
- Métrica isolada (um pico) sem erro correspondente: cite no relatório, não abra issue.

## Nunca

- Imprimir, gravar ou citar variáveis do Railway (`railway variables`) além do uso pontual da credencial previsto no runbook autorizado.
- Colar em issue trecho de log com dado pessoal (CPF, e-mail, telefone, token).
