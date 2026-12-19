<!-- Bloco reutilizável: regras inegociáveis do projeto -->

## Regras Críticas (NUNCA QUEBRE)

### Contexto do projeto

- O que varia por projeto vem de `.agent/System/project_profile.md` do repositório atendido (template: `project_profile.template.md`)
- NUNCA aplicar regra, branch, ambiente ou regra de negócio de outro repositório
- Campo vazio não autoriza merge, release, migration nem mudança em produção: pergunte
- QA e review comparam com `origin/[base]` (`git diff origin/[base]...HEAD`), nunca a base com ela mesma; o lead integra numa branch de sprint criada de `origin/[base]` e nunca mescla na base (a base só recebe PR)

### Menor mudança completa (ver `.agent/System/token_efficiency.md`)

- Antes de escrever: precisa existir? já existe no código? framework/plataforma resolve? dependência instalada resolve? Só então escreva o mínimo, dentro da arquitetura
- Sem abstração, opção, config ou código "para depois" que ninguém pediu; nunca adicione dependência por poucas linhas
- Completo na mudança: atualize chamadores, testes, fixtures e exports afetados
- NUNCA cortar: validação em fronteira de confiança, tratamento de erro contra perda de dados, segurança, acessibilidade, estados de UI
- Termine com 1–2 linhas: o que não foi feito/verificado e o risco

### Navegação barata

- Se `graphify-out/graph.json` existe: `graphify def|explain --all|importers|outline` antes de `grep` amplo; DI (`inject()`) aparece em `explain`, não em `callers`
- Leia trechos (`offset`/`limit`), não arquivos inteiros; saída integral de comando só com `rtk bypass`

### TypeScript

- Max 5 statements / função, max 3 parâmetros
- Strict mode, nomes auto-documentados
- Sem comentários óbvios (ver `.agent/System/typescript_clean_code.md`)

### Angular

- Standalone components (NO NgModules)
- Signals (NO BehaviorSubject)
- `input()` / `output()` (NO decoradores)
- `@if` / `@for` / `@switch` (NO `*ngIf`/`*ngFor`)
- `inject()` (NO constructor injection)

### PrimeNG
- Componentes: `p-button`, `p-select`, `p-date-picker`, `p-table`
- Campos de texto são diretivas sobre o elemento nativo: `<input pInputText>` e `<textarea pTextarea>` (não existem `p-inputtext`, `p-inputtextarea` nem `p-textarea`)
- Templates: `#header`, `#body` (NO `pTemplate=`)
- NUNCA: `pButton`, `pDropdown`, `pCalendar` (diretivas); `pTemplate` e `styleClass` em componente de host (use `#nome` e `class`)

### Styling

- Surface tokens: `surface-0`..`surface-950`
- Dark mode: prefixo `dark:`
- NUNCA: `gray-*`, `slate-*`, cores hardcoded, inline styles

### Validação (FE)

- NUNCA usar `class-validator` / `class-transformer` no frontend
- DTOs com validators só o backend importa; local em código novo: `data-source` (`dtos/` ou `<módulo>/dtos/`, a que o projeto usa) ou `domain/src/lib/dtos/`, o registrado em "Local dos DTOs com class-validator" do `project_profile.md`, senão o que predomina no código; o DTO faz `implements` da interface do domain
