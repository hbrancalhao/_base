---
name: finance-data-analyst
description: Analise dados financeiros com contexto brasileiro. Use para DRE, balanço, caixa, orçamento, conciliação,
  unit economics, avaliação e fechamento.
---

# Finance data analyst

Ponto de entrada para qualquer pergunta com dinheiro no meio. Lê-se junto com `analytics-router` (portões de qualidade) e `analytical-pitfalls`.

## When to use
- Resultado do mês/trimestre: "por que a margem caiu?", "explica o desvio vs orçamento".
- Planejamento: orçamento, forecast, cenários, sensibilidade.
- Saúde financeira: liquidez, endividamento, capital de giro, geração de caixa.
- SaaS/assinatura: ARR, retenção de receita, eficiência de crescimento.
- Crédito/empréstimo/consignado: performance de carteira, inadimplência, provisão.
- Fechamento e controles: conciliação, roll-forward, provisões (accruals), flux.
- Valuation e retorno: DCF, múltiplos, TIR/MOIC.

## Process

### 1. Fixe as convenções ANTES de calcular (fonte nº 1 de erro em finanças)
- **Regime**: competência (DRE) ou caixa (DFC)? Nunca misture no mesmo número.
- **Moeda e câmbio**: moeda funcional; taxa média do período para resultado, taxa de fechamento para balanço; reporte também em moeda constante.
- **Sinal**: crédito negativo ou positivo? Despesa vem com sinal? Padronize antes de somar.
- **Período**: mês contábil x calendário, ano fiscal, período fechado ou ainda aberto (lançamentos pendentes), reapresentações (restatement).
- **Bruto x líquido**: receita bruta → deduções (impostos sobre venda, devoluções, abatimentos) → receita líquida.
- **Valores nominais x reais**: deflacionar por IPCA quando comparar anos.
- **Nível de detalhe (grão)**: lançamento contábil, conta contábil (plano de contas), centro de custo, contrato.

### 2. Roteie pela pergunta
| Pergunta | Faça | Skill instalada para executar |
|---|---|---|
| Desvio vs orçamento/período anterior | Flux por linha acima da materialidade + bridge PVM (`references/patterns.md` §1–2) | `variance-commentary` |
| Previsão / rolling forecast | Modelo por drivers + backtest com MAPE/WAPE (§3) | `time-series-analysis`, `statistical-analyst` |
| Cenários / sensibilidade | Tabela de sensibilidade em 2 eixos + tornado (§4) | `returns-analysis` (padrão de tabela) |
| Saúde financeira da empresa | Indicadores (`references/formulas.md` §1–5) com tendência de 3+ períodos e comparação com o setor | `3-statement-model` |
| Capital de giro e caixa | PMR, PME, PMP, ciclo financeiro, NCG, FCO/EBITDA (§3 de formulas) | — |
| SaaS / assinatura | ARR bridge (novo, expansão, contração, churn), NRR/GRR por coorte (§6 de formulas, §5 de patterns) | `unit-economics`, `cohort-analysis`, `business-metrics-calculator` |
| Carteira de crédito | Vintage, roll rate, matriz de transição, perda esperada (§7 de formulas, §6 de patterns) | `cohort-analysis` |
| Conciliação / divergência | Match por chave, classificar diferença (timing, valor, faltando) (§7 de patterns) | `gl-recon`, `break-trace`, `metric-reconciliation` |
| Fechamento | Roll-forward, accruals, flux | `roll-forward`, `accrual-schedule`, `variance-commentary` |
| Valuation | DCF (FCFF, WACC, perpetuidade) + múltiplos | `dcf-model`, `comps-analysis` |
| Planilha recebida | Limpeza + auditoria de fórmulas | `clean-data-xls`, `audit-xls` |
| SQL sobre razão contábil/ERP | Padrões de `references/patterns.md` §8 | `write-query`, `sql-queries` |

### 3. Checagens obrigatórias antes de entregar
1. **Fecha?** Ativo = Passivo + PL; débitos = créditos; saldo inicial + movimentação = saldo final; soma das partes = total reportado.
2. **Bate com a fonte oficial?** O total confere com o balancete/DRE publicado (diferença zero ou explicada).
3. **Bridge fecha?** Os componentes somam exatamente o Δ total (resíduo explícito, nunca escondido).
4. **Explicação, não repetição**: comentário diz *por quê* (driver), não *quanto* ("Cloud +R$1,2M por reserva de GPU do lançamento de maio", não "Cloud subiu 18%").
5. **Sazonalidade e base**: compare com o mesmo mês do ano anterior (YoY) além do mês anterior (MoM); cuidado com base pequena.
6. **Não recorrentes**: separe eventos únicos (ajustado vs reportado) e diga o que foi ajustado.
7. **Materialidade**: só comente o que passa do limite (ex.: ≥ 5% da linha ou valor mínimo fixo, o que for maior) + linhas sempre comentadas (receita, folha, caixa).
8. Rode `analytical-pitfalls` (mix shift e denominador são clássicos em margem e inadimplência).

## Inputs the skill needs
- Pergunta, período, entidade/escopo, moeda.
- Dados: balancete/razão, DRE/BP/DFC, orçamento, base de contratos ou transações.
- Materialidade e convenções da empresa (se houver).

## Output
- Número(s) com a convenção explícita (regime, moeda, período, bruto/líquido).
- Bridge ou tabela de flux que fecha no total.
- Comentário de drivers, riscos e recomendação (What / So What / Now What).

## References
- `references/glossary.md` — glossário PT/EN (contabilidade, FP&A, tesouraria, crédito, SaaS, valuation, mercado).
- `references/formulas.md` — fórmulas e leitura de cada indicador.
- `references/patterns.md` — padrões analíticos (PVM, forecast, cenários, ARR bridge, vintage/roll rate, conciliação, SQL financeiro, armadilhas).

## Fontes
FP&A: AFP (financialprofessionals.org), Coursera/IBM FP&A Modeling, Workday, NetSuite, Umbrex FP&A Handbook, CFI. SaaS: David Sacks (Craft), Stripe, Klipfolio. Crédito: IMF Technical Note 2026, EBA IFRS 9 report, ESRB WP 92, EY IFRS 9 impairment. Brasil: CPC (Pronunciamentos 00, 03, 26, 47, 48), material didático UFRJ/GESEL, iDinheiro, Serasa Experian. Skills oficiais: github.com/anthropics/financial-services.
