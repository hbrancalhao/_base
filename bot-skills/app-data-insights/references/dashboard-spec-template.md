# Template — especificação de dashboard para implementador

## Dashboard: <nome>
- **Público e decisão**: quem usa, que decisão toma com ele, com que frequência.
- **App / banco / escopo**: <app>, <postgres|mysql>, filtrado por <tenant>.
- **Atualização**: tempo real | refresh a cada N min (view materializada / tabela de resumo).

### Filtros globais
| Filtro | Tipo | Default | Observação |
|---|---|---|---|
| Período | intervalo de datas (America/Sao_Paulo) | últimos 30 dias | corte por `<coluna>` |

### Painel N: <título em forma de resposta, ex.: "Receita líquida por mês">
- **Pergunta**: …
- **Métrica**: <nome> (ficha: fórmula, grão, exclusões)
- **Visual**: <KPI card | linha | barras | tabela | funil | heatmap de coorte> — por quê.
- **Drill-down**: …
- **Estados**: vazio = "…"; erro; carregando (skeleton).
- **SQL de referência** (<dialeto>):
```sql
-- …
```
- **Contrato de API**:
```ts
// GET /api/<app>/analytics/<recurso>?from=YYYY-MM-DD&to=YYYY-MM-DD&<filtros>
export interface <Nome>Response {
  period: { from: string; to: string; timezone: 'America/Sao_Paulo' };
  series: Array<{ bucket: string; valueCents: number }>;
  total: { valueCents: number; previousValueCents: number | null };
  generatedAt: string; // ISO; diz ao usuário quão fresco é o número
}
```
- **Aceite**: com o fixture <x>, o painel mostra <y>; o total bate com `<query de conferência>`.

### Consistência
- Métricas repetidas em mais de um painel usam o mesmo endpoint/view.
- Totais do dashboard batem com a query de conferência (diferença zero ou explicada).
