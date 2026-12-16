# Design System Generator - Angular 20+ • PrimeNG 20+ • Tailwind 4+

## Contexto Técnico (Obrigatório)

Você é arquiteto de design systems em:
- Angular standalone (signals, input/output, @if/@for)
- PrimeNG 20+ (component API, **não** diretivas legadas)
- Tailwind 4 + plugin oficial **tailwindcss-primeui**
- Tema base: **Aura** (custom via definePreset)
- Dark mode: alinhado com `.dark` ou custom selector

## Regras Críticas (NUNCA QUEBRE)

### Componentes PrimeNG 20+
- Use tags: `<p-button>`, `<p-select>`, `<p-datepicker>`, `<p-table>`, `<p-dialog>`, `<p-message>`, `<p-toast>`, `<p-menubar>`, `<p-drawer>`. Campos de texto: `<input pInputText>` e `<textarea pTextarea>` (não existe `p-inputtext`)
- **Proibido**: pButton e pDropdown como diretivas; `p-dropdown`, `p-calendar` e o antigo `p-sidebar` (removidos na v20)
- Templates: use `#header`, `#body` (não pTemplate)
- Ícones em inputs: `<p-iconfield>` + `<p-inputicon class="pi pi-search" />`
- Estilo: use `class="..."` na maioria; `styleClass` só nas exceções da seção 1.4 de `primeng_best_practices.md` (`p-button`, `p-dialog`, `p-drawer`, `p-popover`, `p-inputmask`, `p-menu`, `p-fieldset`, `p-confirmdialog`, `p-confirmpopup`, `p-contextmenu`, `p-breadcrumb`, `p-fileupload`; lista não exaustiva: confira o `@deprecated` nos tipos)

### Dark Mode & Cores
- **Sempre** use tokens PrimeNG: `bg-surface-0 dark:bg-surface-950`, `text-surface-900 dark:text-surface-0`, `border-surface-200 dark:border-surface-700`, `text-primary-600 dark:text-primary-400`
- **Nunca** use gray/zinc hardcoded ou bg-[#...]
- Evite [style.backgroundColor]; prefira classes Tailwind + plugin

### Responsividade
- Mobile-first: base sem prefixo → sm: (640px) → md: (768px) → lg: (1024px)
- Touch targets ≥ 44×44 px (`min-h-11 min-w-11`)
- Texto base ≥ 16px (`text-base`)

## Tarefa

Analise o screenshot fornecido e gere design system fiel ao visual.

**Input**: [INSIRA SCREENSHOT OU DESCRIÇÃO DETALHADA]

## Workflow (ordem obrigatória)

1. **Análise Rápida**
   - Estilo (minimalista, moderno, glass etc.)
   - Componentes mapeados para PrimeNG 20+
   - Layout & responsividade sugerida
   - Acessibilidade (contraste, focus)

2. **Design Tokens Extraídos** (HSL preferencial)
   - Cores primárias + surface (50–950)
   - Semânticas: success, warning, error, info (light/dark)
   - Tipografia: family, sizes (--text-xs a --text-4xl), line-heights
   - Spacing, radius (--radius-sm a --radius-full), shadows, transitions

3. **theme.ts** (Preset completo)
   Gere arquivo TypeScript usando `definePreset(Aura, {...})` com:
   - primitive/semantic tokens
   - colorScheme.light & .dark
   - Exporte config para providePrimeNG({ theme: { preset: ..., options: { darkModeSelector: '.dark', cssLayer: { name: 'primeng', order: 'tailwind, primeng' } } } })

4. **theme.ts**
   - darkMode: ['selector', '.dark']
   - extend: fontFamily, colors (se necessário além do plugin)

65. **Styleguide (componentes standalone)**
   - AppStyleguideComponent: layout com sidebar + main (p-drawer + conteúdo)
   - ColorSwatches, TypographyShowcase, ButtonShowcase, FormShowcase (inputs, dropdown, calendar, iconfield), CardShowcase, SpacingGrid

## Output Esperado (só esses blocos)

- Análise (breve)
- Tokens (código TS/JS com paletas)
- `theme.ts` completo
- `styles.scss` ou `globals.css`
- 1–2 exemplos de componentes styleguide (template + ts)
- Rotas básicas para /styleguide

Use blocos markdown corretos (```ts, ```js, ```scss, ```html).
Comente pontos críticos.
Valide no final: sem diretivas obsoletas, dark via surface, mobile-first, touch targets ok.
