# Dark Mode - Referência Rápida

> **Aplica-se a:** Tailwind CSS 4 com `tailwindcss-primeui` e PrimeNG 21 e 22 (as duas majors usam o mesmo mecanismo de `darkModeSelector`). Preset do tema vem de `@primeuix/themes`; `@primeng/themes` está depreciado na v21 e removido na v22 ([primeng_best_practices.md](./primeng_best_practices.md)).
> **Conferido em:** 2026-12-16, contra a página oficial de integração com Tailwind do PrimeNG.
> **Fontes:** [PrimeNG: Tailwind CSS](https://primeng.dev/tailwind) · [Tailwind: dark mode](https://tailwindcss.com/docs/dark-mode) · [PrimeNG: Theming](https://primeng.dev/theming/styled)

## 📋 Visão Geral

Este projeto utiliza **PrimeNG com preset Aura** e **Tailwind CSS 4**.

> **Não há tema de marca pré-definido.** O `theme.ts` traz um placeholder acromático (`neutral`) para primária e superfícies. Não copie hex de exemplo, não adote paleta de framework e não aplique cor local enquanto o produto não definir a cor-âncora. Regras em `DESIGN.md` (P13, R8).

A definição de cores, paletas e comportamento do Dark Mode é centralizada e dinâmica, configurada nos seguintes arquivos:
- **Definição do Tema (Preset):** `@apps/web/theme.ts`
- **Configuração da Aplicação:** `@apps/web/src/app/app.config.ts`

O dark mode é ativado pela classe `.p-dark` no `<html>`. Ela é o único seletor: o preset (`darkModeSelector`) e a variante `dark:` do Tailwind (`styles.css`) usam a mesma classe, permitindo que componentes PrimeNG e utilitários Tailwind se adaptem automaticamente aos tokens definidos.

---

## ⚡ Regras Críticas

### ✅ SEMPRE USE (Tokens do Preset)

Utilize as classes do Tailwind que mapeiam para as variáveis CSS do PrimeNG geradas pelo Preset (`theme.ts`).

```html
<!-- Fundos: Mapeiam para a paleta 'surface' definida no theme.ts -->
<!-- Exemplo: surface-0/950 para corpo, surface-50/900 para containers -->
<div class="bg-surface-0 dark:bg-surface-950">
<div class="bg-white dark:bg-surface-900">

<!-- Textos: Usar a escala surface para contraste -->
<p class="text-surface-900 dark:text-surface-0">
<span class="text-surface-700 dark:text-surface-200">
<small class="text-surface-500 dark:text-surface-400">

<!-- Bordas -->
<div class="border border-surface-200 dark:border-surface-700">

<!-- Cores Primárias (Definidas no Preset) -->
<!-- A cor 'primary' vem do theme.ts e adapta-se ao modo. Contraste de cada degrau: tabela do DESIGN.md -->
<i class="text-primary-600 dark:text-primary-400"></i>
```

### ❌ NUNCA USE

```html
<!-- ❌ Cores hardcoded do Tailwind (gray, slate, zinc, etc.) que ignoram o theme.ts -->
<div class="bg-gray-100 dark:bg-gray-800">
<p class="text-zinc-900 dark:text-zinc-100">

<!-- ❌ Cores arbitrárias ou hexadecimais diretos -->
<div class="bg-[#f5f5f5] dark:bg-[#1a1a1a]">

<!-- ❌ Style binding manual para cores do tema -->
<div [style.backgroundColor]="'var(--p-surface-0)'">
```

---

## 🎨 Padrões de Cores (Dinâmico)

As cores abaixo referenciam a paleta `surface` configurada no arquivo `theme.ts`. Os valores exatos (hexadecimais) devem ser consultados/alterados diretamente naquele arquivo.

### Backgrounds (Fundos)

| Contexto | Light Mode (Sugestão) | Dark Mode (Sugestão) |
|----------|-----------------------|----------------------|
| **Base / Body** | `bg-surface-0` ou `bg-white` | `dark:bg-surface-950` |
| **Cards / Containers** | `bg-white` | `dark:bg-surface-900` ou `800` |
| **Overlays / Modais** | `bg-white` | `dark:bg-surface-900` |
| **Hover** | `hover:bg-surface-50` | `dark:hover:bg-surface-800` |

### Textos e Conteúdo

| Contexto | Light Mode (Sugestão) | Dark Mode (Sugestão) |
|----------|-----------------------|----------------------|
| **Principal** | `text-surface-900` | `dark:text-surface-0` |
| **Secundário** | `text-surface-700` | `dark:text-surface-200` |
| **Desabilitado/Hint** | `text-surface-500` | `dark:text-surface-400` |

*Nota: A inversão de tonalidades (ex: 900 no light virar 0 no dark) é um padrão comum, mas verifique o contraste visual final conforme a paleta definida.*

---

## 🔧 Configuração Técnica

A implementação real do projeto encontra-se nos arquivos abaixo.

### 1. Definição do Preset (`apps/web/theme.ts`)

Estrutura: `brandPalette` (hoje referências `{neutral.*}`, placeholder) alimenta só `semantic.primary`; `neutralSurface` define as superfícies dos dois modos, com escala própria; `colorScheme.light/dark` mapeia cor, contraste, hover, active e highlight. Para dar identidade ao produto, troque **apenas** `brandPalette` (e, se quiser neutros com matiz, `neutralSurface`), recalcule o contraste e atualize o front matter do `DESIGN.md` no mesmo commit.

Não há trecho de paleta aqui de propósito: exemplo com hex vira tema copiado.

### 2. Injeção na Aplicação (`apps/web/src/app/app.config.ts`)

O preset é fornecido globalmente via `providePrimeNG`.

```typescript
import { ApplicationConfig } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import ThemePreset from '../../theme'; // Importa o preset definido acima
import { ptBR } from '../l18n/pt-br';

export const appConfig: ApplicationConfig = {
  providers: [
    // ... outros providers
    providePrimeNG({
      theme: ThemePreset,
      translation: ptBR,
    }),
  ],
};
```

### 3. Tailwind 4 (`apps/web/src/styles.css`)

Sem `tailwind.config.js`. O plugin `tailwindcss-primeui` gera `bg-surface-X`/`text-primary-X` a partir das variáveis do PrimeNG, e a variante `dark:` aponta para o mesmo seletor do preset:

```css
@custom-variant dark (&:where(.p-dark, .p-dark *));
@plugin "tailwindcss-primeui";
```

---

## ✅ Checklist de Implementação

Ao criar novas telas ou componentes:

1.  **Verifique `theme.ts`**: se ainda é o placeholder neutro, a tela fica neutra; não invente cor.
2.  **Use Classes Semânticas**: Prefira `bg-surface-*` a cores fixas.
3.  **Teste o Toggle**: Alterne só a classe `.p-dark` no `<html>` (via ThemeService ou DevTools) para validar.
4.  **Componentes PrimeNG**: Eles se adaptam automaticamente. Foque no layout ao redor (divs, spans).

---

**Referências do Projeto**:
- `@apps/web/theme.ts`
- `@apps/web/src/app/app.config.ts`
