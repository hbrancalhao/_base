---
version: alpha
name: Base (Angular 21 + PrimeNG Aura + Tailwind 4)
description: Template SEM tema de marca. Estrutura de tokens, regras anti-AI-slop e um placeholder acromático em apps/web/theme.ts que todo produto derivado substitui.
colors:
  # SEM TEMA PRÉ-DEFINIDO. "primary" e "surface" são a mesma escala acromática
  # (Aura `neutral`) até o produto decidir a cor-âncora. Não é identidade: é ausência dela.
  brand: "undefined"
  primary: "#171717"
  on-primary: "#ffffff"
  primary-hover: "#262626"
  primary-active: "#404040"
  danger: "#dc2626"
  danger-hover: "#b91c1c"
  danger-active: "#991b1b"
  danger-outlined-text: "#b91c1c"
  surface:
    surface-0: "#ffffff"
    surface-50: "#fafafa"
    surface-100: "#f5f5f5"
    surface-200: "#e5e5e5"
    surface-300: "#d4d4d4"
    surface-400: "#a3a3a3"
    surface-500: "#737373"
    surface-600: "#525252"
    surface-700: "#404040"
    surface-800: "#262626"
    surface-900: "#171717"
    surface-950: "#0a0a0a"
  dark:
    primary: "#f5f5f5"
    on-primary: "#0a0a0a"
    primary-hover: "#e5e5e5"
    primary-active: "#d4d4d4"
typography:
  headline-xl:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 1.875rem
    fontWeight: 600
    lineHeight: 1.2
  headline-lg:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.3333
  headline-md:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 1.25rem
    fontWeight: 600
    lineHeight: 1.4
  headline-sm:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.5556
  body-md:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.4286
  label-md:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.4286
  label-sm:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.3333
rounded:
  none: 0px
  xs: 2px
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
  full: 9999px
spacing:
  xs: 0.25rem
  sm: 0.5rem
  md: 1rem
  lg: 1.5rem
  xl: 2rem
  2xl: 3rem
  3xl: 4rem
  gutter-mobile: 1rem
  container-max: 80rem
motion:
  state-change:
    duration: 200ms
    delay: 0ms
    timingFunction: ease
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    typography: "{typography.label-md}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-active:
    backgroundColor: "{colors.primary-active}"
  input:
    rounded: "{rounded.md}"
    typography: "{typography.body-md}"
  card:
    backgroundColor: "{colors.surface.surface-0}"
    rounded: "{rounded.xl}"
  table-header:
    typography: "{typography.label-md}"
---

# Design do projeto Base

Regras anti-AI-slop e estrutura de tokens para qualquer trabalho de UI neste monorepo. Formato: [DESIGN.md spec (alpha)](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md). Os tokens do front matter são normativos; a prosa explica como aplicá-los.

> **Este template não tem tema.** Não há paleta de marca, cor-âncora, fonte de marca nem estilo visual pré-definido. O `apps/web/theme.ts` traz só um placeholder acromático (primária = neutro escuro, superfícies = a mesma escala neutra nos dois modos) para a app compilar e o contraste passar. Ele existe para **não** parecer uma identidade, e por isso não pode ser lido como uma.
>
> - **Proibido** adotar a paleta de um framework ou de exemplo como tema do produto: `sky`, `indigo`, `violet`, `emerald` (default do Aura), `blue-600`, roxo para azul, o "preto e branco shadcn" etc. Isso é o slop mais barato que existe: a tela sai igual a mil outras.
> - **Proibido** publicar um produto com o placeholder. O primeiro trabalho visual de um projeto derivado é preencher [Decisões do produto](#overview) e trocar `brandPalette` no `theme.ts` e o front matter daqui, no mesmo commit.
> - **Proibido** "dar uma cor" localmente enquanto o tema não existe (`bg-blue-600`, `text-[#…]`, `[style.color]`). Sem decisão de marca, a tela fica neutra.
> - Se a tarefa exige identidade visual e ela não foi dada, **pergunte**. Não escolha uma cor "bonita" por conta própria.

**Quando ler:** antes de criar ou alterar template, estilo, componente `ui-*`/`feature-*` ou texto de interface. Comece pelo [Fluxo do agente](#fluxo-do-agente) e use o [Do's and Don'ts](#dos-and-donts) como checklist de revisão.

**Precedência** (em conflito, vence o primeiro):

1. Palavras explícitas do usuário na tarefa.
2. O Piso deste arquivo.
3. Tokens: `apps/web/theme.ts` é a fonte; o front matter espelha. Mudou um, mude o outro no mesmo commit. Enquanto `colors.brand` for `"undefined"`, os valores são placeholder, não decisão.
4. As demais regras deste arquivo.
5. Mecânica de implementação em `.agent/System/` (`primeng_best_practices.md`, `dark_mode_reference.md`, `responsive_design_guide.md`): como escrever a classe ou o componente. Se um exemplo de lá contradiz este arquivo, este vence e o doc deve ser corrigido.
6. Defaults estruturais do PrimeNG Aura (raio, espaçamento, estados). As cores default do Aura (`emerald`, `slate`, `zinc`) **não** valem: são tema pré-definido.

**Três níveis de regra:**

- **Piso (P):** acessibilidade, corretude e honestidade. Nunca dispensável.
- **Reflexo (R):** o default que um modelo produz sem pensar. Corrija, ou dispense por escrito na descrição do PR: `Design waiver R7: <evidência na tela>; <motivo específico desta tela>`. Motivo genérico não vale. A mesma regra dispensada em três PRs vira decisão de sistema: altere este arquivo.
- **Acabamento (A):** detalhe de ofício. Reportado e respondido, nunca bloqueia.

Regras de estilo (eyebrow, caps espaçadas, card aninhado) ficam em Reflexo de propósito, mesmo que o hallmark as ponha no piso: são tells fortes, mas não são corretude. Misturá-las ao Piso tornaria o Piso negociável na prática.

**Escopos:**

- **App** (padrão): telas autenticadas, `admin/`, `client/`, dashboards, settings, ferramentas. É o que este template constrói.
- **Público** (`public/`, landing, marketing): soma as regras de [Escopo público](#escopo-público-marketing).

## Overview

AI slop são os hábitos visuais e de texto que modelos reproduzem por padrão: a tela sai igual a qualquer outra, seja qual for o produto. O slop muda de época (gradiente roxo e vidro em 2022, bege editorial em 2025, neobrutalismo em 2026), então trocar um default pelo próximo default não resolve. Este arquivo ensina decisões; a lista de tells é o teste, não o método.

**Caráter do template:** ferramenta de trabalho, sem identidade visual própria. A interface some dentro da tarefa, e quem conhece a categoria confia nela de cara. Densa, calma, previsível. Cor é sinal, não decoração.

**Decisões do produto.** Obrigatório preencher ao derivar um projeto deste template, antes da primeira tela de produção. O default do template é a ausência de decisão, não uma sugestão.

| Campo | Default do template | Decisão do produto |
| --- | --- | --- |
| Produto e público | não definido | quem usa, para fazer o quê |
| Tom | preciso, calmo, utilitário | 2 ou 3 adjetivos e o que eles excluem |
| Cor-âncora | **nenhuma** (placeholder acromático `neutral`) | matiz próprio, misturado em OKLCH, com contraste medido |
| Neutros | `neutral` (sem matiz) nos dois modos | neutro levemente puxado para o matiz da âncora, uma família só |
| Tipografia | sans do sistema (sem fonte de marca) | família e por quê; nunca Inter/Geist por reflexo |
| Raio e densidade | escala estrutural do Aura | manter ou ajustar com motivo |
| Objeto-assinatura | n/a | o objeto pelo qual a ferramenta é lembrada (o extrato, a fila, a linha do tempo) |

## Colors

**Habilidade: cor como sinal.**

1. A primária marca três coisas: a ação primária da tela, a seleção atual e estado (foco, ativo, progresso). O resto é neutro (`surface-*`).
2. Um segundo neutro (um degrau de `surface`) separa sidebar, toolbar e painéis do conteúdo.
3. Severidades (`danger`, `warn`, `success`) só para estado real, nunca para enfeitar.
4. A paleta do produto nasce da identidade do produto, misturada em OKLCH. Nunca a paleta padrão do framework escolhida por inércia, nem a de um exemplo de documentação. Sem identidade definida, não há paleta: a tela fica no placeholder neutro.
5. Antes de usar um par texto/fundo novo, calcule o contraste nos dois modos. Texto: 4.5:1. Texto grande (24px, ou 18.66px em negrito), ícone, anel de foco e borda de campo: 3:1.

**Tells que ela elimina:** gradiente roxo para azul ou rosa, ciano em fundo escuro, texto em gradiente, glow e halo radial, aurora e orbs borrados, neon no dark mode, creme e bege por reflexo, cinza sobre fundo colorido, acento espalhado pela tela inteira.

**Aqui:** classes Tailwind mapeadas ao preset, que acompanham o que estiver no `theme.ts` (hoje o placeholder). Exemplos: `bg-surface-0 dark:bg-surface-950`, `text-surface-700 dark:text-surface-200`, `bg-primary`, `text-primary-700`. Mecânica e pares em `dark_mode_reference.md`. Nada de `gray-*`/`slate-*`/`zinc-*` direto, hex ou rgb literal, `bg-[#1a2b3c]` ou `[style.color]` fora do `theme.ts`.

**Contraste medido do placeholder** (WCAG 2.x). Ao trocar a paleta, refaça esta tabela com os valores do produto no mesmo commit.

| Par | Razão | Uso permitido |
| --- | --- | --- |
| `primary` #171717 com texto branco (hover #262626 15.13:1, active #404040 10.37:1) | 17.93:1 | ação primária, link, anel de foco |
| `surface-500` #737373 sobre branco | 4.74:1 | texto secundário |
| `surface-400` #a3a3a3 sobre branco | 2.52:1 | borda e decoração, nunca texto |
| dark `primary` #f5f5f5 com texto #0a0a0a | 18.16:1 | ação primária no escuro |
| dark `surface-400` #a3a3a3 sobre `surface-950` | 7.85:1 | texto secundário |
| dark `surface-500` #737373 sobre `surface-950` | 4.18:1 | só texto grande |
| `danger` #dc2626 com texto branco (hover 6.47:1, active 8.31:1) | 4.83:1 | ação destrutiva |
| texto do danger contornado #b91c1c sobre `red-100` (active) | 5.30:1 | botão danger `outlined`/`text` |

Limite do placeholder: primária e texto têm o mesmo valor, então seleção e link se distinguem só por peso, sublinhado e fundo de highlight. É aceitável para um esqueleto e inaceitável para produto, mais um motivo para não publicar com ele.

**Dark mode é re-derivação, nunca inversão.** Elevação é superfície mais clara; card sempre mais claro que o fundo; sem sombra decorativa (no escuro ela vira glow); o matiz dos neutros não muda entre os modos.

## Typography

**Habilidade: hierarquia sem barulho.**

1. Uma família basta em tela de app (hoje: sans do sistema, sem fonte de marca). Monoespaçada só para código, valores que o usuário copia e números em tabela; nunca em label, tag, input ou botão. Duas no máximo; display face só no escopo público.
2. Escala fixa do front matter (Tailwind `text-xs` a `text-3xl`). Hierarquia vem de tamanho, peso e espaço, nesta ordem. Pesos: 400, 500, 600.
3. Abaixo de `lg`, nada menor que 16px (`text-base`), como já exige `responsive_design_guide.md`; campo de formulário com menos que isso faz o iOS dar zoom. A partir de `lg`, densidade de desktop (célula de tabela, label) pode ir a 14px (`text-base lg:text-sm`) e 12px (`lg:text-xs`) só para meta secundária, nunca para ação, navegação ou dado principal.
4. Texto corrido com entrelinha 1.5 e medida de 45 a 75 caracteres (`max-w-prose`, 65ch).
5. Label, cabeçalho de tabela, tag e item de menu usam a fonte do corpo, um degrau menor, sentence case, sem `uppercase` e sem `tracking-*`.
6. Títulos com `text-balance`, parágrafos com `text-pretty`, números que se comparam com `tabular-nums`.
7. Headings sem pular nível (h1, h2, h3) e um h1 por página.

**Tells que ela elimina:** Inter ou Geist por reflexo, monoespaçada em caixa-alta com underscore como "estilo tech", número por extenso em título, botão ou passo ("três passos" em vez de "3 passos"), hierarquia plana, eyebrow (rótulo pequeno que só anuncia o título abaixo), label em CAPS com letras espaçadas, uma palavra do título em outra cor, peso ou itálico, serifa itálica "editorial", tracking negativo esmagado, texto minúsculo de interface, parágrafo em caixa-alta, texto justificado, palavra órfã na última linha.

## Layout

**Habilidade: densidade é o design.**

1. Shell: barra superior por padrão. Sidebar só com mais de uns sete destinos, e ela vira menu abaixo de `lg`.
2. Coleção é tabela (`p-table`) antes de card. Card só para itens heterogêneos.
3. Uma camada de contenção: nunca card dentro de card. Agrupe com espaço, tipografia e divisores.
4. Espaço só da escala Tailwind (`p-4`, `gap-6`); nada de `p-[13px]`. Relacionados ficam perto, grupos se separam com mais espaço, e um título tem mais espaço acima do que abaixo. Ritmo variado: não o mesmo `gap` em tudo.
5. Container centralizado e limitado (`max-w-7xl mx-auto`); tela de dados densa pode usar a largura toda. Gutter lateral de pelo menos 16px (`px-4`) no celular.
6. Sem scroll horizontal de 320 a 1920px. Nada de `w-screen` ou `100vw` em container; tabela larga rola dentro do próprio container (`[scrollable]="true"`). Altura de tela com `min-h-dvh`/`h-dvh`, não `h-screen`.
7. Toda região que carrega dados desenha quatro estados: carregando (`p-skeleton` no formato do conteúdo), vazio (o que pertence ali, por que importa e a ação que preenche), erro (o que quebrou e o que fazer) e cheio. A facade expõe esse estado como signal; o componente só renderiza.
8. Estado navegável vive na URL: filtros, aba ativa, paginação.
9. Modal é a última resposta, depois de edição inline e disclosure.
10. Mobile-first e alvo de toque de 44px: `responsive_design_guide.md`.

**Tells que ela elimina:** o template "hero, três features, CTA, rodapé", grade de cards idênticos (ícone em quadrado, título, texto), cards encostados na borda do scroller, colunas de abertura desequilibradas, texto colado na borda da viewport, padding apertado, conteúdo estourando o container, menu ou popover cortado por `overflow`.

### Escopo público (marketing)

Vale além do acima, só em `public/` e landing:

- Na primeira dobra (1280×800) cabem headline (até 7 palavras), uma frase de apoio (até 12 palavras), uma ou duas ações e o foco do visual, sem rolar. Altura do hero em `dvh`, nunca `vh`.
- Cerca de 80 palavras por tela de 900px. A página fica cheia com escala e imagem real, não com mais texto.
- A página nasce do trabalho do visitante (agendar, comprar, assinar): a ação fica onde a categoria a coloca e a página termina nela. Nada de faixa de e-mail no fim por reflexo.
- Mostrar em vez de descrever: print real do produto, depois o produto construído, depois nada. Nunca ilustração SVG genérica, bloco de gradiente no lugar da foto ou moldura de navegador desenhada à mão.
- Em 1920px o container continua limitado: os gutters crescem, as grades não ganham colunas.

## Elevation & Depth

**Habilidade: profundidade por camadas tonais.**

1. Hierarquia por degraus de `surface` (fundo, container, elevado), não por sombra.
2. Uma superfície se define por borda ou por sombra, nunca pelas duas. Borda de 1px com sombra larga é o "ghost card".
3. Sombra além do default dos componentes PrimeNG só para camada real: overlay, dropdown, dialog (o Aura já cuida). No dark, nenhuma sombra decorativa. O `p-card` já vem com sombra sutil: não some borda a ela (ver D7).
4. Sem `backdrop-blur` ou glassmorphism decorativo, sem glow, sem fundo de grid ou listras decorativas.

## Shapes

**Habilidade: raio proporcional.**

1. Escala do Aura (front matter). Controles e campos usam `md` (6px, `rounded-md`). Cards usam `xl` (12px, default do `p-card`). `full` só para pill, avatar e badge.
2. Um raio por nível de aninhamento; o interno nunca é maior que o externo.
3. Borda de 1px em `surface-200` (`dark:surface-700`). Faixa lateral grossa (`border-l-4`) só para status real, e para isso existe `p-message`.

**Tells que ela elimina:** raio enorme em card pequeno (`rounded-3xl`), borda de acento grossa em card arredondado, sombra dura deslocada (neobrutalismo) sem decisão de sistema.

## Motion & Micro-interaction

**Habilidade: movimento é estado.**

1. Movimento e geometria só por `transform` e `opacity`; nunca animar `width`, `height`, `top`, `left`, `margin` ou `padding`. Cor, fundo e borda podem transicionar (é o que o Aura faz). Nunca `transition-all`.
2. Duração do Aura (200ms) para mudança de estado. Nada orquestrado em tela de app. Sem ripple (desligado no `app.config.ts`): é decoração de tema, não estado. No escopo público, no máximo um elemento animado na entrada, abaixo de 300ms.
3. Todo movimento respeita `prefers-reduced-motion` (`motion-safe:` e `motion-reduce:`).
4. Conteúdo visível por padrão: nunca `opacity-0` esperando animação de entrada ou JS.
5. Em componente próprio, o anel de foco aparece na hora, sem transição. O `p-button` transiciona `outline-color` em 200ms; aceito, não sobrescreva.
6. Sucesso visível dispensa toast. `p-toast` é para falha e para efeito invisível ("Exportação iniciada. O arquivo chega por e-mail.").

**Tells que ela elimina:** easing com bounce ou elástico em ação de rotina, ponto de status pulsando (`animate-pulse`/`animate-ping` fora de skeleton), marquee automático, cursor piscando em texto estático, hover que escala imagem, o mesmo "lift" em todo card, reveal em scroll numa tela de app.

## Voice & Content Strategy

**Habilidade: a copy diz o que o produto faz.** Em pt-BR.

- **Tom default:** preciso, calmo, utilitário. Sem exclamação, hipérbole ou enchimento.
- **Caixa:** sentence case em título, botão, label e menu ("Salvar alterações", não "Salvar Alterações").
- **Botões:** verbo mais o objeto do resultado ("Criar cliente", "Exportar CSV"). Nunca "OK", "Enviar" ou "Clique aqui"; nunca "Saiba mais" ou "Começar agora" como segunda ação genérica.
- **Proibido em UI:** "revolucionário", "inovador", "potencialize", "alavanque", "turbine", "eleve", "desbloqueie", "transforme", "solução robusta", "solução completa", "de ponta", "de próxima geração", "líder de mercado", "experiência única", "sem esforço", "perfeito". Também aberturas de enchimento ("No mundo de hoje", "Feito para equipes modernas"), a cadência "Não é X. É Y." repetida, travessão em quase toda frase e chamar algo de "teatro" no lugar de explicar.
- **Dado de exemplo** ("Fulano", "Empresa XYZ", "Lorem ipsum") nunca chega a produção.
- **Vazio:** o que falta, por que importa, uma ação. "Nenhuma fatura neste mês. Importe o extrato para conciliar." com o botão "Importar extrato". Nunca só "Nenhum resultado".
- **Erro:** o que falhou e o que fazer, ligado ao campo (`aria-describedby`, `aria-invalid`). Nunca "Ocorreu um erro".
- **Placeholder** mostra formato ("01/01/2026"), nunca substitui o label.
- **Números e datas** pelos pipes com `LOCALE_ID` pt-BR (`date: 'dd/MM/yyyy'`, `currency: 'BRL'`), com espaço não separável entre número e unidade.
- **Cada fato uma vez, onde trabalha.** O mesmo rótulo repetido no mesmo card, ou a última linha de uma seção repetindo o título, é eco.
- **Pontuação de template:** sem string de meta com pontos médios ("A · B · C"), sem seta colada em link ("Ver mais →"), sem emoji no lugar de ícone. Título curto, com verbo e falando com uma pessoa, não uma fila de substantivos descrevendo a categoria do produto.

## Components

Mapeamento para PrimeNG; sintaxe em `primeng_best_practices.md`.

- **Botões:** um `p-button` preenchido por tela (um dialog conta como tela). Secundário com `severity="secondary"`, `[outlined]="true"` ou `[text]="true"`; nunca dois preenchidos lado a lado. Destrutivo com `severity="danger"` contornado, salvo quando excluir é a única ação. Carregando com `[loading]="true"`: o label continua legível e a largura não muda. Duas alturas no máximo.
- **Campos:** label visível sempre (`<label for>` acima, `p-floatlabel` ou `p-iftalabel`). Campo e botão adjacente com a mesma altura. Erro com `[invalid]` e a mensagem na linha de ajuda, que reserva altura (`min-h-5`) para não deslocar o layout. Validação no blur depois do primeiro toque. Submit habilitado até a requisição começar; falha de submit foca o primeiro campo inválido.
- **Tabelas (`p-table`):** cabeçalho em sentence case, sem caps; só linhas horizontais; sem card em volta só para ter borda; números com `tabular-nums` e alinhados à direita. No celular, a coluna que identifica a linha e a que age sobre ela continuam visíveis (primeira coluna congelada, ou linhas reempilhadas).
- **KPIs:** número e rótulo em `tabular-nums`, sem ícone em quadrado, sem gradiente, sem seta de tendência que ninguém mediu. O número vem da facade, nunca é inventado.
- **Cards (`p-card`):** conteúdo heterogêneo, nunca aninhado, nunca em grade de três iguais com ícone acima do título.
- **Overlays:** `p-dialog` por último. `p-confirmdialog` para ação destrutiva irreversível, nomeando o objeto ("Excluir o cliente Padaria Central?"). Ação reversível prefere desfazer por 5 a 10 segundos a pedir confirmação. Select, menu e popover dentro de container com `overflow` usam `appendTo="body"` para não serem cortados.
- **Tags e badges (`p-tag`, `p-badge`):** sentence case, só para estado real.
- **Ícones:** uma biblioteca só. Os docs de `.agent/System/` usam classes `pi pi-*`, mas o pacote `primeicons` não está instalado (ver D6); o PrimeNG usa SVGs internos. Ícone ao lado do texto, nunca num quadrado colorido acima do título. SVG decorativo com `aria-hidden="true"`; botão só com ícone leva `aria-label`.
- **Componentes próprios (`ui-*`):** oito estados: padrão, hover, `:focus-visible`, ativo, desabilitado (opacidade, `cursor-not-allowed` e o atributo nativo juntos), carregando, erro, sucesso. Faltou um, não terminou.

## Do's and Don'ts

Checklist do revisor. Cite os IDs em review e em waiver.

### Piso (P): nunca dispensável

- **P1** Cor, fonte, raio, tamanho de fonte e espaço só por token (classes do preset e da escala Tailwind). Sem hex ou rgb, sem `[style.*]` e sem valor arbitrário (`bg-[#1a2b3c]`, `p-[13px]`) fora do `theme.ts`.
- **P2** Contraste: texto 4.5:1; texto grande, ícone, anel de foco e borda de campo 3:1. Nos dois modos.
- **P3** Todo elemento interativo tem foco visível por teclado, com 3:1. Nunca `outline-none` sem substituto.
- **P4** Todo movimento tem alternativa `prefers-reduced-motion`, e o conteúdo aparece sem animação nem JS.
- **P5** Nunca `transition-all`; nunca animar propriedade de layout.
- **P6** Sem scroll horizontal entre 320 e 1920px.
- **P7** Toda região que carrega dados tem os estados carregando, vazio, erro e cheio.
- **P8** Nunca métrica, depoimento, logo de cliente ou contagem inventados. O dado vem da facade ou da API, ou não aparece.
- **P9** Nunca sucesso falso: "Salvo" ou "Enviado" só depois de uma resposta real de sucesso.
- **P10** Ação destrutiva irreversível pede confirmação nomeando o objeto.
- **P11** Label visível em todo campo, erro ligado ao campo por `aria-describedby`, heading sem pular nível, SVG decorativo com `aria-hidden`, botão só com ícone com `aria-label`.
- **P12** Imagem com arquivo real, `alt` e dimensões. Nunca `src` vazio ou placeholder em produção (inclui avatar de iniciais em círculo colorido e caixa cinza no lugar de logo).
- **P13** Nenhum tema pré-definido em produção: `colors.brand` definido, `brandPalette` do `theme.ts` trocada e tabela de contraste refeita. Nunca paleta de framework ou de exemplo como identidade.

### Reflexo (R): corrija ou dispense por escrito

- **R1** Card dentro de card.
- **R2** Grade de cards idênticos, ícone em quadrado acima do título, faixa lateral colorida sem status.
- **R3** Gradiente decorativo (roxo para azul, ciano no escuro, texto em gradiente), glow, halo, glassmorphism.
- **R4** Eyebrow. Teste: apague a linha; se nada se perdeu além do nome do que vem a seguir, era eyebrow.
- **R5** Label, cabeçalho, tag ou menu em `uppercase` ou com `tracking-*`.
- **R6** Uma palavra do título destacada por cor, peso ou itálico.
- **R7** Primária fora de ação primária, seleção ou estado; mais de um botão preenchido por tela.
- **R8** Cor escolhida sem decisão de produto: paleta padrão do framework (`indigo-500`, `violet-600`, `sky-500`, `emerald` do Aura), cor "bonita" escolhida pelo agente, ou cor local aplicada enquanto o tema ainda é o placeholder.
- **R9** Copy proibida (ver Voice): buzzword, "Não é X. É Y.", travessão em excesso, botão genérico, dado de exemplo.
- **R10** Toast comemorando um efeito que o usuário já está vendo.
- **R11** Bounce ou elástico, pulso em status estático, marquee, reveal em scroll numa tela de app.
- **R12** Borda e sombra larga na mesma superfície; sombra decorativa no dark.
- **R13** Modal onde edição inline ou disclosure resolve.
- **R14** Filtro, aba ou paginação fora da URL.
- **R15** `h-screen` ou `100vh` no lugar de `dvh`.
- **R16** Sidebar por reflexo, com menos de uns sete destinos.
- **R17** O mesmo espaçamento entre tudo; título mais perto do bloco anterior do que do próprio conteúdo.
- **R18** Mais de três pesos, mais de duas famílias, display face em label, botão ou dado.
- **R19** Escopo público: hero fora da dobra, mais de 80 palavras por tela, template hero com três features e CTA, faixa de e-mail no fim por reflexo, mock desenhado onde cabia um print real.

### Acabamento (A): reportar e responder

- **A1** `text-balance` em títulos e `text-pretty` em parágrafos (sem palavra órfã).
- **A2** `tabular-nums` em números que se comparam.
- **A3** Aspas curvas e reticências verdadeiras (…) na copy.
- **A4** Linha de ajuda de campo com altura reservada.
- **A5** Linha flex com alturas diferentes e sem `items-center`.
- **A6** Item sozinho na última linha de uma grade.
- **A7** `::selection` e `caret-color` no tema quando a paleta for do produto.
- **A8** Texto espremido em coluna estreita (menos de uns 16 caracteres por linha).
- **A9** Mais de uma receita de botão primário na mesma tela.

## Fluxo do agente

**Habilidade-mãe: projetar antes de codar, verificar com olho frio.**

0. **Pré-voo.** Leia este arquivo, o `theme.ts` e os componentes vizinhos da feature. Se `colors.brand` ainda for `"undefined"` e a tarefa pedir identidade visual, pare e pergunte; não invente tema. Identifique o escopo (app ou público) e as regiões que carregam dados.
1. **Material.** Liste o que é real (dados da API, textos do usuário, prints do produto) e o que falta. O que falta fica ausente ou vira um slot vazio declarado, nunca é inventado. Se faltar o essencial (público, a ação principal da tela, o material, o tom), pergunte uma vez, numa mensagem só. Se o usuário mandar seguir, infira e declare as inferências numa linha.
2. **Plano da tela.** O trabalho (a ação que a tela existe para permitir), o objeto-assinatura, a composição e os estados. Teste do espelho: um produto vizinho da mesma categoria receberia exatamente esta tela? Se sim, mude uma decisão e diga qual.
3. **Crítica antes do código.** Nota de 1 a 5 em Hierarquia (sobrevive a apertar os olhos), Especificidade (não serviria a outro produto), Contenção (algo de que você gostava foi cortado) e Execução (passaria no Piso de primeira). Abaixo de 3, revise o plano antes de escrever código.
4. **Construção.** Tokens, componentes PrimeNG, facade com o estado. Os estados vêm antes do caminho feliz.
5. **Varredura.** Percorra o [Do's and Don'ts](#dos-and-donts) no diff. Renderize em 375, 768, 1280 e 1920px, claro e escuro (MCP `chrome-devtools` ou `@e2e-tester`). Calcule o contraste de todo par de cor novo.
6. **Revisão de contexto fresco.** Quem construiu é o pior revisor. Mande ao subagente revisor só os screenshots, o diff e este arquivo, sem a sua justificativa. Registre o resultado real no PR: `Piso: 0 falhas | Reflexo: 2 (1 waiver: R7) | Acabamento: 3 respondidos`. Aprovação fabricada também é slop.

## Desvios conhecidos

Débitos do template atual. Não os copie para código novo.

**Regra interina:** enquanto um desvio estiver aberto, use o componente PrimeNG como está, cite o ID do desvio no relatório ou no PR e não corrija localmente (cor sobrescrita no componente viola P1). A correção acontece uma vez, no `theme.ts` ou no doc, e este arquivo é atualizado no mesmo commit.

| # | Desvio | Regra | Correção proposta |
| --- | --- | --- | --- |
| D5 | `responsive_design_guide.md` usa `min-h-screen` | R15 | `min-h-dvh` |
| D6 | `primeng_best_practices.md` e `responsive_design_guide.md` usam `pi pi-*`, mas `primeicons` não está instalado: o ícone não renderiza | P12, Components | instalar `primeicons` como a biblioteca única, ou trocar os exemplos |
| D7 | `p-card` traz sombra por padrão nos dois modos | Elevation & Depth | aceitar no claro (sutil, sem borda); no dark, zerar a sombra do card no preset |

Resolvidos em 14/12/2026: D4 (paleta sky/slate/zinc pré-definida removida do `theme.ts`; primária e superfícies viraram placeholder acromático `neutral`, uma família só nos dois modos), seletor de dark mode unificado em `.p-dark` (Tailwind usava `.dark`, PrimeNG `.p-dark`) e `ripple` desligado. Em 30/11/2026: D1, D2 e D3 (contraste de primário, anel de foco e `danger`); D1 e D2 ficaram obsoletos com o placeholder, D3 continua no `theme.ts`.

## Fontes

Lidas em 14/12/2026, com conteúdo parafraseado: [paralect.com/blog/signs-of-ai-slop-in-design](https://www.paralect.com/blog/signs-of-ai-slop-in-design) (21 sinais; daqui vieram monoespaçada em label, número por extenso, título feito de substantivos, avatar de iniciais e o limite de 300ms na entrada). Lidas em 30/11/2026, com conteúdo parafraseado: [impeccable.style/slop](http://impeccable.style/slop/) (catálogo de 68 tells) e as docs de detector, design-system e config; [nutlope/hallmark](https://github.com/nutlope/hallmark) (`SKILL.md`, `references/gates.md`, `flow.md` § App screens, `interaction-and-states.md`, `craft.md`, `dark-mode.md`, `design-md.md`); formato em [google-labs-code/design.md](https://github.com/google-labs-code/design.md). Não lidos: o artigo do Medium "10 skills that kill AI slop" (HTTP 403) e a thread do r/ClaudeDesign (fetch bloqueado). Nada aqui é atribuído a eles.

Ferramentas compatíveis, não instaladas: `npx impeccable detect` lê este arquivo para apontar fonte, cor, raio e tamanho fora do sistema; o hallmark trata o `DESIGN.md` da raiz como sistema travado. Avalie antes de adotar.
