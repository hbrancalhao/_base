# Padrões analíticos de finanças

## 1. Flux / variance analysis (fechamento e BvA)
1. Monte a tabela: linha | Atual | Anterior | Orçado | Δ vs anterior (R$, %) | Δ vs orçado (R$, %) | F/U | Driver.
2. Sinalize por materialidade (|Δ| ≥ max(x% da linha, piso em R$)) + lista "sempre comentar" (receita, folha, caixa).
3. Para cada linha sinalizada, abra a atividade embaixo: origem do lançamento, fornecedor, centro de custo, headcount, volume × taxa.
4. Classifique a causa: **volume**, **preço/taxa**, **mix**, **câmbio**, **timing** (antecipou/atrasou — reverte depois), **não recorrente**, **reclassificação** (mudou de conta, total intacto), **erro**.
5. Driver não claro → "driver não identificado — escalar para controladoria". Nunca invente.
6. Feche com 3–5 frases sobre os maiores movimentos.

## 2. Bridge preço-volume-mix-câmbio (PVM)
Notação: segmento i, quantidade Q, preço P, mix wᵢ = Qᵢ/ΣQ. Índices 0 = base (orçado ou anterior), 1 = atual.

- **Receita**: ΔR = R₁ − R₀
- **Efeito volume** = (ΣQ₁ − ΣQ₀) × P̄₀, onde P̄₀ = R₀ / ΣQ₀ (preço médio da base)
- **Efeito mix** = ΣQ₁ × Σ (wᵢ₁ − wᵢ₀) × Pᵢ₀
- **Efeito preço** = Σ Qᵢ₁ × (Pᵢ₁ − Pᵢ₀) (em moeda constante)
- **Efeito câmbio** = R₁ − R₁ convertida pelo câmbio da base
- Checagem: volume + mix + preço + câmbio = ΔR (resíduo zero; se a ordem dos efeitos mudar, os valores mudam — declare a ordem usada).
- Margem: mesmo raciocínio com margem unitária no lugar de preço; acrescente **efeito custo**.
- Custos: **orçamento flexível** separa volume (orçado × volume real − orçado) de eficiência (real − orçado flexível).

```sql
-- PVM por produto (base = orçado, atual = realizado), moeda constante
WITH b AS (SELECT produto, SUM(qtd) q0, SUM(receita) r0 FROM orcado WHERE periodo = :p GROUP BY 1),
     a AS (SELECT produto, SUM(qtd) q1, SUM(receita_moeda_const) r1 FROM realizado WHERE periodo = :p GROUP BY 1),
     j AS (SELECT COALESCE(a.produto,b.produto) produto, COALESCE(q0,0) q0, COALESCE(r0,0) r0, COALESCE(q1,0) q1, COALESCE(r1,0) r1 FROM a FULL JOIN b USING (produto)),
     t AS (SELECT SUM(q0) tq0, SUM(q1) tq1, SUM(r0) tr0 FROM j)
SELECT
  SUM(j.r1) - SUM(j.r0)                                                     AS delta_total,
  (t.tq1 - t.tq0) * t.tr0 / NULLIF(t.tq0,0)                                 AS efeito_volume,
  t.tq1 * SUM((j.q1/NULLIF(t.tq1,0) - j.q0/NULLIF(t.tq0,0)) * j.r0/NULLIF(j.q0,0)) AS efeito_mix,
  SUM(j.q1 * (j.r1/NULLIF(j.q1,0) - j.r0/NULLIF(j.q0,0)))                   AS efeito_preco
FROM j CROSS JOIN t GROUP BY t.tq0, t.tq1, t.tr0;
-- Produtos novos (q0 = 0) ou descontinuados (q1 = 0) não têm preço base/atual:
-- trate-os como linha separada "novos/descontinuados" e não deixe o NULLIF zerar silenciosamente.
```

## 3. Forecast
- **Por drivers** (preferido em FP&A): receita = clientes × ARPA; folha = HC × custo médio × encargos (no Brasil, encargos + 13º + férias + 1/3 ≈ 1,7–2,0× o salário nominal, conforme regime); custos variáveis como % da receita.
- **Estatístico** (base): sazonal ingênuo (mesmo mês do ano anterior × crescimento) como baseline mínimo; ETS/Prophet/ARIMA só se baterem o baseline no backtest.
- **Backtest**: forecast feito com dados até t, comparado ao realizado de t+1..t+h; janelas móveis (rolling origin).
- **Métricas**: WAPE = Σ|real − prev| / Σ|real| (prefira a MAPE, que explode com valores pequenos); **viés** = Σ(prev − real)/Σ real (sistematicamente otimista?).
- **Rolling forecast**: horizonte fixo (12–18 meses) que avança todo mês; reprevisão incorpora o realizado.
- Sempre publicar intervalo (P10/P50/P90) ou cenários, não só um ponto.

## 4. Cenários e sensibilidade
- Cenários com premissas **coerentes entre si** (recessão: volume ↓, inadimplência ↑, juros ↑ juntos), não "tudo −10%".
- Tabela de sensibilidade 2D: duas premissas mais relevantes nos eixos, resultado nas células; marque o caso base.
- Tornado: varie cada premissa entre P10 e P90 mantendo as outras no base; ordene pelo impacto.
- Break-even da premissa: "a partir de que churn o projeto tem VPL < 0?" — mais útil que três cenários.

## 5. ARR bridge e retenção (SaaS)
```sql
-- MRR por cliente/mês já calculado em mrr(cliente_id, mes, mrr)
WITH m AS (
  SELECT cliente_id, mes, mrr,
         LAG(mrr) OVER (PARTITION BY cliente_id ORDER BY mes) AS mrr_ant
  FROM mrr_completo   -- precisa ter linha com mrr = 0 nos meses sem receita (senão churn some)
)
SELECT mes,
  SUM(CASE WHEN COALESCE(mrr_ant,0) = 0 AND mrr > 0 THEN mrr END)              AS novo,      -- inclui reativação: separe se tiver histórico
  SUM(CASE WHEN mrr_ant > 0 AND mrr > mrr_ant THEN mrr - mrr_ant END)          AS expansao,
  SUM(CASE WHEN mrr_ant > 0 AND mrr > 0 AND mrr < mrr_ant THEN mrr - mrr_ant END) AS contracao,
  SUM(CASE WHEN mrr_ant > 0 AND mrr = 0 THEN -mrr_ant END)                     AS churn
FROM m GROUP BY mes ORDER BY mes;
```
- Valide: MRR inicial + novo + expansão + contração + churn = MRR final, mês a mês.
- NRR/GRR por coorte de início; reporte também logo retention.
- Cuidado: descontos temporários, upgrades pro-rata e mudança de moeda geram "expansão/contração" falsa; trate preço em moeda constante.

## 6. Carteira de crédito
**Vintage (safra)**
```sql
-- saldo_mensal(contrato_id, data_ref, saldo, dias_atraso); contratos(contrato_id, data_originacao, valor_originado)
-- PostgreSQL. Denominador calculado à parte para evitar fan-out do join contrato × mês.
WITH origem AS (
  SELECT DATE_TRUNC('month', data_originacao) AS safra, SUM(valor_originado) AS originado
  FROM contratos GROUP BY 1
),
atraso AS (
  SELECT DATE_TRUNC('month', c.data_originacao) AS safra,
         ((EXTRACT(YEAR FROM s.data_ref) - EXTRACT(YEAR FROM c.data_originacao)) * 12
          + EXTRACT(MONTH FROM s.data_ref) - EXTRACT(MONTH FROM c.data_originacao))::int AS mob,
         SUM(CASE WHEN s.dias_atraso > 30 THEN s.saldo ELSE 0 END) AS saldo_over30
  FROM contratos c JOIN saldo_mensal s USING (contrato_id)
  GROUP BY 1, 2
)
SELECT a.safra, a.mob, a.saldo_over30 / NULLIF(o.originado, 0) AS over30_sobre_originado
FROM atraso a JOIN origem o USING (safra)
ORDER BY a.safra, a.mob;
```
- Leia como curvas: eixo X = MOB, uma linha por safra. Safra nova acima das antigas na mesma idade = deterioração de originação.
- Nunca compare safras em idades diferentes (censura — `analytical-pitfalls` #18).

**Roll rate e matriz de transição**
- Faixas: 0 (em dia), 1–30, 31–60, 61–90, 91–180, >180/baixa, quitado.
- Matriz: linhas = faixa em t, colunas = faixa em t+1, valores = % do saldo. Diagonal = permaneceu; acima = piorou; coluna "em dia" = cura.
- Perda projetada ≈ produto dos rolls até a baixa; base para provisão por matriz.
- Pré-pagamento e portabilidade (consignado) saem da carteira sem ser perda — trate como estado próprio, senão o roll fica otimista.

**Indicadores de carteira em crescimento**: Over 90 sobre a carteira total cai artificialmente quando a originação acelera (denominador cresce antes do atraso aparecer). Use métricas por safra ou "lagged" (atraso de hoje ÷ carteira de N meses atrás).

## 7. Conciliação
1. Defina a chave (ID da transação, contrato, data + valor + contraparte) e a tolerância (centavos, câmbio).
2. FULL OUTER JOIN entre as fontes; classifique cada linha: **casada**, **diferença de valor**, **só em A**, **só em B**, **duplicada**.
3. Classifique as diferenças: **timing** (lançado em outro período — reverte), **câmbio**, **arredondamento**, **classificação** (conta diferente), **faltando** (lançamento não feito), **erro**.
4. Total conciliado: saldo A − saldo B = Σ diferenças classificadas (resíduo zero).
5. Envelhecimento (aging) das pendências; pendência antiga = risco real.

## 8. SQL sobre razão contábil (GL)
- Partidas dobradas: Σ débitos = Σ créditos por lançamento — teste isso primeiro.
- Saldo de conta: natureza devedora (ativo, despesa) = débito − crédito; credora (passivo, PL, receita) = crédito − débito. Padronize o sinal na camada de apresentação.
- Contas de resultado (DRE) **zeram** no encerramento do exercício; contas patrimoniais acumulam. Saldo de BP em uma data = soma acumulada desde o início; DRE do período = soma do período.
- Hierarquia do plano de contas: use a tabela de mapeamento conta → linha da DRE/BP; nunca hardcode prefixo de conta sem conferir.
- Câmbio: tabela de taxas por dia/mês e tipo (média, fechamento); junte por data e moeda, não por "última taxa disponível" sem limite.
- Períodos abertos: filtre por status de fechamento ou marque o número como preliminar.
- Lançamentos de estorno/reversão: confira se já estão líquidos ou se é preciso pareá-los.

## 9. Armadilhas específicas de finanças
| Armadilha | Como pega | Correção |
|---|---|---|
| Misturar competência e caixa | "Receita" do financeiro ≠ da contabilidade | Declarar regime; conciliar as duas |
| Bookings ≠ billings ≠ receita | Crescimento parece maior/menor | Escolher a métrica certa para a pergunta |
| EBITDA como caixa | Empresa "lucrativa" sem caixa | FCO/EBITDA e Δ NCG |
| IFRS 16 | EBITDA salta em 2019 sem mudança operacional | Comparar pré e pós com ajuste; dívida com/sem arrendamento |
| Câmbio | Crescimento em BRL é só desvalorização | Moeda constante |
| Inflação | Crescimento nominal com queda real | Deflacionar (IPCA) |
| Não recorrentes | Margem "ajustada" sempre melhor | Listar ajustes e mostrar reportado ao lado |
| Sazonalidade | MoM alarmante em mês sazonal | YoY e LTM |
| Média de saldo | Indicador de giro com saldo final distorce | Saldo médio |
| Run-rate anualizado | Mês forte × 12 | LTM ou média de 3 meses |
| Base negativa/zero | Variação % sem sentido | Reportar Δ em valor |
| Carteira crescendo | Inadimplência cai sem melhorar | Safra / lagged |
| Período aberto | Número muda depois | Marcar preliminar; versão de fechamento |
| Sinal invertido | Despesa somada como receita | Padronizar natureza da conta |
| Fan-out de join (contratos × parcelas × pagamentos) | Saldo/originação inflados | Agregar antes de juntar |
| Reclassificação | Linha explode, total não muda | Olhar o total do grupo antes de comentar a linha |
