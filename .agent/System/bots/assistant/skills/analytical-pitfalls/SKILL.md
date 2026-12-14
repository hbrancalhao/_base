---
name: analytical-pitfalls
description: Check an analysis for bias, Simpson’s paradox, denominator shifts, censoring, and other pitfalls.
  Use before treating a pattern, comparison, or metric change as a finding.
---

# Analytical pitfalls

Um resultado só vira conclusão depois de passar por esta lista. Para cada armadilha: o sintoma, o teste concreto e o que fazer.

## When to use
- Antes de entregar qualquer número com interpretação causal ou comparativa.
- Quando o resultado é surpreendente, grande demais ou "confirma exatamente o que esperávamos".
- Ao revisar análise de terceiros (combine com `validate-data` e `analysis-qa-checklist`).

## Process
Percorra a tabela. Marque cada linha como OK / RISCO / N/A e registre o teste feito. Qualquer RISCO não resolvido vira ressalva explícita na entrega.

| # | Armadilha | Sintoma | Teste | Correção |
|---|---|---|---|---|
| 1 | **Twyman's law** | Efeito grande, inesperado, "interessante" | Assuma bug primeiro: refaça a contagem por outro caminho (outra tabela, outro filtro, contagem bruta) | Só aceite após reprodução independente |
| 2 | **Simpson's paradox** | Agregado mostra A > B, mas segmentos mostram B > A (ou somem) | Quebre pela variável de mix mais provável (canal, plano, região, device, coorte) e compare sinal agregado x por segmento | Reporte por segmento ou padronize o mix (pesos fixos) |
| 3 | **Mix shift** | Métrica geral mudou sem nenhum segmento mudar | Decomponha: Δtotal = Σ(Δtaxa_seg × peso_antigo) + Σ(Δpeso_seg × taxa_nova) | Separe "efeito taxa" de "efeito composição" |
| 4 | **Denominator drift** | Taxa subiu porque o denominador encolheu/mudou definição | Plote numerador e denominador separadamente; confira mudanças de tracking/definição na janela | Fixe a definição do denominador; reporte ambos |
| 5 | **Survivorship bias** | Análise só de quem "sobreviveu" (clientes ativos, deals ganhos, apps instalados) | Pergunte: quem saiu da base antes do corte? Compare com a população de entrada | Analise a coorte de entrada completa (intention-to-treat) |
| 6 | **Selection bias / self-selection** | Usuários que adotaram a feature retêm mais | Usuários que adotam são diferentes antes de adotar? Compare métricas pré-adoção | Não afirme causalidade; use `causal-inference` |
| 7 | **Regression to the mean** | Grupo escolhido por valor extremo "melhora" sozinho após intervenção | O grupo foi selecionado por estar no extremo? Existe grupo extremo sem intervenção para comparar? | Grupo de controle também selecionado pelo extremo |
| 8 | **Collider bias** | Correlação aparece ao filtrar/condicionar por uma variável causada pelas duas | A variável de filtro é consequência de X e de Y? (ex.: analisar só candidatos contratados) | Não condicione em colliders; desenhe o DAG |
| 9 | **Confounding** | X e Y andam juntos por uma causa comum (sazonalidade, tamanho da conta, marketing) | Liste causas comuns plausíveis; estratifique ou controle por elas | Ajuste, estratifique ou rebaixe para "associação" |
| 10 | **Multiple comparisons / p-hacking** | Testou 20 segmentos/métricas e um deu p<0,05 | Conte quantas comparações foram feitas no total, não só as reportadas | Bonferroni/Holm ou BH (FDR); declare segmentos antes |
| 11 | **Peeking** | Teste parado quando "ficou significativo" | O tamanho de amostra/duração foi fixado antes? | Horizonte fixo ou teste sequencial (mSPRT, group sequential) |
| 12 | **Base rate neglect** | "Modelo acerta 95%" em evento com 1% de prevalência | Compare com baseline ingênuo (sempre prever a classe majoritária) | Reporte precision/recall, lift sobre baseline |
| 13 | **Small numbers / variance** | Ranking de lojas/vendedores dominado pelos menores | Plote métrica x tamanho da amostra (funnel plot) | Intervalos de confiança, shrinkage/empirical Bayes, mínimo de n |
| 14 | **Look-ahead / leakage** | Feature ou filtro usa informação do futuro | Cada coluna estava disponível no momento da decisão? | Corte temporal rigoroso (point-in-time) |
| 15 | **Goodhart's law** | Métrica melhorou mas o negócio não | Existe guardrail? A métrica pode ser "jogada"? | Pareie com contra-métrica (`metric-design`) |
| 16 | **Ecological fallacy** | Conclusão individual tirada de dado agregado | A unidade da conclusão é a unidade do dado? | Desça para o grão individual ou limite a conclusão |
| 17 | **Correlation ≠ causation em séries temporais** | Duas séries com tendência correlacionam forte | Correlacione as diferenças (Δ), não os níveis | Detrend; teste causal apropriado |
| 18 | **Censoring / truncamento** | Coortes recentes parecem piores (ainda não tiveram tempo) | Todas as coortes tiveram a mesma janela de observação? | Compare em idade igual (D30 para todas) ou survival analysis |
| 19 | **Duplicatas e fan-out de JOIN** | Soma maior que o esperado após join | `COUNT(*)` vs `COUNT(DISTINCT key)` antes e depois do join | Agregue antes de juntar; deduplicação explícita |
| 20 | **Fuso horário e corte de dia** | Pico/vale na virada de dia; totais diferentes entre fontes | Qual timezone cada fonte usa? Dia parcial incluído? | Padronize timezone; exclua períodos incompletos |

## Inputs the skill needs
- A afirmação/conclusão a ser testada e os dados (ou a query) que a sustentam.
- Como a população foi selecionada e a janela temporal.

## Output
- Tabela das 20 linhas com status e evidência do teste.
- Lista de ressalvas que precisam aparecer na entrega.
- Rebaixamento explícito da linguagem quando necessário ("causou" → "está associado a").

## Fontes
- Kohavi, Tang & Xu, *Trustworthy Online Controlled Experiments* (Twyman's law, SRM, peeking).
- van Smeden, "Regression to the mean" e collider bias, PRiMER 2022.
- Geckoboard, Data fallacies.
