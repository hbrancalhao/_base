---
id: SPEC_WORK_XXXX
task_id: WORK-XXXX
type: bug | enhancement | feature
status: pending | in_progress | done | blocked
created: YYYY-MM-DD
source_prd: DEV_PRD_WORK_XXXX.md
branch: feat/WORK-XXXX-nome
base: <branch base da linha do tipo da tarefa em "Base das PRs", perfil do projeto §3>
---

# SPEC: WORK-XXXX [Título]

## Objetivo

[1-2 frases do que precisa ser feito.]

**Motivo:** [por que a mudança existe, em 1-2 frases. Quem implementa generaliza a partir do motivo nos casos que a spec não cobre.]
**Resultado esperado:** [o que passa a ser observável quando a spec estiver pronta.]

## Escopo

- **Dentro:** as ações de "Acoes Sequenciais" e os testes de "Testes Obrigatorios".
- **Fora de escopo:** [lista explícita de arquivos, refatorações, documentação e testes que esta spec não cobre]. Não acrescente arquivos, testes nem documentação além do listado.

## Quando seguir e quando parar

Siga as ações em ordem até o fim, sem pedir confirmação a cada passo. Pare e relate apenas se:

- [um arquivo ou assinatura citada na spec não existe]
- [a ação exige alterar algo fora do escopo]
- [o teste ou comando de aceite continua falhando por causa que a spec não explica, depois das 3 tentativas de correção do protocolo de validação do `implementer`]
- [a ação é destrutiva ou irreversível]

Terminou e conferiu os critérios de aceite: faça o commit e pare e relate, sem marcar `status: done`; o `done` entra depois dos gates do fluxo, por quem os roda. Não faça trabalho extra.

## Pre-condicoes

- Branch: `feat/WORK-XXXX-nome` (`fix/` para bug, `refactor/` ou `chore/` conforme o caso; a partir da base definida no frontmatter)
- Libs existentes que serão usadas:
  - `libs/scope/data-access` — facade, repository
  - `libs/scope/domain` — interfaces, enums
- Referências verificadas: todo caminho e toda assinatura citados abaixo vêm de arquivo aberto, com `caminho:linha` quando houver trecho de referência.

## Acoes Sequenciais

### 1. [Ação - ex: Criar interface no domain]

**Arquivo**: `libs/scope/domain/src/lib/interfaces/nome.interface.ts`
**Operacao**: criar
**Conteudo esperado**:
```typescript
// Exemplo de assinatura/estrutura esperada
export interface INome {
  id: string;
  campo: tipo;
}
```
O `*.dto.ts` com decorators de `class-validator` vai em `data-source` (`src/lib/dtos/` ou, por módulo, `src/lib/<módulo>/dtos/`, a que o projeto usa) ou em `domain/src/lib/dtos/`, conforme "Local dos DTOs com class-validator" do `project_profile.md` (sem registro, o que predomina no código); faz `implements` da interface do domain e só o backend o importa; o frontend consome só interfaces (regra 1 de `base_rules.md`).

### 2. [Ação - ex: Estender facade no data-access]

**Arquivo**: `libs/scope/data-access/src/lib/facades/nome.facade.ts`
**Operacao**: modificar
**Mudanca**: Adicionar método `novoMetodo()` que [descrição precisa]
**Referencia**: Seguir o padrão do método `metodoExistente()` no mesmo arquivo (`caminho:linha`)

### 3. [Ação - ex: Criar componente na feature]

**Arquivo**: `libs/scope/feature-nome/src/lib/components/nome/nome.component.ts`
**Operacao**: criar
**Padrao**: Componente standalone (padrão do Angular; sem `standalone: true`) com signals, `inject()` da facade, `@if`/`@for`
**Template**: PrimeNG (`p-table`, `p-button`; campos de texto com `<input pInputText>`)
**data-testid**: `nome-component`, `nome-table`, `nome-button-action`

### 4. [Ação - ex: Registrar rota]

**Arquivo**: `libs/scope/feature-nome/src/lib/nome.routes.ts`
**Operacao**: criar
**Padrao**: Lazy-loaded route

### 5. [Ação - ex: Atualizar barrel export]

**Arquivo**: `libs/scope/feature-nome/src/index.ts`
**Operacao**: modificar
**Mudanca**: Exportar `NOME_ROUTES`

---

## Arquivos a Criar

| # | Path | Tipo | Padrao a Seguir |
|---|------|------|-----------------|
| 1 | `libs/scope/domain/src/lib/interfaces/nome.interface.ts` | Interface | Interface pura, sem Angular |
| 2 | `libs/scope/feature-nome/src/lib/components/nome.component.ts` | Component | Standalone + signals + PrimeNG |
| 3 | `libs/scope/feature-nome/src/lib/nome.routes.ts` | Routes | Lazy-loaded |

## Arquivos a Modificar

| # | Path | Mudanca | Secao/Linha |
|---|------|---------|-------------|
| 1 | `libs/scope/data-access/src/lib/facades/nome.facade.ts` | Adicionar método X | Após o método Y |
| 2 | `libs/scope/feature-nome/src/index.ts` | Exportar rota | exports |

## Testes Obrigatorios

| # | Arquivo de Teste | O que Testar |
|---|------------------|--------------|
| 1 | `nome.facade.spec.ts` | método novo: caminho feliz + erro |
| 2 | `nome.component.spec.ts` | renderização dos estados: loading, empty, data, error |

## Criterios de Aceite

Cada critério é um comando com resultado esperado. No relato final, cite a saída de cada comando (resumo e a linha que prova o resultado), não apenas "passou".

| # | Comando | Resultado esperado |
|---|---------|--------------------|
| 1 | `npx nx affected -t test --base=origin/[base]` | todos os testes passam, incluindo os N novos |
| 2 | `npx nx affected -t lint --base=origin/[base]` | sem erros |
| 3 | `npx nx affected -t build --base=origin/[base] --exclude=<excluídos do perfil §2>` | build concluído nos projetos que têm o alvo `build` (lib sem `build` não entra, ao contrário de `nx build <projeto>`, que falha) |

## Validacao

```bash
npx nx affected -t lint test --base=origin/[base]
# + comando de "Checagem de tipos (afetado)" do project_profile.md §2, se houver
npx nx affected -t build --base=origin/[base] --exclude=<excluídos do perfil §2, sem --exclude se "nenhum">
```

## Definition of Done

- [ ] Todos os arquivos criados/modificados conforme listado
- [ ] Testes unitários escritos e passando (>80% de cobertura)
- [ ] `npx nx affected -t lint --base=origin/[base]` passando
- [ ] `npx nx affected -t test --base=origin/[base]` passando
- [ ] Comando de "Checagem de tipos (afetado)" do perfil §2 passando, se houver
- [ ] `npx nx affected -t build --base=origin/[base] --exclude=<excluídos do perfil §2>` passando
- [ ] Commit seguindo a convenção: `feat(scope): WORK-XXXX descrição`
- [ ] Nenhum `throw new Error('TODO')` no codigo

---

**Ao concluir**: depois dos gates do fluxo, quem os roda atualiza o campo `status` no frontmatter para `done` e faz o commit dessa mudança só se a spec for versionada (`git check-ignore -q <spec>`: saída 0 = ignorada); se for ignorada, basta atualizar o arquivo. Nunca `git add -f`.
**Se bloqueado**: atualize para `blocked` e adicione uma seção `## Bloqueio` com a descrição.
