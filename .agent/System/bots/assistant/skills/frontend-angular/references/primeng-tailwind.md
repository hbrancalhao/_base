# PrimeNG + Tailwind 4 + dark mode + responsivo

Referência do skill `frontend-angular`. **Confira a versão instalada** (`node_modules/primeng/package.json`): seletores e inputs mudam entre majors, e os guias podem citar uma versão anterior à do projeto. Na dúvida sobre seletor ou input, consulte o `.mjs` em `node_modules/primeng/fesm2022/primeng-<comp>.mjs` (busque `selector:`) ou o MCP do PrimeNG. Não adivinhe.

## 1. PrimeNG: componentes, diretivas e templates

Os seletores abaixo foram verificados no PrimeNG 22; em outra major, confirme antes de usar:

| Uso | Correto | Errado / legado |
|---|---|---|
| Botão | `<p-button label="Salvar" />`, ou `<button pButton>` quando o host precisa ser `<button>` nativo (form, a11y) | — |
| Texto | `<input pInputText />` (**é diretiva; `p-inputtext` não existe**) | `<p-inputtext>` |
| Textarea | `<textarea pTextarea></textarea>` | `pInputTextarea` (alias legado), `<p-inputtextarea>` (não existe) |
| Select | `<p-select>` | `<p-dropdown>` |
| Data | `<p-datepicker>` / `<p-date-picker>` | `<p-calendar>` |
| Painel lateral | `<p-drawer>` | `<p-sidebar>` (no v22 `primeng/sidebar` é outro componente, de layout) |
| Número, máscara, senha | `<p-inputnumber>`, `<p-inputmask>`, `<p-password>` | diretivas `pInputNumber`... |
| Checkbox, radio, toggle | `<p-checkbox>`, `<p-radiobutton>`, `<p-togglebutton>` / `<p-toggleswitch>` | `p-inputSwitch` |
| Ícone em input | `<p-iconfield>` + `<p-inputicon class="pi pi-search" />` + `<input pInputText>` | `span.p-input-icon-left` |
| Templates | `<ng-template #header>`, `#body let-row`, `#footer`, `#item` | `pTemplate="header"` |

- Import direto por componente ou módulo (`primeng/select` → `Select`/`SelectModule`). Nunca use um barrel global de PrimeNG.
- **`class` vs `styleClass`:**
  - Na maioria dos componentes, use `class` no host.
  - Em `p-button`, `class` vai no host e `styleClass` vai no `<button>` interno. Para largura total, `styleClass="w-full"` (ou `class` + `styleClass`).
  - Overlays (`p-select`, `p-datepicker`) usam `panelStyleClass` para o painel.
- Props booleanas em binding: `[text]="true"`, `[outlined]="true"` ou atributo seco quando o input usa `booleanAttribute`.
- Outputs do PrimeNG mantêm o prefixo `on` (`(onClick)`, `(onChange)`): é API da lib. A regra "output sem `on`" vale só para os **seus** componentes.
- Tabela com `[value]` de signal (`[value]="rows()"`), `dataKey` e `trackBy` implícito pelo `dataKey`. Paginação ou ordenação server-side com `[lazy]="true"` + `(onLazyLoad)`.
- Dialog: `p-dialog` com `[(visible)]` ligado a `model`/`signal`. `DialogService` (dynamic dialog) vai em **`providers`** do componente, nunca em `imports`.
- Wrappers `ds-*`/`ui-*` da lib de UI do repo têm precedência sobre o PrimeNG cru. Procure antes de usar o componente direto.

## 2. Tailwind 4

- Configuração **CSS-first** (sem `tailwind.config.js`, salvo se o repo ainda tiver):
  ```css
  @import 'tailwindcss';
  @custom-variant dark (&:where(.p-dark, .p-dark *));
  @plugin "tailwindcss-primeui";
  @theme inline { /* tokens que precisam seguir var() em runtime */ }
  ```
- **O seletor do `@custom-variant dark` precisa ser o mesmo do `darkModeSelector` do preset PrimeNG**, ou o toggle de tema precisa aplicar as duas classes.
  - Verifique o serviço de tema e o `app.config.ts` do projeto antes de mexer.
  - Se só uma classe for aplicada, metade da UI não troca de tema.
- Nomes de utilitários do v4:
  - `bg-linear-to-t`, não `bg-gradient-to-t`;
  - `shadow-xs`/`shadow-sm` e `rounded-xs`/`rounded-sm` foram renomeados, então verifique a escala;
  - `outline-hidden`, não `outline-none` para o reset;
  - opacidade com `/50`.
- `@apply` só em CSS de componente com `@reference` ao CSS principal; prefira utilitário no template.
- Proibido valor arbitrário para cor (`bg-[#f5f5f5]`) e `[style.x]` para cor de tema. Valor arbitrário de tamanho (`min-w-[200px]`) é aceitável quando não há token.
- Use `@source not` para excluir markdown e docs do scan (evita classe fantasma).

## 3. Dark mode e cores

- **Só tokens do preset.**
  - Superfícies: `bg-surface-0 dark:bg-surface-950` (body), `bg-white dark:bg-surface-900` (card e overlay), `hover:bg-surface-50 dark:hover:bg-surface-800`.
  - Texto: `text-surface-900 dark:text-surface-0` (principal), `text-surface-700 dark:text-surface-200` (secundário), `text-surface-500 dark:text-surface-400` (hint).
  - Borda: `border-surface-200 dark:border-surface-700`.
  - Primária: `text-primary-600 dark:text-primary-400`. Texto em `primary-600` só em tamanho grande; confira o contraste e o `DESIGN.md` do repo.
- **Proibido:** `gray-*`/`zinc-*`/`slate-*`/`neutral-*`, hex arbitrário, `[style.backgroundColor]`, classes PrimeFlex sem prefixo `bg-` (`surface-0`, `text-color`), que são legado da v3.
- Se o repo define tokens semânticos próprios (`bg-paper`, `text-text-1` via `@theme inline`), eles vencem a escala `surface-*`.
- Componentes PrimeNG se adaptam sozinhos; o trabalho é no layout em volta.
- Teste alternando a classe no `<html>` em light e dark.

## 4. Responsivo (mobile-first)

- A classe base é o mobile; depois `sm:` (640), `md:` (768), `lg:` (1024), `xl:` (1280), `2xl:` (1536). Nunca desktop-first (`p-8 md:p-6 sm:p-4`).
- Padrões:
  - stack → row: `flex flex-col md:flex-row gap-4 md:gap-6`;
  - grid: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4`;
  - container: `mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8`;
  - formulário: `grid grid-cols-1 md:grid-cols-2 gap-4`, com campo `class="w-full"`;
  - botões de ação: `flex flex-col md:flex-row justify-end gap-3` + `p-button` com `styleClass="w-full md:w-auto"`.
- Tabela no mobile: `overflow-x-auto` + `[scrollable]="true"`, ou card list em `lg:hidden` + tabela em `hidden lg:block`. Renderizar as duas variantes custa DOM em dobro; com listas grandes, prefira decidir por signal de breakpoint (`BreakpointObserver` + `toSignal`) e `@if`.
- Dialog: `[breakpoints]="{ '960px': '75vw', '640px': '95vw' }"` + `[style]="{ width: '50vw' }"`.
- Drawer para navegação no mobile (`p-drawer` em `lg:hidden`) e sidebar estática em `hidden lg:block`.
- **Fonte de input ≥ 16px no mobile** (evita zoom no iOS). Corpo de texto `text-base` no mobile; o `text-sm` como body padrão da doc original contradiz essa regra.
- Toque ≥ 44×44px, com espaçamento entre alvos. Nada de interação só por hover.
- Viewport: prefira `dvh`/`svh` a `vh` no mobile.
- Imagens com `NgOptimizedImage`: `priority` acima da dobra e lazy no resto.

## 5. Acessibilidade (mínimo cobrado em review)

- Semântica (`main`, `nav`, `aside`, `button` para ação e `a` para navegação), `label for` em todo campo e `aria-label` em botão só com ícone (`p-button` com `ariaLabel`).
- Ícone decorativo com `aria-hidden="true"`. Foco visível; navegação por teclado funcional. Contraste WCAG AA nos dois temas.
- `[aria-*]` funciona direto em binding (sem `attr.`).

## Checklist PrimeNG/estilo

- [ ] Seletores conforme a tabela da seção 1; nenhum `p-dropdown`, `p-calendar`, `p-sidebar` (drawer), `pTemplate` ou `p-inputtext`
- [ ] `class` vs `styleClass` corretos (`p-button`)
- [ ] Cores só por token; `dark:` em toda superfície, texto e borda customizados
- [ ] Seletor dark idêntico entre Tailwind e PrimeNG
- [ ] Mobile-first; touch ≥ 44px; input ≥ 16px; tabela com estratégia mobile
- [ ] Botão de ícone com `ariaLabel`
