# Fórmulas e leitura dos indicadores

Regra geral: indicador isolado não diz nada. Sempre (a) tendência de 3+ períodos, (b) comparação com pares do setor, (c) leitura conjunta com os relacionados. Faixas de referência abaixo são heurísticas de mercado e variam por setor e estágio — use como alerta, não como veredito.

Saldos de balanço em indicadores de giro/retorno: use **média** (inicial + final)/2 do período, não o saldo final.

## 1. Rentabilidade e margens
| Indicador | Fórmula | Leitura |
|---|---|---|
| Margem bruta | Lucro bruto / Receita líquida | Poder de preço e eficiência de produção |
| Margem EBITDA | EBITDA / Receita líquida | Geração operacional antes de D&A; compare pós e pré IFRS 16 com cuidado |
| Margem operacional (EBIT) | EBIT / Receita líquida | — |
| Margem líquida | Lucro líquido / Receita líquida | Afetada por estrutura de capital e impostos |
| Margem de contribuição | (Receita − custos e despesas variáveis) / Receita | Base para ponto de equilíbrio |
| Ponto de equilíbrio (R$) | Custos fixos / Margem de contribuição % | — |
| Grau de alavancagem operacional | %Δ EBIT / %Δ Receita | > 1: custos fixos amplificam |
| ROE | Lucro líquido / PL médio | Decomposição DuPont abaixo |
| ROA | Lucro líquido / Ativo total médio | — |
| ROIC | NOPAT / Capital investido médio (PL + dívida líquida, ou NCG + ativo fixo) | Comparar com WACC |
| DuPont | ROE = Margem líquida × Giro do ativo (Receita/Ativo) × Alavancagem (Ativo/PL) | Diz *de onde* vem o ROE |
| EBITDA | EBIT + Depreciação + Amortização | Não é caixa |
| NOPAT | EBIT × (1 − t) | — |

## 2. Liquidez
| Indicador | Fórmula | Leitura |
|---|---|---|
| Liquidez corrente | Ativo circulante / Passivo circulante | > 1 confortável em geral; varejo opera menor |
| Liquidez seca | (AC − Estoques) / PC | Sem depender de vender estoque |
| Liquidez imediata | Caixa e equivalentes / PC | — |
| Liquidez geral | (AC + Realizável LP) / (PC + Exigível LP) | — |

## 3. Atividade, capital de giro e caixa
| Indicador | Fórmula | Leitura |
|---|---|---|
| PMR / DSO | Contas a receber médio / Receita bruta × dias do período | Use receita bruta (com impostos) se o contas a receber inclui impostos |
| PME / DIO | Estoque médio / CPV × dias | — |
| PMP / DPO | Fornecedores médio / Compras (ou CPV) × dias | — |
| Ciclo operacional | PME + PMR | — |
| Ciclo financeiro (CCC) | PME + PMR − PMP | Dias que a empresa financia a operação; menor é melhor |
| NCG | (Clientes + Estoques + outros ativos operacionais) − (Fornecedores + outros passivos operacionais) | Δ NCG consome/gera caixa |
| Giro do ativo | Receita / Ativo médio | — |
| FCO | Lucro líquido + não-caixa (D&A, provisões) − Δ NCG | Método indireto |
| Conversão de caixa | FCO / EBITDA | < 60–70% persistente: lucro não vira caixa |
| FCFF | EBIT × (1 − t) + D&A − Capex − Δ NCG | Base do DCF |
| FCFE | FCFF − juros × (1 − t) + Δ dívida líquida | — |
| Burn líquido | Saídas de caixa − entradas de caixa (mês) | — |
| Runway (meses) | Caixa / Burn líquido mensal | — |

## 4. Endividamento e solvência
| Indicador | Fórmula | Leitura |
|---|---|---|
| Dívida líquida | Empréstimos e financiamentos (CP + LP) [+ arrendamentos, se política] − Caixa e aplicações | Declarar se inclui arrendamento e risco sacado |
| Dívida líquida / EBITDA | — | Covenant típico ≤ 2,5–3,5x |
| Cobertura de juros | EBIT (ou EBITDA) / Despesa de juros | < 1,5x: alerta |
| Endividamento geral | Passivo total / Ativo total | — |
| Participação de capital de terceiros | Passivo total / PL | — |
| Composição do endividamento | Dívida CP / Dívida total | Concentração no curto prazo = risco de refinanciamento |
| Imobilização do PL | Ativo não circulante (imobilizado + intangível + investimentos) / PL | — |

## 5. Crescimento e retorno de investimento
| Indicador | Fórmula |
|---|---|
| Variação % | (Atual − Anterior) / |Anterior| (cuidado com base negativa ou zero: reporte em valor) |
| CAGR | (Final / Inicial)^(1/anos) − 1 |
| VPL | Σ FCₜ / (1 + r)ᵗ − Investimento inicial |
| TIR | r tal que VPL = 0 (pode ter múltiplas TIRs se o fluxo troca de sinal mais de uma vez) |
| Payback descontado | Período em que o FC descontado acumulado fica ≥ 0 |
| MOIC | Valor total recebido / Capital investido |
| Taxa real (Fisher) | (1 + nominal) / (1 + inflação) − 1 |
| Equivalência de taxas | (1 + i_mês)^12 − 1 = i_ano |
| Juros compostos | VF = VP × (1 + i)ⁿ |
| Parcela (Price/PMT) | PMT = VP × i / (1 − (1 + i)^−n) |
| SAC | Amortização constante = VP / n; juros sobre saldo |

## 6. Valuation
| Indicador | Fórmula |
|---|---|
| WACC | E/(D+E) × Ke + D/(D+E) × Kd × (1 − t) |
| Ke (CAPM) | Rf + β × ERP [+ risco-país] |
| β alavancado (Hamada) | βu × (1 + (1 − t) × D/E) |
| Valor terminal (Gordon) | FCFFₙ₊₁ / (WACC − g); g ≤ crescimento nominal de longo prazo da economia |
| EV | Market cap + Dívida líquida + Minoritários − Investimentos não operacionais |
| Equity value | EV − Dívida líquida ± ajustes |
| Checagem de sanidade | Valor terminal > ~75% do EV = premissa de perpetuidade dominando; múltiplo implícito do TV coerente com pares |

## 7. SaaS e unit economics
| Indicador | Fórmula | Referência comum |
|---|---|---|
| ARR | MRR × 12 (só recorrente contratado) | — |
| Net new ARR | Novo + Expansão − Contração − Churn | — |
| NRR (12m) | ARR hoje da coorte ativa há 12m / ARR dessa coorte há 12m | > 100% bom; > 120% excelente (enterprise) |
| GRR (12m) | (ARR inicial − contração − churn) / ARR inicial | ≤ 100% por definição; > 90% forte |
| Logo churn mensal | Clientes perdidos / Clientes no início | — |
| CAC | Despesa S&M do período / Novos clientes | Declarar se é blended ou só pago |
| CAC payback (meses) | CAC / (ARPA mensal × Margem bruta %) | < 12 forte; > 24 alerta |
| LTV | ARPA × Margem bruta % / Churn (mesma periodicidade) | Limite de vida (ex.: 5 anos) para churn muito baixo |
| LTV/CAC | — | ≥ 3 |
| Magic number | Net new ARR do trimestre / S&M do trimestre anterior | > 1 eficiente; < 0,5 rever GTM. (Não confundir com LTV/CAC) |
| Burn multiple | Burn líquido / Net new ARR | < 1 excelente; 1–2 bom; > 2 alerta |
| Rule of 40 | Crescimento de receita % + Margem (EBITDA ou FCF) % | ≥ 40 |
| Quick ratio SaaS | (Novo + Expansão) / (Contração + Churn) | > 4 saudável |

## 8. Crédito
| Indicador | Fórmula | Leitura |
|---|---|---|
| Over N | Saldo com atraso > N dias / Carteira total | Use carteira ativa da mesma data; cuidado com carteira em crescimento (denominador infla e mascara) |
| Over N por safra | Saldo da safra com atraso > N no mês de vida k / Valor originado da safra | Compare safras na **mesma idade** (MOB, months on book) |
| FPD | Contratos sem pagamento da 1ª parcela / Contratos com 1ª parcela vencida | Proxy de fraude/originação |
| Roll rate (b → b+1) | Saldo na faixa b+1 em t+1 / Saldo na faixa b em t | Encadear rolls estima perda futura |
| Perda via roll rates | Π roll rates da faixa atual até baixa | Base de provisão por matriz |
| Cure rate | Saldo que voltou para "em dia" / Saldo em atraso no início | — |
| NCO | (Baixas − Recuperações) / Carteira média, anualizado | — |
| EL | PD × LGD × EAD | Por contrato ou segmento |
| LGD | 1 − Recuperação descontada / EAD | — |
| Cobertura de provisão | Provisão / Carteira 90+ | < 100%: provisão pode estar curta |
| Gini | 2 × AUC − 1 | Poder de discriminação do score |
| KS | max |F_bons(s) − F_maus(s)| | — |
| PSI | Σ (Atual% − Esperado%) × ln(Atual% / Esperado%) | < 0,1 estável; 0,1–0,25 atenção; > 0,25 mudou |

## 9. Risco de mercado e carteira
| Indicador | Fórmula |
|---|---|
| Retorno log | ln(Pₜ / Pₜ₋₁) |
| Volatilidade anual | σ_diária × √252 |
| Sharpe | (Retorno − Rf) / σ (mesma periodicidade, anualizar ambos) |
| Sortino | (Retorno − Rf) / σ_negativa |
| Max drawdown | min(Pₜ / max(P₀..ₜ) − 1) |
| VaR histórico (95%) | 5º percentil da distribuição de P&L |
| CVaR / ES | Média das perdas além do VaR |
