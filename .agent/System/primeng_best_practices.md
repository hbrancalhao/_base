# PrimeNG: boas práticas

> **Aplica-se a:** PrimeNG 21 e 22. O `package.json` do projeto decide qual seção vale; sem declaração em contrário, valem as regras comuns e a seção da major instalada.
> **Conferido em:** 2026-12-16, nos tipos instalados de `primeng` 21.1.10 e 22.1.6 (`types/*.d.ts`) e nas páginas de migração.
> **Fontes:** [Migração v20](https://primeng.dev/migration/v20) · [Migração v21](https://primeng.dev/migration/v21) · [Migração v22](https://primeng.dev/migration/v22) · [Button](https://primeng.dev/button) · [InputText](https://primeng.dev/inputtext) · [Textarea](https://primeng.dev/textarea)

Os exemplos usam componentes standalone (padrão do Angular desde a v19, sem `standalone: true`) e `ChangeDetectionStrategy` conforme [angular_guide.md](./angular_guide.md).

---

## 1. Regras comuns (v21 e v22)

### 1.1 Campos de texto são diretivas, não componentes

Não existem os elementos `p-inputtext`, `p-inputtextarea` nem `p-textarea`. O PrimeNG expõe diretivas sobre o elemento nativo:

| Uso | Forma correta | Seletor nos tipos |
| --- | --- | --- |
| Texto | `<input pInputText />` | `[pInputText]` |
| Textarea | `<textarea pTextarea></textarea>` | `[pTextarea]` (`[pInputTextarea]` é alias legado) |

```html
<input pInputText formControlName="name" class="w-full" />
<textarea pTextarea formControlName="notes" class="w-full"></textarea>
```

A proibição de diretiva da seção 1.2 vale só onde existe componente equivalente e não depreciado. `pInputText` e `pTextarea` são a forma oficial e não contam como violação.

**Exceção explícita: `p-button`.** Os tipos da v22 marcam `<p-button>` como `@deprecated` em favor de `[pButton]` (seção 3.4), mas o dono do repositório decidiu em 16/12/2026: "Manter p-button até haver data de remoção", inclusive na v22. Até essa data existir, use `p-button` nas duas versões; não troque por `pButton` por conta própria.

### 1.2 Componente no lugar de diretiva ou componente removido

Regra do repositório: `p-button` em vez de `pButton`.

| Antes (removido ou legado) | Agora | Desde |
| --- | --- | --- |
| `p-dropdown`, `pDropdown` | `<p-select>` | v20 |
| `p-calendar`, `pCalendar` | `<p-datepicker>` (ou `<p-date-picker>`) | v20 |
| `p-inputswitch` | `<p-toggleswitch>` | v20 |
| `p-overlaypanel` | `<p-popover>` | v20 |
| `p-sidebar` (antigo, overlay) | `<p-drawer>` | v20 |
| `p-chips` | v21: `<p-autocomplete [multiple]="true">` (sem typeahead); v22: `<p-inputtags>` | v20 |
| `p-tabview`, `p-tabmenu` | `<p-tabs>` | v20 |
| `pTemplate="header"` | `<ng-template #header>` | v20 (removido na v22) |
| `p-input-icon-left` (classe CSS) | `<p-iconfield>` + `<p-inputicon>` | v20 |

> Na v22 existe um componente novo chamado `p-sidebar` (layout lateral composto). Ele não substitui o antigo overlay; para painel que desliza use `p-drawer`.

### 1.3 Seletores conferidos nos tipos

Todos os seletores abaixo existem em `primeng` 21.1.10 e 22.1.6. Use sempre a forma kebab ou minúscula; os seletores camelCase (`p-datePicker`, `p-radioButton`) saíram na v22.

| Uso | Seletor | Import |
| --- | --- | --- |
| Botão | `p-button` | `ButtonModule` (`primeng/button`) |
| Texto | `[pInputText]` | `InputTextModule` (`primeng/inputtext`) |
| Textarea | `[pTextarea]` | `TextareaModule` (`primeng/textarea`) |
| Select | `p-select` | `SelectModule` (`primeng/select`) |
| Data | `p-datepicker`, `p-date-picker` | `DatePickerModule` (`primeng/datepicker`) |
| Número | `p-inputnumber`, `p-input-number` | `InputNumberModule` |
| Checkbox | `p-checkbox` | `CheckboxModule` |
| Radio | `p-radiobutton`, `p-radio-button` | `RadioButtonModule` |
| Switch | `p-toggleswitch`, `p-toggle-switch` | `ToggleSwitchModule` |
| Tabela | `p-table` | `TableModule` |
| Ícone em input | `p-iconfield`, `p-inputicon` | `IconFieldModule`, `InputIconModule` |
| Diálogo | `p-dialog` | `DialogModule` |
| Painel lateral | `p-drawer` | `DrawerModule` |
| Popover | `p-popover` | `PopoverModule` |
| Mensagem | `p-message` | `MessageModule` |
| Toast | `p-toast` | `ToastModule` |
| Tag | `p-tag` | `TagModule` |
| Badge | `p-badge`, `p-overlaybadge` | `BadgeModule`, `OverlayBadgeModule` |
| Abas | `p-tabs`, `p-tab` | `TabsModule` |

### 1.4 `class` no lugar de `styleClass`

Nos componentes que usam o elemento host como contêiner, a `class` nativa substitui `styleClass`: select, datepicker, table, tag, checkbox, toggleswitch, iconfield, inputicon, inputnumber, card, toast, multiselect, autocomplete (lista não exaustiva; vale a marcação `@deprecated` nos tipos). A v21 marca `styleClass` como `@deprecated` nesses componentes; a v22 removeu a propriedade. Em `p-message` a v21 não marca depreciação, mas a v22 não tem `styleClass`: use `class`.

```html
<p-select [options]="items" class="w-full" />
<p-iconfield class="w-full"><p-inputicon class="pi pi-search" /></p-iconfield>
```

Exceções (sem `@deprecated` nos tipos 21.1.10 e 22.1.6): `p-dialog`, `p-drawer`, `p-popover`, `p-inputmask`, `p-menu`, `p-fieldset`, `p-confirmdialog`, `p-confirmpopup`, `p-contextmenu`, `p-breadcrumb` e `p-fileupload` mantêm `styleClass`. As duas listas não são exaustivas: antes de trocar `styleClass` por `class` em outro componente, procure `@deprecated` na propriedade em `node_modules/primeng/types/primeng-<componente>.d.ts` da versão instalada; sem a marcação, mantenha `styleClass`. Em `p-button` use `styleClass` ou a propriedade `fluid`:

```html
<p-button label="Salvar" [fluid]="true" />
<p-button label="Salvar" styleClass="w-full" />
```

### 1.5 Templates por referência

`pTemplate` está depreciado desde a v20 e removido na v22. Use `<ng-template #nome>`:

```html
<p-table [value]="users()">
  <ng-template #header><tr><th>Nome</th></tr></ng-template>
  <ng-template #body let-user><tr><td>{{ user.name }}</td></tr></ng-template>
</p-table>
```

### 1.6 Campo de busca com ícone

```html
<p-iconfield class="w-full">
  <p-inputicon class="pi pi-search" />
  <input pInputText type="text" class="w-full" placeholder="Pesquisar..." />
</p-iconfield>
```

Não use `span.p-input-icon-left`: a classe não existe mais.

### 1.7 Tema e cores

Tokens e superfícies vêm do preset do tema. Detalhes de modo escuro em [dark_mode_reference.md](./dark_mode_reference.md); testes de componentes que usam PrimeNG em [angular_unit_testing_guide.md](./angular_unit_testing_guide.md).

---

## 2. PrimeNG 21

- **Tema:** `@primeng/themes` está depreciado; use `@primeuix/themes` 2.0.2 ou maior (o mesmo vale para `@primeuix/styles`).
- **Animações:** passaram a CSS nativo. `showTransitionOptions` e `hideTransitionOptions` ainda existem, mas não têm efeito. `provideAnimationsAsync` pode sair.
- **Botão:** `pButtonIcon` e `pButtonLabel` substituem `icon`, `label`, `iconPos` e `loadingIcon` quando se usa a diretiva `[pButton]`. No componente `<p-button>`, `label` e `icon` continuam válidos.
- **Passthrough de diretiva:** o sufixo `PT` vem no fim (`pInputTextPT`); `ptInputText` está depreciado.
- **Menu de contexto:** `contextMenuSelectionMode="joint"` está depreciado (Tree, TreeTable, Table).
- **Compatibilidade:** a v21 é substituição direta da v20, exceto pelas opções de transição acima.

---

## 3. PrimeNG 22

### 3.1 Pré-requisito: licença

A v22 é a primeira release sob o guarda-chuva PrimeUI e usa licença dupla (Community ou Commercial) com chave verificada offline. A edição Community exige, simultaneamente, menos de US$ 1 milhão de receita anual, menos de 5 desenvolvedores, menos de 10 funcionários e menos de US$ 3 milhões de investimento. Confirme o enquadramento antes de subir a major. O perfil do projeto (`project_profile.md`) registra só o tipo de licença (Community ou Commercial) e onde a chave fica guardada (por exemplo, o cofre de segredos ou a variável de ambiente do CI). A chave nunca vai para arquivo versionado: nem no perfil, nem em documento, nem em exemplo.

### 3.2 Removido (quebra a build)

| API | Substituição |
| --- | --- |
| `@primeng/themes` | `@primeuix/themes` |
| `pTemplate` | `<ng-template #nome>` (a classe `PrimeTemplate` ainda é exportada pelo pacote 22.1.6; trate como removida) |
| `styleClass` nos componentes de host | `class` |
| Seletores camelCase | kebab ou minúsculo |
| `pBadge` (diretiva) | `<p-overlaybadge>` |
| `pButton` com `icon`, `label`, `iconPos`, `loadingIcon`, `buttonProps`; `badgeClass` | `pButtonIcon` e `pButtonLabel` (ou conteúdo direto) e `badgeSeverity` |
| `showTransitionOptions`, `hideTransitionOptions` | CSS nativo |
| `inputStyle` global | `inputVariant` |
| `contextMenuSelectionMode="joint"` | `"separate"` |
| `AutoComplete.minLength` | `minQueryLength` |
| Entradas `text` e `escape` do `p-message` (tipos 22.1.6: os inputs são `severity`, `closable`, `icon`, `closeIcon`, `life`, `size`, `variant` e `motionOptions`) | mensagem como conteúdo projetado entre as tags (exemplo abaixo da tabela); vale nas duas versões |
| `Table.responsiveLayout` | sem substituto (o padrão é `scroll`) |

```html
<p-message severity="error" class="w-full">{{ erro }}</p-message>
```

### 3.3 Depreciado (remoção prevista para a v24)

Fonte: tabela de depreciações da [página de migração v22](https://primeng.dev/migration/v22). Parte dessas marcações ainda não aparece como `@deprecated` nos tipos 22.1.6 (por exemplo `InputMask`).

| API | Substituição |
| --- | --- |
| `MultiSelect` | `p-select` com `multiple` |
| `PanelMenu` | `p-menu` |
| `pButtonIcon`, `pButtonLabel` | conteúdo direto no `[pButton]`; `iconOnly` para só ícone |
| `Password` (componente) | `pInputPassword` |
| `InputMask` (componente) | diretiva `pInputMask` |
| `ColorPicker` | `p-inputcolor` |
| `Galleria`, `Image` | `p-gallery` |
| `Chart`, `Editor` | PrimeUI PRO |
| `AutoComplete` com `multiple` | `p-inputtags` |
| `ScrollPanel` | `p-scrollarea` |
| `Carousel` por modelo | API composta (`p-carousel-content`, `p-carousel-item`, `p-carousel-indicators`) |
| Pacote `primeng/icons` | SVG via PrimeIcons |

### 3.4 `p-button` nos tipos da v22

Nos tipos de `primeng` 22.1.6 a classe `Button` (`<p-button>`) traz `@deprecated Use the [pButton] directive instead`, e a página oficial do Button demonstra `<button pButton>`. A regra do repositório continua sendo `p-button`: o componente existe e funciona na 22.1.6. Decisão do dono (16/12/2026): "Manter p-button até haver data de remoção", inclusive na v22. Quando a remoção ganhar data, a migração para `pButton` vira tarefa própria; até lá, não migre por conta própria.

### 3.5 Tamanho de fonte base

A v22 assume raiz de 16px (a v21 assumia 14px). Projeto com raiz de 14px precisa do preset com variante `compat`.

---

## 4. Erros comuns

| Mensagem ou sintoma | Causa | Correção |
| --- | --- | --- |
| `'p-inputtext' is not a known element` | O elemento não existe | `<input pInputText />` |
| `'p-textarea' is not a known element` | O elemento não existe | `<textarea pTextarea></textarea>` |
| `'p-dropdown' is not a known element` | Removido na v20 | `<p-select>` |
| `styleClass` sem efeito na v22 | Removido nos componentes de host | `class` |
| `pTemplate` sem efeito na v22 | Removido | `<ng-template #nome>` |
| Animação de overlay ignora `showTransitionOptions` | CSS nativo desde a v21 | Configurar a animação pelo guia de animações |
| Layout maior após subir para a v22 | Base de 16px | Preset `compat` |

---

## 5. Checklist de migração v21 para v22

- [ ] Licença PrimeUI definida e chave fora do repositório.
- [ ] `@primeuix/themes` no lugar de `@primeng/themes`.
- [ ] `styleClass` trocado por `class` nos componentes de host.
- [ ] `pTemplate` trocado por `#nome`; sem camelCase nos seletores.
- [ ] `pBadge` trocado por `p-overlaybadge`.
- [ ] Sem `showTransitionOptions` nem `hideTransitionOptions`.
- [ ] Conferir o preset de fonte (16px ou `compat`).
- [ ] `pnpm nx run-many -t lint test build` verde.
