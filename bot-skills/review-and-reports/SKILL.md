---
name: review-and-reports
description: Estruture uma revisão, uma explicação técnica, um relatório executivo ou um ADR com evidências.
  Use quando o entregável precisar de um formato reutilizável.
---

# Revisão de código e relatórios

Escolha o formato pelo objetivo; não misture dois numa saída só.

| Objetivo | Formato | Seção |
|----------|---------|-------|
| Aprovar ou barrar um PR | Review pass/fail | 1 |
| Entender um trecho (estático) | Explicação markdown | 2 |
| Entender o que acontece no tempo | Trace T+n | 3 |
| Saúde de uma lib/scope | Audit com 3 sub-agentes | 4 |
| Consolidar achados para decisão | Relatório executivo | 5 |
| Escolher entre N opções | Comparativo | 6 |
| Registrar decisão tomada | ADR | 7 |
| Explicar visualmente/compartilhar | HTML autocontido | `explain-html.md` |

Regras transversais: veredito na primeira linha; toda afirmação não trivial com `arquivo:linha` ou log; não invente (marque `?` ou "não verificado"); não infle severidade nem score; ninguém recomenda sem priorizar.

## 1. Review de PR
**Processo:** ler o diff inteiro antes de escrever → ler o entorno de cada mudança relevante (chamadores, testes, efeitos indiretos) → rodar `nx lint`/`affected` quando possível → aplicar o checklist.

Checklist (reporte só o que falha ou merece atenção):
- **Comportamento:** default novo, branch removido, erro diferente, ordenação, contrato de API/wire format.
- **Bordas:** vazio, nulo, segunda chamada, retry, timeout, concorrência, entrada grande.
- **Risco:** migrations, deletes, permissões/guards, código de startup, estado compartilhado, segredos, `console.log` em prod, validação no boundary do backend.
- **Padrões do projeto** (o padrão compartilhado abaixo, salvo regra local): ≤ 5 instruções/método, ≤ 3 parâmetros; standalone, signals, `input()/output()`, `@if/@for`, `inject()`; PrimeNG componente + `#template`; surface tokens; facade; boundaries Nx; `index.ts` só público; `class-validator` só no backend.
- **Testes:** cada branch novo ou bug corrigido tem um teste que falharia sem a mudança; mocks completos; `data-testid`; cobertura ≥ 80% no diff.
- **Sobras:** código comentado, TODO escondendo lacuna, logging de debug.

```markdown
**Veredito: APROVAR | MUDANÇAS NECESSÁRIAS | BLOQUEAR** — <motivo em 1 frase>

## ❌ Bloqueantes (N)
- `arquivo:linha` — problema → impacto. **Fix:** <trecho mínimo>
## ⚠️ Atenção (N)
- `arquivo:linha` — ...
## 🧪 Testes faltando
- <cenário> em `arquivo.spec.ts`
## ✅ OK
- <critérios relevantes que passaram, 1 linha>
```

## 2. Explicação de código (markdown)
1. **TL;DR** (≤ 3 bullets) · 2. **Responsabilidades** · 3. **Walkthrough** com `arquivo:linha` · 4. **Dependências** (o que injeta / quem injeta) · 5. **Pontos de atenção** · 6. **Como testar** (esqueleto).
Referencie, não cole o arquivo inteiro. Diagramas em texto com `→`.

## 3. Trace de execução
Entrada: entry point, trigger, até onde ir.
```
T+0  arquivo:linha  evento inicial
T+1  arquivo:linha  → chama X(args)         🌐 HTTP
T+2  arquivo:linha  → signal Y = ...        💾 storage
T+N  arquivo:linha  estado final            🧭 nav
```
Por passo: estado de signals/streams, side effects, onde o async suspende, pontos de falha. Marque `⚡ paralelo` e `🔀 race possível`. Passo desconhecido = `?`.

## 4. Audit de arquitetura
Três sub-agentes **em paralelo**, cada um ≤ 1500 tokens, sem duplicar findings:
- **Boundaries** (arch-validator): tags, imports diretos vs barrel, `index.ts`.
- **Qualidade** (code-reviewer): clean code, Angular moderno, tamanho de função.
- **Performance** (performance-auditor): N+1, subscriptions sem unsubscribe, leaks, `computed` com side effect.

Síntese: score honesto por eixo (Arquitetura, Qualidade, Performance, Geral X/10) → 🔴 críticos / 🟡 atenção / 🟢 OK com `arquivo:linha` + fix → plano de remediação ordenado.

## 5. Relatório executivo
```markdown
# <Título> — <YYYY-MM-DD>
## Sumário (≤ 100 palavras, lido em 30 s): veredito + número-chave
## Achados: 🔴 Críticos (N) · 🟡 Atenção (N) · 🟢 OK
## Detalhe por categoria: achado + evidência + impacto + recomendação
## Plano de ação
| # | Ação | Esforço S/M/L | Impacto A/M/B | Owner |
## Métricas (antes/depois quando houver)
## Anexos: comandos rodados, versões
```

## 6. Comparativo (research)
Entrada: pergunta de decisão, opções, critérios priorizados, por que importa no stack do projeto.
Saída: matriz (✅/⚠️/❌ + nota) → 3–5 prós/contras por opção → tradeoffs cruzados ("A ganha em X, perde em Y") → **uma** recomendação ligada aos critérios + quando NÃO usar → POC mínima e riscos a validar.
Use docs oficiais com URL e data; valide pelo menos 1 critério crítico antes de recomendar.

## 7. ADR
Título = verbo + objeto ("Adotar signals em vez de BehaviorSubject"). Seções: Status/Data/Decisores/Tags · Contexto (1–3 parágrafos) · Decisão em voz ativa · Alternativas descartadas com motivo · Consequências positivas, **negativas** e neutras · Reversibilidade (custo, pontos de não retorno) · Links (PR, issue, doc).
Escreva para um dev que vai ler em 6 meses; razões reais, não retrofitadas.

## Onde salvar (quando o repo tem `.agent/Plans/`)
| Artefato | Caminho |
|----------|---------|
| ADR | `.agent/Plans/adrs/NNNN_titulo-kebab.md` (sequencial) |
| Relatório | `.agent/Plans/reports/YYYY-MM-DD_tipo_escopo.md` |
| Explicação HTML | `.agent/Plans/explained/YYYY-MM-DD_topico-kebab.html` |
| Learning path | `.agent/Plans/learning/YYYY-MM-DD_topico_aluno.md` |

Bot sem permissão de escrita no repo: entregue no chat e indique o caminho sugerido. Para compartilhar fora do terminal, publique como Artifact.
