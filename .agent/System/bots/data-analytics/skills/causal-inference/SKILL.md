---
name: causal-inference
description: Avalie se uma mudança causou um efeito. Use para experimentos com desvios de desenho ou estudos
  observacionais, incluindo DiD, séries interrompidas e outras estratégias de identificação.
---

# Causal inference para analistas

## When to use
- "O lançamento X aumentou Y?" sem grupo de controle randomizado.
- Rollout por região/data, mudança de preço, campanha, política.
- Experimento com variância alta (CUPED) ou desbalanceado pré-tratamento.
- Para A/B randomizado normal, use um relatório com métrica, efeito, intervalo e checagens de desenho / `data-scientist` (hypothesis_tester) e a seção "Experimentos" abaixo.

## Process

### 1. Desenhe o problema antes de escolher o método
- Unidade (usuário, loja, cidade), tratamento, outcome, momento do tratamento.
- Quem decidiu quem foi tratado? (aleatório, regra com limiar, escolha própria, gestão) → define o método.
- Desenhe o DAG mínimo: confounders (causam tratamento e outcome) e colliders (causados por ambos — NÃO controlar).

### 2. Árvore de decisão
| Situação | Método | Premissa crítica | Checagem obrigatória |
|---|---|---|---|
| Randomização real | A/B (diferença de médias) + **CUPED** para variância | Randomização íntegra | SRM (qui-quadrado), A/A, balanceamento pré-período |
| Tratados e não tratados, dados antes e depois | **Difference-in-differences** | Tendências paralelas | Plotar pré-período; event study com leads ≈ 0; placebo com data falsa |
| Rollout escalonado (datas diferentes) | DiD **staggered** (Callaway-Sant'Anna, Sun-Abraham) | Paralelas + sem antecipação | Não usar TWFE clássico: já-tratados não são controle limpo |
| Poucas unidades tratadas (1 cidade, 1 país, < ~100) | **Synthetic control** | Combinação de controles replica o pré-período | Fit no pré (RMSPE); placebo em cada controle (inference por permutação) |
| Uma única série, intervenção em data conhecida | **Interrupted time series** / BSTS (CausalImpact) | Nada mais mudou na data; sazonalidade modelada | Série de controle não afetada; teste com datas falsas |
| Tratamento atribuído por limiar (score ≥ 700, gasto ≥ R$500) | **Regression discontinuity** | Ninguém manipula o score perto do corte | Densidade no corte (McCrary); covariáveis contínuas no corte; bandwidths alternativos |
| Existe variável que afeta só a adoção, não o outcome | **Instrumental variables** | Exclusão + relevância (F > 10) | Argumentar exclusão por escrito; first stage forte |
| Só dados observacionais, confounders medidos | **Matching / propensity score / IPW / doubly robust** | Sem confounder não observado; overlap | Balance pós-matching (SMD < 0,1); análise de sensibilidade (E-value) |

### 3. Experimentos: armadilhas obrigatórias (Kohavi)
- **SRM**: p < 0,001 no qui-quadrado da divisão → não leia o resultado.
- **Peeking**: decidir com horizonte fixo pré-calculado ou usar teste sequencial (always-valid / mSPRT / group sequential).
- **Novelty/primacy**: plote o efeito por dia de exposição; efeito decaindo = novidade.
- **Métricas de razão** (receita por sessão, CTR) com unidade de randomização ≠ unidade de análise: variância via **delta method** ou bootstrap por usuário; nunca t-test ingênuo em sessões.
- **Interferência/rede** (marketplace, social): randomize por cluster (cidade, tempo — switchback).
- **CUPED**: Y_cuped = Y − θ(X_pre − mean(X_pre)), θ = cov(Y, X_pre)/var(X_pre). Reduz variância na proporção de corr². DiD é o caso particular θ = 1.
- **Múltiplas métricas/segmentos**: defina primária + guardrails antes; corrija o resto (Holm/BH).

### 4. Reporte
- Estimativa + intervalo, premissa principal e a evidência de que ela vale, resultado dos placebos.
- Linguagem: "efeito estimado de X, sob a premissa Y" — nunca "comprovado".
- Rode `analytical-pitfalls` no resultado.

## Inputs the skill needs
- Unidade, tratamento, outcome, data(s) do tratamento, como os tratados foram escolhidos.
- Painel (unidade × período) com pré-período suficiente (idealmente ≥ 2× o pós para DiD/SC).

## Output
- Método escolhido com justificativa pela árvore.
- Estimativa, IC, checagens de premissa e placebos.
- Ressalvas e o que invalidaria a conclusão.

## Ferramentas
- Python: `statsmodels` (OLS/DiD com erros clusterizados), `linearmodels` (IV, painel), `differences` / `csdid` (staggered), `pysyncon` (synthetic control), `tfcausalimpact`, `rdrobust`, `DoWhy`/`EconML`.
- SQL: CUPED e DiD 2×2 cabem em SQL puro (médias por grupo × período).

## Fontes
- AMA, "Causal inference with quasi-experimental data" (DiD, staggered, synthetic control < 100 unidades).
- Uber Engineering, "Causal inference at Uber" (CUPED, DiD como caso de CUPED).
- Kohavi, Tang & Xu, *Trustworthy Online Controlled Experiments*; Kohavi et al., "Five Puzzling Outcomes Explained" (KDD 2012).
