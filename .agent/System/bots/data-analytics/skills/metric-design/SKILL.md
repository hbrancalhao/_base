---
name: metric-design
description: Defina métricas de produto, árvores de métricas, North Star ou guardrails. Use para explicitar
  grão, fórmula, população, janela, fonte e validação de um indicador.
---

# Metric design

## When to use
- Definir North Star ou KPIs de um time/produto.
- Escolher métrica primária + guardrails de um experimento.
- Auditar uma métrica existente que gera discussão ou foi "jogada".
- Para formalizar em YAML/dbt depois de desenhada: `semantic-model-builder`. Para validar definições: `business-intelligence` (metric_validator.py).

## Process

### 1. Comece pela decisão, não pelo dado
- Que decisão essa métrica vai mudar? Quem age quando ela se move? Se ninguém age, não é KPI — é curiosidade.

### 2. Monte a árvore
- **North Star**: captura o valor entregue ao cliente e antecede receita (ex.: "pedidos entregues no prazo/semana", não "receita").
- **Decomposição**: 3–5 drivers diretos (L1), cada um quebrado em inputs acionáveis (L2/L3).
- **Algébrica** quando a relação é identidade (Receita = Usuários × Conversão × Ticket) → permite decompor variação exatamente.
- **Probabilística/hipótese** quando a relação é causal suposta (NPS → retenção) → marque como hipótese e valide com dados.
- Mapeie níveis a públicos: executivo (NS + L1), time (L2), operação diária (L3).

### 3. Guardrails e contra-métricas (Goodhart)
Para cada métrica que um time otimiza, pergunte "como eu bateria essa meta piorando o negócio?" e adicione a métrica que pega isso:
| Otimizado | Jeito de jogar | Guardrail |
|---|---|---|
| Conversão | Descontos agressivos | Margem / ticket médio |
| Tempo de atendimento | Encerrar tickets cedo | Taxa de reabertura, CSAT |
| Engajamento | Notificações em excesso | Opt-out, churn |
| Leads gerados | Leads ruins | Lead→cliente, CAC |
| Velocidade de deploy | Menos testes | Change failure rate |
Guardrails de experimento sempre incluem: latência/performance, erros, receita, SRM.

### 4. Definição operacional (sem ela, a métrica não existe)
Preencha para cada métrica:
- **Nome** e **pergunta que responde**
- **Fórmula** exata: numerador, denominador, unidade
- **Grão e população**: quem entra, quem é excluído (teste, interno, bots, reembolsos)
- **Janela e timezone**: período, data de referência (evento x competência), fuso
- **Atribuição** (se houver): qual evento/canal recebe crédito
- **Fonte** (tabela/campo) e **owner**
- **Direção desejada**, meta e **frequência de revisão**
- **Casos de borda**: divisão por zero, nulos, cancelamentos, moeda

### 5. Teste de qualidade
| Critério | Pergunta |
|---|---|
| Acionável | Um time consegue movê-la em semanas? |
| Sensível | Ela se move com mudanças reais (poder estatístico para um experimento)? |
| Robusta | Ela não se move com ruído, bugs de tracking ou sazonalidade trivial? |
| Não jogável | Existe guardrail para cada forma de gaming? |
| Entendível | Alguém fora do time explica em uma frase? |
| Leading | Antecede o resultado de negócio que importa? (verifique a correlação temporal) |
| Razão bem definida | Se é razão, a unidade de análise bate com a de randomização? (delta method em `causal-inference`) |

### 6. Decompor variação de métrica algébrica
Para Y = A × B: ΔY ≈ ΔA·B₀ + A₀·ΔB + ΔA·ΔB (reporte o termo de interação). Para métricas ponderadas por segmento, separe efeito taxa x efeito mix (`analytical-pitfalls` #3).

## Inputs the skill needs
- Objetivo do negócio/produto e a decisão que a métrica apoia.
- Métricas existentes e onde moram (tabelas/dashboards).

## Output
- Árvore de métricas (NS → L1 → L2) com tipo de ligação (algébrica/hipótese).
- Ficha de definição operacional por métrica.
- Guardrails pareados e resultado do teste de qualidade com riscos.

## Fontes
- Mixpanel: metric trees 101, best practices, North Star vs KPI tree.
- Kohavi et al. (guardrails e OEC em experimentos).
