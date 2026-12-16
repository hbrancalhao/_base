# Nx Affected Analysis

Analise e execute ações nos projetos afetados pelas mudanças recentes.

## Contexto
Argumento: **$ARGUMENTS** (lint | test | build | all | graph)

## Comandos por Ação

### lint
```bash
npx nx affected -t lint --base=HEAD~1
```

### test
```bash
npx nx affected -t test --base=HEAD~1
```

### build
```bash
npx nx affected -t build --base=HEAD~1
```

### all
```bash
npx nx affected -t lint test build --base=HEAD~1
```

### graph
```bash
npx nx show projects --affected --base=HEAD~1
npx nx graph --focus=[projeto] --print   # uma vez para cada projeto da lista
```

O `nx graph` com `--affected` imprime o grafo inteiro do workspace, não só os afetados; por isso a lista vem de `nx show projects --affected` e o grafo é focado projeto a projeto.

## Processo
1. Identifique a ação solicitada ($ARGUMENTS)
2. Execute o comando Nx correspondente
3. Reporte resultados de forma clara
4. Se houver falhas, liste os projetos e arquivos problemáticos

## Se nenhum argumento for passado
Execute `npx nx show projects --affected --base=HEAD~1` para listar projetos afetados (`nx affected` sem `-t` falha).
