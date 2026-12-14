---
name: analytics-router
description: Roteie pedidos de dados ao workflow certo e dimensione a validação. Use para perguntas de SQL,
  métricas, experimentos, dados de apps, dashboards e finanças.
---

# Roteamento de análise de dados

Classifique o pedido pela decisão que precisa apoiar, pelo dado disponível e pela profundidade necessária. Para uma consulta simples, entregue o número com definição, período e origem. Para conclusões ou decisões, valide primeiro amostra, grão e janelas.

| Pedido | Primeira referência |
|---|---|
| Dados de app e dashboard implementável | [app-data-insights](../app-data-insights/SKILL.md), depois métrica e dashboard conforme a entrega |
| SQL ou diagnóstico de números | `write-query`, `sql-queries` e `query-validation`; use `metric-reconciliation` se fontes divergirem |
| Dados novos ou qualidade | `data-analyst` para perfil, `explore-data` para explorar e `data-quality-audit` para validar regras conhecidas |
| Mudança em indicador, retenção ou conversão | `root-cause-investigation`, `cohort-analysis`, `funnel-analysis`, `segmentation-analysis` ou `time-series-analysis` |
| A/B, tamanho de amostra ou inferência | `data-scientist` para dimensionar ou testar A/B, `statistical-analyst` para inferência e `causal-inference` para identificação |
| KPI, dashboard e visualização | `metric-design` para definição, `dashboard-specification` para o contrato, `build-dashboard` para protótipo HTML e `data-visualization` para gráfico |
| Finanças | [finance-data-analyst](../finance-data-analyst/SKILL.md) para escolher o método e o pacote |
| Relatório, gráfico ou narrativa | `data-storytelling` para evidência e números, `executive-summary-generator` para síntese e `methodology-explainer` para explicar o método |

Use `stakeholder-requirements-gathering` ou `analysis-planning` quando uma dúvida de escopo puder mudar a análise. Para entregas interpretativas, confira `analytical-pitfalls` e `analysis-qa-checklist`. Valide diferença com tamanho de efeito e incerteza quando aplicável. Registre as premissas que mudam a conclusão. Use o `number_checker.py` de `data-storytelling` quando houver resultados estruturados para comparar com o texto.

Para usar o Python do bot, perfil de dados ou acesso de leitura opcional ao banco, abra [execução no Data Analytics](references/execucao.md).
