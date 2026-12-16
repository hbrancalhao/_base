---
id: DEV_PRD_WORK_XXXX
task_id: WORK-XXXX
status: aguardando-review
type: bug | enhancement | feature
priority: P2
complexity: M
created: YYYY-MM-DD
modules: []
---

# WORK-XXXX: [Título da Task]

---

## Contexto

[Descrição clara do que acontece hoje, qual o problema ou qual a oportunidade.
Para bugs: comportamento atual vs esperado.
Para enhancements: o que existe hoje e o que precisa melhorar.
Para features: por que essa feature é necessária agora.

Termine com o motivo e o resultado esperado em 1-2 frases. A spec e a implementação herdam esse motivo, e quem implementa decide melhor com ele.]

---

## Analise do Agente

### Classificacao

| Aspecto | Detalhe |
|---------|---------|
| Tipo | bug / enhancement / feature |
| Root cause (se bug) | [descrição da causa raiz, com evidência `caminho:linha`] |
| Modulos relacionados | [lista de mod_*.md consultados] |
| Arquivos-chave | [arquivos mais relevantes, cada um aberto e citado como `caminho:linha`] |

### Artefatos Existentes

| Artefato | Modulo | Tipo | Acao Recomendada |
|----------|--------|------|------------------|
| [nome] | [modulo] | facade / service / component / interface | reutilizar / estender / nenhuma |

### Gaps Identificados (a criar)

| Artefato | Tipo | Localizacao Sugerida | Justificativa |
|----------|------|---------------------|---------------|
| [nome] | facade / service / component / interface | `libs/scope/lib/path` | [por que criar] |

### Conflitos Potenciais

| Artefato / Regra | Modulo | Descricao do Conflito |
|------------------|--------|-----------------------|
| [nome] | [modulo] | [descricao] |

_(Se nenhum conflito: "Nenhum conflito identificado.")_

Caminhos, nomes e assinaturas desta seção vêm de arquivos abertos durante a análise. O que não foi verificado vai marcado como "não verificado".

---

## Decisoes Tomadas

| # | Decisao | Rationale | Alternativa Descartada |
|---|---------|-----------|------------------------|
| 1 | [o que foi decidido] | [por que essa escolha] | [o que não foi escolhido e por quê] |
| 2 | [decisao] | [rationale] | [alternativa] |

---

## Estrategia de Implementacao

### Etapa 1: [Nome da etapa]
- **O que**: [descrição objetiva]
- **Onde**: `libs/scope/lib/path`
- **Tipo de mudanca**: criar / modificar / deletar
- **Impacto**: [arquivos afetados]

### Etapa 2: [Nome da etapa]
- **O que**: [descrição]
- **Onde**: `libs/scope/lib/path`
- **Tipo de mudanca**: criar / modificar / deletar
- **Impacto**: [arquivos afetados]

### Etapa 3: [Nome da etapa]
...

---

## Fora de Escopo

[O que esta PRD deliberadamente não cobre: arquivos, refatorações, testes e documentação que ninguém pediu. A spec herda esta lista; quem implementa não acrescenta nada fora dela.]

---

## Criterios de Aceite

Cada critério é um comando com resultado esperado. O relato da implementação cita a saída, não apenas "passou".

| # | Comando | Resultado esperado |
|---|---------|--------------------|
| 1 | `pnpm nx test <projeto>` | [ex.: todos os testes passam, incluindo os novos] |
| 2 | [comando] | [resultado observável] |

---

## Riscos

| Risco | Probabilidade | Impacto | Mitigacao |
|-------|:------------:|:-------:|-----------|
| [descrição do risco] | baixa / media / alta | baixo / medio / alto | [como mitigar] |

---

## Checklist de Aprovacao

Revise cada item antes de aprovar esta PRD:

- [ ] A análise do contexto está correta e o motivo está claro
- [ ] Os artefatos reutilizáveis estão corretos (nada foi ignorado)
- [ ] Os gaps identificados fazem sentido (nada desnecessário)
- [ ] A estratégia de implementação é viável
- [ ] As decisões tomadas são razoáveis
- [ ] O escopo e o "Fora de Escopo" estão certos
- [ ] Os critérios de aceite são verificáveis (comando e resultado)
- [ ] Os riscos estão cobertos
- [ ] Pronta para gerar spec

---

**Instruções para o reviewer:**

1. Leia cada seção com atenção
2. Se algo estiver errado, mude o status para `revisao-necessaria` e adicione comentários inline
3. Se tudo estiver certo, mude o status para `aprovado`
4. Após a aprovação, execute `/spec` para gerar a spec executável
