---
name: design-prototypes
description: Transforme uma referência visual em proposta de tela ou handoff UX para Angular e PrimeNG. Use
  para design system, componentes, páginas e critérios de aceite de interface.
---

# Design e protótipos (Angular + PrimeNG + Tailwind)

Pipeline em 4 etapas; cada uma consome a saída da anterior. Pule etapas só se o artefato já existir no repo (procure `theme.ts`, `ds-*`, styleguide antes de criar). Um `theme.ts` com `brandPalette` apontando para `{neutral.*}` é placeholder sem tema: não conta como design system existente.

| Etapa | Entrada | Saída |
|-------|---------|-------|
| 1. Design system | screenshot/descrição | tokens, `theme.ts` (preset), estilos globais, styleguide |
| 2. Componente | screenshot de componente | wrapper `ds-*` + showcase |
| 3. Página | screenshot/Figma da tela | page smart + seções dumb + rotas + facade |
| 4. Handoff | briefing UX | PRD de dev pronta para `/plan` |

Consulte o `DESIGN.md` da aplicação e, se ausente, o do `_base`. Use `.agent/Prompts/03_design_prototypes/` para os handoffs e referências de UI.

## Regras que valem para todas as etapas
- **Consulte a documentação sob demanda** (MCP PrimeNG, `angular-cli` `search_documentation`) em vez de supor API ou colar docs no contexto.
- **Figma:** se vier só o link, peça um screenshot da tela antes de começar.
- **PrimeNG:** prefira componentes — `p-button`, input de texto via diretiva `pInputText` (não existe `p-inputtext`), textarea via `pTextarea`, `p-select` (não `p-dropdown`), `p-date-picker` (não `p-calendar`), `p-table`, `p-dialog`, `p-drawer`. Templates `#header/#body/#footer`, nunca `pTemplate`. Ícone em input: `p-iconfield` + `p-inputicon`. `styleClass` só em `p-button`; no resto, `class`.
- **Cores:** só tokens — `bg-surface-0 dark:bg-surface-950`, `text-surface-900 dark:text-surface-0`, `border-surface-200 dark:border-surface-700`, `text-primary-600 dark:text-primary-400`. Proibido `gray/zinc/slate`, `bg-[#...]`, inline style, `[style.backgroundColor]`.
- **Angular:** standalone, `signal/computed`, `input()/output()` (`input.required` quando obrigatório), `@if/@for/@switch`, `inject()`, typed forms.
- **Responsivo:** mobile-first (base → `sm` 640 → `md` 768 → `lg` 1024); touch target ≥ 44 px (`min-h-11 min-w-11`); texto base ≥ 16 px.
- **Acessibilidade:** h1→h2→h3, label em todo input, foco visível, contraste AA, `data-testid` em interativos.
- **Não decida negócio:** ambiguidade de produto vira "Open question", não suposição silenciosa.

## 1. Design system
1. **Análise curta:** estilo visual, mapeamento para componentes PrimeNG, layout, riscos de acessibilidade.
2. **Tokens** (HSL preferencial): primary + surface 50–950; semânticas success/warning/error/info em light e dark; tipografia (`--text-xs`..`--text-4xl`, line-height); spacing, radius, shadow, transition.
3. **Preset:** `definePreset(Aura, {...})` com primitive/semantic tokens e `colorScheme.light/dark`; registrar em `providePrimeNG({ theme: { preset, options: { darkModeSelector: '.dark', cssLayer: { name: 'primeng', order: 'tailwind, primeng' } } } })`.
4. **Estilos globais** (`styles.scss`/`globals.css`) com o plugin `tailwindcss-primeui`; dark por seletor `.dark`.
5. **Styleguide** standalone em `/styleguide`: swatches de cor, tipografia, botões, formulários, cards, grid de spacing.

## 2. Componente
1. Identifique o componente PrimeNG certo (suggest/get_component/props/events/exemplo). Compare alternativas parecidas antes de escolher (ex.: Select vs AutoComplete).
2. Diferença para o padrão → tokens do passo 1, classes Tailwind, templates, props (`severity`, `variant`) ou Pass Through (`pt`) — nessa ordem de preferência.
3. Customização recorrente → wrapper `ds-<nome>` com `variant`/`size` tipados por union e classe final em `computed`.
4. **Showcase obrigatório** `ds-<nome>-showcase`: variantes, tamanhos, estados (disabled, loading, erro, vazio) e snippet de uso.
5. Entregue: análise breve, consultas feitas, componente, showcase, instruções de import/uso.

## 3. Página
1. **Leia o layout:** colunas, sidebar/header/footer, grid, spacing; quebre em seções nomeadas pelo propósito (`TaskList`, `ChatPanel`); identifique hierarquia e CTAs.
2. **Mapeie cada elemento** para PrimeNG ou `ds-*` existente (tabela elemento → componente → observação).
3. **Estrutura:**
   ```
   libs/<scope>/feature-<nome>/src/lib/page-<nome>/
     page-<nome>.component.ts      # smart: injeta facade, expõe signals
     components/<nome>-<secao>/     # dumb: input()/output(), sem injeção de estado
   libs/<scope>/data-access/...      # facade: signals privados + asReadonly(), computed, ações async com loading/error
   ```
4. **Responsivo:** sidebar `hidden lg:block`, header mobile com toggle abrindo `p-drawer`, conteúdo `p-4 md:p-6 lg:p-8`.
5. **Rotas** lazy (`PAGE_ROUTES`).
6. **Estados visuais** sempre: loading, empty, error, success (e parcial, se existir).

Padrões de layout: Dashboard (sidebar + header + cards), List-Detail, Single Column, Split View, Wizard.

## 4. Handoff UX → PRD
Entrada: feature, scope, link Figma, propósito, telas, entidade e campos (tipo/enum), relações, ações (CRUD/filtro), estados visuais, eventos de métrica.
1. Mapear `libs/<scope>/`: o que existe, o que criar.
2. Componentes PrimeNG por tela, com props.
3. Documentar estados, breakpoints, dark mode, `data-testid`, acessibilidade.
4. Gerar a PRD no template do repo (`.agent/Tasks/TEMPLATE_dev_prd.md`).
5. Checklist priorizado: **P0** domain + DTOs → **P1** data-access (facade + repository) → **P2** feature → **P3** rotas/integração → **P4** testes.
6. Todas as open questions listadas explicitamente.

## Checklist final (antes de entregar qualquer etapa)
- [ ] Nenhuma diretiva PrimeNG legada nem `pTemplate`
- [ ] Só surface/primary tokens, com `dark:` em toda cor
- [ ] Mobile-first, touch ≥ 44 px, texto ≥ 16 px
- [ ] Standalone + signals + `input()/output()` + controle de fluxo novo
- [ ] Smart/dumb separados; estado no facade
- [ ] Showcase (componente) ou estados visuais (página) cobertos
- [ ] Métodos ≤ 5 instruções; lint/test/build passam antes de commit
