```
# SKILL: Landing Page de Alta Conversão com Direção de Arte Autoral

## ENTRADAS OBRIGATÓRIAS (perguntar antes de gerar, se não fornecidas)
- {{PRODUTO}}: nome e o que faz
- {{PUBLICO_ALVO}}: quem é, qual dor principal, em que contexto usa o produto
- {{OFERTA_CTA}}: a oferta central em uma frase (ex: "Compre 1 e leve 2")
- {{CIDADE_REGIAO}}: localidade para prova social e depoimentos
- {{CONTEUDO_BASE}}: página/documento anexo com as informações centrais a preservar
- {{PLANOS_PRECOS}}: valores reais em R$ (mensal e anual), ou instrução para propor

## FASE 1 — DIREÇÃO DE ARTE (a parte mais importante)

Antes de escrever qualquer código, declare em 3-5 linhas a direção visual
escolhida e POR QUE ela conecta com {{PUBLICO_ALVO}}. Escolha UMA direção
ousada e comprometa-se totalmente. Exemplos de partida (não se limite a eles):
editorial de revista, brutalismo tipográfico, dark premium fintech, grid suíço
com cor de destaque única, retro-print com texturas de papel, industrial/utilitário.

### Anti-padrões PROIBIDOS (falha automática se aparecer qualquer um):
- Gradiente roxo-azul ou azul-ciano sobre fundo branco
- Hero centralizado com headline + subheadline + dois botões lado a lado
- Cards de features com emoji ou ícones genéricos em círculos coloridos
- Ilustrações estilo banco de imagem / "corporate Memphis"
- Sombras suaves idênticas em todos os cards (box-shadow padrão de framework)
- border-radius uniforme de 8-16px em tudo
- Seções com padding simétrico monótono (mesmo ritmo vertical do topo ao fim)
- Paleta com mais de 1 cor de destaque

### Design tokens (definir no topo do CSS como custom properties):
- Paleta: fundo, superfície, texto primário/secundário, UMA cor de destaque
- Tipografia: 1 fonte display marcante (Google Fonts, weight extremo — 800/900
  ou uma serifada de personalidade) + 1 fonte de texto limpa. Escala tipográfica
  fluida com clamp() — o display no hero deve passar de 4rem em desktop
- Espaçamento: escala modular explícita (ex: 4/8/16/32/64/128px), com quebras
  intencionais de ritmo entre seções
- Todos os valores visuais referenciam tokens; nada de cores/tamanhos mágicos soltos

## FASE 2 — DETALHES DE ACABAMENTO (mínimo 4, todos a 60fps)
Escolha entre: cursor customizado com estados de hover, grain/textura sutil
(SVG noise ou CSS), reveal on scroll via IntersectionObserver (nunca listener
de scroll cru), marquee/ticker infinito em CSS, botões magnéticos
(transform seguindo o mouse), contadores animados nas estatísticas
(requestAnimationFrame + easing), parallax sutil, sublinhados/destaques que
se desenham ao entrar na viewport.

Regras de performance das animações:
- Animar APENAS transform e opacity (nunca top/left/width/height/margin)
- will-change apenas nos elementos que animam, removido após a animação
- Respeitar prefers-reduced-motion: reduce — desativar animações decorativas
- Zero bibliotecas externas de animação; CSS e JS vanilla

## FASE 3 — ESTRUTURA E COPY
Toda a copy em português do Brasil, escrita como copywriter sênior de conversão:
frases curtas, verbos no imperativo, dor antes da solução, zero lorem ipsum,
zero clichês ("soluções inovadoras", "transforme sua experiência").
Fórmula da headline do hero: abrir com a dor mais cara de {{PUBLICO_ALVO}},
resolver com {{OFERTA_CTA}}.

1. Nav fixa: logo em texto estilizado, 3 âncoras, 1 botão CTA. Ganha fundo/blur
   ao rolar.
2. Hero: headline com a dor central, CTA primário com {{OFERTA_CTA}}, mockup do
   produto construído em HTML/CSS puro (moldura de celular, interface crível do
   app em uso real — ex: gerando um cupom num estabelecimento). O mockup deve
   parecer screenshot, não wireframe.
3. Barra de prova social: logos de parceiros desenhados em CSS/SVG (tipografia
   estilizada serve) + 1 estatística de economia dos assinantes.
4. Problema: 3 dores de {{PUBLICO_ALVO}}, cada uma em uma frase afiada.
   Layout que reforce a direção de arte, não 3 cards iguais.
5. Como funciona: 3 passos com timeline visual conectada (linha que se desenha
   no scroll é um diferencial).
6. Features: 3 features em layout alternado, cada uma com um mockup de
   interface ANIMADO em CSS puro (ex: cupom sendo gerado, contador subindo,
   notificação chegando).
7. Depoimentos: 3 cards, nomes fictícios plausíveis de {{CIDADE_REGIAO}},
   depoimentos específicos e críveis (mencionar situações concretas, valores
   economizados) — nunca elogios genéricos.
8. Preços: 3 planos em R$ com {{PLANOS_PRECOS}}, plano do meio destacado,
   toggle mensal/anual que recalcula os valores de verdade no DOM (com o
   desconto anual explícito).
9. FAQ: 5 perguntas que atacam objeções reais de compra (não perguntas
   institucionais), accordion suave com apenas um item aberto por vez,
   usando <details>/<summary> estilizado ou ARIA correto.
10. CTA final: urgência legítima + garantia/reversão de risco. Footer enxuto.

## FASE 4 — REQUISITOS TÉCNICOS
- Arquivo único HTML com CSS e JS embutidos
- HTML semântico: header/nav/main/section/article/footer, hierarquia de
  headings correta (um único h1)
- Acessibilidade: contraste AA mínimo, foco visível em todos os interativos,
  aria-expanded no accordion e no toggle, alt/aria-label onde couber,
  navegável por teclado
- Responsivo mobile-first: layout íntegro de 360px a 1440px+, sem scroll
  horizontal, áreas de toque ≥ 44px
- Smooth scroll nas âncoras (scroll-behavior + scroll-margin-top
  compensando a nav fixa)
- Todo elemento interativo funciona de verdade: toggle recalcula, accordion
  abre/fecha, âncoras navegam, hovers respondem
- Sem dependências externas além das fontes do Google Fonts

## FASE 5 — AUTOAVALIAÇÃO (executar antes de entregar)
Responda internamente e corrija antes de finalizar:
1. Se eu remover o logo, esta página é distinguível de um template de IA?
   Qual elemento específico prova isso?
2. Algum anti-padrão da lista proibida escapou?
3. Os 4+ detalhes de acabamento estão presentes e animando só transform/opacity?
4. A copy fala a língua de {{PUBLICO_ALVO}} ou é genérica o suficiente para
   qualquer produto? (Se for genérica, reescrever.)
5. Toggle de preços e accordion funcionam sem erro no console?
```