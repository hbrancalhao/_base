---
name: bot-consultation
description: Escolha qual bot do Orca consultar quando uma decisão do trabalho depende de outro especialista. Use para distinguir consulta, transferência de etapa e retorno ao coordenador.
---

# Consultas entre bots

Quando uma dúvida puder mudar a decisão atual, procure a resposta no item, na PR ou no documento de referência. Se a evidência for insuficiente, consulte diretamente o bot responsável pelo assunto. O solicitante mantém o item e incorpora a resposta à decisão. O Assistant mantém este mapa.

## Rotas

A seta vai de quem precisa de ajuda a quem pode fornecê-la. As rotas de consulta são possibilidades sob demanda. As etapas do fluxo seguem as autorizações da SOUL e os contratos vigentes de cada bot.

| Origem | Destino | Uso | O que enviar e o que esperar |
|---|---|---|---|
| Tasker | Pull request review | Etapa do fluxo | Envie a PR e o head atual no pedido de nova revisão. Espere veredito vinculado ao SHA. |
| Pull request review | Tasker | Etapa do fluxo | Envie o veredito publicado, o SHA e o link. O Tasker confere o head antes de encaminhar correções ou decidir o merge. |
| Tasker | Mobile release | Etapa do fluxo | Envie repositório, tag beta, SHA e roteiro de teste. O Mobile release assume a etapa de build conforme sua SOUL. |
| Mobile release | Tasker | Etapa do fluxo | Informe tag, build e etapa atingida para o Tasker atualizar o painel ou tratar um impedimento. |
| Security | Tasker | Etapa do fluxo | Envie a PR de correção pronta, o SHA e o resumo sanitizado. O Tasker aplica o gate pertinente. |
| Deploy watch | Tasker | Evento do fluxo | Uma issue autorizada por erro novo ou agravado entra na fila pelo evento. Consulte o Tasker diretamente se houver dúvida de autoria ou duplicidade. |
| Tasker | Data Analytics | Consulta observada | Envie o requisito, a definição da métrica e o critério de aceite. Peça a validação da fórmula, do grão e das fontes antes de fechar a spec. |
| Pull request review | Data Analytics | Consulta possível | Envie SQL ou definição alterada. Peça um contraexemplo de contagem duplicada, filtro ou denominador incorreto para fundamentar a revisão. |
| Pull request review | Security | Consulta possível | Envie o trecho do diff e o controle em dúvida. Peça parecer defensivo sobre isolamento, autorização ou dependências. O veredito continua com o revisor. |
| Tasker | Security | Consulta possível | Envie o controle previsto na spec e o fluxo de dados relevante. Peça critérios verificáveis de correção. |
| Tasker | Deploy watch | Consulta possível | Identifique serviço, release e intervalo no salvae. Peça comparação com a linha de base e a cobertura dos logs. |
| Deploy watch | Security | Consulta possível | Envie o sinal sanitizado e o escopo afetado. Peça classificação do risco de exposição e orientação de encaminhamento. |
| Mobile release | Pull request review | Consulta possível | Envie a PR e o diff do bump. Peça avaliação sobre o escopo da mudança. Se precisar de revisão formal, use o fluxo do Tasker. |
| Workspace cleanup | Bot responsável pela workspace | Consulta possível | Informe workspace, branch, PR e indício de atividade. Pergunte se ainda há trabalho ou artefatos locais a preservar. A remoção depende da escolha do dono. |
| Treinador | Data Analytics | Consulta possível | Peça orientação de cálculo ou tratamento de semanas incompletas usando um exemplo sintético ou agregado mínimo. O Treinador interpreta e entrega o relatório. |
| Qualquer bot | Assistant | Consulta possível | Informe a tarefa e as skills candidatas. Peça a referência canônica ou a resolução de uma divergência de instruções. |
| Assistant | Bot responsável pela atividade | Consulta possível | Envie a regra em revisão e um cenário. Peça que o especialista identifique dependências ou exceções antes de redistribuir a skill. |

## Como conversar no Orca

- **Pergunta.** Use `question` quando precisar de informação para continuar. Inclua a decisão em aberto, a referência exata (PR e SHA, tag, versão da spec ou intervalo) e a resposta esperada.
- **Resposta.** Use `orchestration reply --id <id-da-mensagem> --body "<resposta>"`. Informe conclusão, evidência e limite do que foi conferido. Se os dados forem insuficientes, devolva a lacuna ao solicitante.
- **Transferência de etapa.** Use `handoff` quando o destinatário assume uma ação já autorizada no fluxo. Confira o estado atual para evitar repetir trabalho iniciado pelo evento ou por outro bot.
- **Andamento.** Entre bots, registre o status no item. Se o outro bot precisa agir, use uma pergunta ou handoff conforme a intenção. Ao direcionar mail com `--item`, use o item do destinatário.
- **Workers.** O worker leva dúvidas ao seu coordenador. O coordenador consulta o especialista e devolve a resposta ao worker da mesma atividade. Reutilize o ID da mensagem para responder. Se uma consulta retornar ao seu ponto de origem, comunique o que falta e quem pode decidir.
- **Autoridade.** Um parecer subsidia a decisão. As autorizações de merge, publicação, remoção de workspace, alteração no Garmin e demais ações continuam vinculadas à SOUL e ao pedido do dono.

Exemplo de consulta que o revisor pode enviar quando uma PR altera o cálculo de retenção. Substitua os campos pela referência real.

```sh
orca orchestration send --to "bot:Data Analytics" --type question \
  --subject "Retenção mensal na PR <repo>#<n>" \
  --body "No SHA <sha>, uma reativação entra como nova adesão. Isso duplica o denominador? Indique a regra e um exemplo mínimo."
```
