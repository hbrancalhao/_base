<!--
TEMPLATE para criar novos prompts neste repositório.
Princípios: menor conjunto de tokens de alto sinal (context_engineering_principles.md).
Fonte das orientações de escrita: Prompting best practices e as páginas por modelo (Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2) em platform.claude.com, conferidas em 2026-12-16.
-->

# [NOME DO PROMPT] - [Categoria]

> **Quando usar:** [1 frase descrevendo o caso ideal]
> **Categoria:** Two-way / Code Review / Design / Reports
> **Tempo estimado:** [curto < 5min | médio 5-30min | longo > 30min]

---

## Contexto Mínimo (load just-in-time)

<!-- Cite só o que for relevante para esta tarefa. NÃO copie todos os arquivos. -->

- @`.agent/Prompts/_context/tech_stack.md`
- @`.agent/Prompts/_context/critical_rules.md`
- @`.agent/Prompts/_context/output_format.md`
- [Documento específico da tarefa, se houver]

---

## Variáveis de Input

| Variável | Tipo | Descrição |
|----------|------|-----------|
| `[VAR_1]` | string | [o que preencher] |
| `[VAR_2]` | path | [caminho de arquivo] |

---

## Prompt

Estrutura sugerida para o texto do prompt (dentro do bloco abaixo):

1. Documentos e dados longos no começo, cada um em `<document>` com `<source>`; o pedido no fim.
2. Papel e **motivo**: diga por que a tarefa existe e o resultado esperado. O modelo generaliza a partir do motivo; regra sem motivo vira lista de proibições frágil.
3. Instruções em frases positivas (o que fazer), sem maiúsculas de ênfase. Passos numerados só quando a ordem importa; onde o modelo decide melhor sozinho, descreva o objetivo e não o passo a passo.
4. Escopo explícito: o que fica **fora** (testes, documentação e arquivos que ninguém pediu) e quando parar. Diga que o trabalho segue até o fim e liste o que exige parada (ação destrutiva, informação que só o usuário tem).
5. Verificação com evidência: critério de aceite como comando e resultado esperado; o relato cita a saída, não só "passou". Caminhos e assinaturas citados vêm de arquivo aberto, com `caminho:linha`.
6. Marcações XML (`<instructions>`, `<context>`, `<input>`) quando o prompt mistura instrução, contexto e entrada.
7. Não peça que o modelo escreva o próprio raciocínio na resposta: o pedido pode ser recusado (categoria `reasoning_extraction`). Peça a conclusão e a evidência.

````markdown
[COLE O PROMPT AQUI — pronto para usar com variáveis preenchidas]
````

---

## Output Esperado

[Descrever estrutura do output: seções, formato, exemplos]

---

## Sub-Agentes (se aplicável)

<!-- Só em trabalho paralelo ou que precise de contexto isolado. Tarefa pequena segue direto, sem subagente. -->

| Sub-agente | Tarefa | Retorno (max ~1500 tokens) |
|------------|--------|----------------------------|
| explorer | mapear arquivos relevantes | lista de paths + 1 linha cada |
| debugger | causa raiz | hipótese + evidência |

---

## Anti-padrões

- ❌ [coisa específica a evitar neste tipo de prompt]
- ❌ [outra]
- ❌ Regra sem motivo, ênfase em maiúsculas e ordem "não faça X" sem dizer o que fazer
- ❌ Pedir o raciocínio por escrito na resposta

---

## Exemplo Preenchido

<!-- De 3 a 5 exemplos variados quando o formato importa; cada um em <example>, o conjunto em <examples>. -->

````markdown
[Exemplo real com variáveis substituídas]
````
