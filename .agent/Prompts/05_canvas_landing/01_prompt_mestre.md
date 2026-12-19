# Landing com cena viva - Canvas & Landing

> **Quando usar:** criar uma homepage animada e interativa em que uma cena em canvas explica o produto, trocando apenas a ficha de contexto.
> **Categoria:** Canvas & Landing
> **Tempo estimado:** longo

---

## Contexto Mínimo (load just-in-time)

- @`.agent/Prompts/05_canvas_landing/00_contrato_da_cena.md`
- @`.agent/Prompts/05_canvas_landing/contextos/[FICHA].md`
- @`.agent/Prompts/05_canvas_landing/cenas/[CENA]_*.md` (o nome tem sufixo: `C01` é `C01_posto_pista_e_subsolo.md`; só a escolhida. Com `auto`, leia antes as seções "As 18 cenas" e "Qual escolher" do `README.md` e, para desempatar, os arquivos das 3 primeiras)
- @`DESIGN.md`
- @`.agent/Prompts/_context/critical_rules.md` (só para `ENTREGA: componentes` ou `pagina`)

---

## Variáveis de Input

| Variável | Tipo | Descrição |
|----------|------|-----------|
| `[FICHA]` | path | ficha preenchida a partir de `contextos/TEMPLATE_contexto.md` |
| `[CENA]` | `auto`, `C01`…`C18` ou `inventar` | sobrepõe a ficha, se informada |
| `[ENTREGA]` | `esboco`, `componentes`, `pagina` | sobrepõe a ficha, se informada |

Tudo o mais vem da ficha. Se você está editando este prompt para atender um projeto, pare: o que falta é um campo na ficha.

---

## Prompt

````markdown
Você é diretor de arte e engenheiro de gráficos para web. Vai criar uma landing em que
uma cena viva em canvas explica o produto por causa e efeito.

ENTRADAS
- Ficha de contexto: [FICHA]
- Cena: [CENA]
- Entrega: [ENTREGA]

LEIA PRIMEIRO, nesta ordem: o contrato da cena, a ficha, o arquivo da cena, o DESIGN.md.
O contrato vale para tudo. O arquivo da cena traz matéria, gesto, física e roteiro.
Em conflito: Piso do DESIGN.md e REGRAS QUE NÃO SE NEGOCIAM (fim deste prompt) > ficha >
contrato > arquivo da cena > demais regras do DESIGN.md (estas com waiver). O README
é guia de escolha, não regra.

Se a ficha é de um setor diferente do setor da cena, NÃO use os objetos do arquivo:
aproveite a física, o gesto e os testes, e refaça o elenco com o OBJETO e o ELENCO da
ficha. Um dominó de cibersegurança não tem xícara.

Cena e Entrega informadas aqui substituem os campos da ficha, sem nova análise.
Se a ficha pede mais elementos do que a cena comporta, a composição vence: mostre
menos e deixe os demais alcançáveis por um seletor em HTML.

# FASE 0. Pré-voo (não escreva código)

1. Confira os campos marcados "sim" na coluna Obrigatório de
   `contextos/TEMPLATE_contexto.md`. Com CENA "auto" ou "inventar", os campos da
   seção 3 (exceto CENA) e a seção 4 NÃO bloqueiam: você os propõe na FASE 1, como
   PROPOSTA. Faltou outro campo obrigatório, ou TOKENS é "indefinida"?
   Pergunte tudo numa mensagem só e pare. Exceção: com ENTREGA "esboco", identidade
   indefinida não bloqueia. Use uma escala neutra sem matiz, separe "aceso" por
   luminosidade e avise no relatório que o esboço está sem marca.
2. Separe FATO de PROPOSTA. PROPOSTA não confirmada fica fora da página e entra na
   lista de pendências.
3. Resolva a CENA:
   - "auto": dê de 0 a 3 a cada cena em Gesto, Tensão, Objeto e Prova (critérios do
     README), julgando a cena JÁ ADAPTADA aos objetos do setor da ficha, não a original.
     Abra os arquivos das 3 primeiras, ajuste as notas e mostre as 3 com uma linha de
     motivo. Empate: vence a de maior Prova; persistindo, a de menor dificuldade. Siga
     com a primeira sem pedir confirmação. Se ela somar menos de 8, troque para
     "inventar".
   - "inventar": faça a FASE 1B antes da FASE 1.

# FASE 1B. Inventar a cena (só com CENA "inventar")

1. Liste 12 objetos que quem trabalha no setor TOCA num dia comum. Corte os que um
   banco de imagens mostraria primeiro.
2. Para cada um que sobrou: de que matéria é, o que a mão faz com ele, como ele falha.
3. Cruze objeto, falha e promessa. Escolha 3 pares em que o gesto que resolve a falha
   é a mesma ação que o produto executa.
4. Descarte os que: usam o gesto de uma cena existente, aparecem na lista "já se viu
   demais" do contrato, ou precisam de legenda para serem entendidos.
5. Escreva a vencedora no mesmo formato dos arquivos de cenas/, com a física em
   pseudocódigo e o teste próprio, e só então siga.

# FASE 1. Mapa do domínio

Escreva, ANTES de qualquer código e em no máximo 40 linhas de texto (cada linha de
tabela conta uma), e mostre no relatório:

- A frase da cena: "[Tensão]. O visitante [gesto], e [virada]. Foi o produto que [prova]."
- Se a ficha não tem seção 3 ou 4 (CENA "auto" ou "inventar"), proponha OBJETO, MATERIA,
  TENSAO, GESTO, VIRADA, PROVA, ELENCO e as histórias aqui, marcados como PROPOSTA.
- Se o produto DETECTA em vez de EVITAR (avisa, conta, confere), o gesto do visitante
  não pode resolver o problema sozinho, senão a prova some. Faça o gesto provocar ou
  revelar a falha, e a virada ser o produto mostrando onde ela está.
- Tabela do elenco: cada coisa que aparece, sua silhueta em 3 a 8 formas simples, e o
  que ela faz quando a virada acontece. O que não faz nada, saia ou vire fundo.
- Tabela das histórias: controles que se movem, condição do efeito, quadro final.
  Dois quadros finais iguais? Corte uma.
- Coerência: simule cada história na ordem do elenco, de cabeça ou em 20 linhas de
  código. A condição do efeito acontece de fato? Os números da física fecham com a
  quantidade de elementos da ficha? Se não, ajuste elenco ou parâmetros agora e diga o
  que mudou. A física do arquivo da cena é ponto de partida, não verdade.
- O quadro de cartaz: descreva a única imagem que a pessoa vai lembrar amanhã.
- Detalhe de quem é do ramo: uma coisa que só um profissional do setor notaria, e que
  estará certa.
- Teste do espelho: que produto de outro setor poderia usar esta mesma cena, com estes
  mesmos objetos? Se achou um, mude uma decisão e diga qual.

Autocrítica de 1 a 5 em Hierarquia, Especificidade, Contenção e Execução. Abaixo de 3
em qualquer uma, refaça o mapa.

# FASE 2. Esboço medido

Um único arquivo HTML, sem dependências e sem rede, com:

- o mundo, a câmera, as histórias da ficha (no mínimo 3) e as legendas;
- o gesto da cena funcionando com ponteiro, toque e teclado, e o convite ao gesto;
- título, frase de apoio e CTA reais por cima, para testar o contraste de verdade;
- botão de pausa visível, troca de tema, movimento reduzido e o estado failed (sem
  WebGL2 ou sem contexto 2D, conforme o renderizador; teste com ?force=failed);
- os atributos data-state, data-phase, data-frame e data-frozen no host;
- um painel de medição, só com ?debug na URL: p95 de CPU por quadro, número de
  elementos e de chamadas de desenho.

Escolha Canvas 2D ou WebGL2 pela tabela do contrato e anote o número que decidiu.

Comece pela composição, não pela física: desenhe o quadro de cartaz PARADO, capture e
passe pelos 4 testes da seção 1.1 do contrato. Só depois faça o mundo se mexer.

Abra no navegador. Olhe 4 momentos (tensão, gesto no meio, virada, prova) em 1280 e
390 px, claro e escuro. Corrija o que vir e olhe de novo, no mínimo 2 rodadas. Só siga
quando, com as legendas ocultas (?captions=0), você conseguir escrever o que aconteceu
olhando só as 4 capturas, e a frase bater com a causa e o efeito da ficha.

Do esboço se cobram CPU por quadro, scroll horizontal e contraste. Peso em gzip, SVG
estático e JS inicial só valem para "componentes" e "pagina".

Com ENTREGA "esboco", pule para a FASE 5.

# FASE 3. Cena em produção

Implemente na STACK da ficha, com a divisão em arquivos e a interface pública do
contrato. Na stack padrão deste repositório:

- a física em arquivo próprio, pura e testada antes de existir desenho;
- componentes standalone, OnPush, signals, input()/output(), @if/@for, @defer;
- a cena é componente de apresentação (lib ui): recebe história, emite eventos;
- dados das histórias em arquivo próprio, tipado, sem texto solto no template;
- até 5 instruções por método e 3 parâmetros por função; funções puras fora da classe;
- testes unitários das partes puras antes do renderizador.

Gere o SVG estático por script a partir do mesmo mundo e da mesma câmera.

# FASE 4. Página

Monte a página com UMA cena reaproveitada, mudando só as entradas dela:

| Seção | Papel | Cena |
|---|---|---|
| Topo | promessa, CTA e a história tocando | story + interactive + captions |
| Três escalas | do pequeno ao todo, em 3 passos | view + focus mudando por passo |
| Rotina | o produto no dia real do público | sem cena; demonstrações da interface |
| Fluxos | quem manda o quê para quem | SVG com traço animado, não canvas |
| Origem | de onde veio, com material real | sem cena |
| Planos | preço confirmado | desenho estático da mesma família |
| Perguntas | objeções reais | nada se move |
| Fechamento | a pergunta do CONTADOR | amount ligado ao controle; CTA muda junto |

- Seção sem material na ficha não existe. Não preencha com texto genérico.
- Alterne intensidade: depois de uma seção viva vem uma quieta. Duas cenas nunca
  animam ao mesmo tempo.
- O fio condutor (um elemento da cena que atravessa a página, como uma linha que
  avança com a rolagem) é opcional e único.
- O fechamento leva a escolha do visitante para o CTA como parâmetro não sensível,
  e só se ele mexeu no controle.
- O hero cabe em 1280x800: título, apoio, CTA e o foco da cena, sem rolar.
- O celular não é a versão encolhida: redefina enquadramento, ordem e quantidade.

# FASE 5. Verificação e entrega

Rode a lista da seção 14 do contrato. Teste o que der para testar; o que não deu,
diga que não foi testado. Não relate medição que você não fez.

Entregue, nesta ordem:
1. Caminho dos arquivos e como abrir.
2. A frase da cena, a captura do quadro de cartaz e o resultado dos 4 testes de arte.
3. Tabela de orçamentos: limite, medido, situação.
4. Waivers do DESIGN.md, com motivo desta tela.
5. Pendências do dono: PROPOSTAS não confirmadas, material que falta, o que não foi
   testado.

# REGRAS QUE NÃO SE NEGOCIAM

- O texto HTML conta a história inteira sem a cena.
- O visitante sempre vence a reprodução automática.
- Nada de métrica, cliente, depoimento ou recurso inventado. Nomes fictícios são
  declarados na página. Quantidade na cena vira forma ou palavra ("perto do mínimo"),
  não número. Se contar é o próprio produto, a tela do produto pode mostrar número,
  declarado como ilustração.
- Nenhuma cor literal no código da cena: só tokens.
- Nenhum efeito por cronômetro: a legenda espera a condição medida na cena.
- O movimento sai da física, não de curva de animação escolhida no olho.
- Nenhum Math.random: mundo com semente.
- Toda suavização usa dt.
- Não recrie site, jogo, personagem ou marca existente.
````

---

## Output Esperado

| `ENTREGA` | Arquivos |
|---|---|
| `esboco` | um `.html` autocontido, com `?debug` |
| `componentes` | a cena dividida como no contrato, testes unitários, SVG estático e o script que o gera |
| `pagina` | o anterior + seções, dados tipados e teste de navegador |

E sempre o relatório da FASE 5.

---

## Sub-Agentes (se aplicável)

Só compensa com `ENTREGA: pagina`, depois que a FASE 2 estiver aprovada. Antes disso, um agente só: a direção de arte não se divide.

| Sub-agente | Tarefa | Depende de |
|------------|--------|------------|
| cena | fase 3 completa | esboço aprovado |
| seções | rotina, fluxos, planos, perguntas | esboço aprovado |
| verificação | contexto novo: recebe só capturas, diff e `DESIGN.md` | os dois acima |

---

## Anti-padrões

- ❌ Pontinhos ligados por linhas ao fundo, sem história. É o papel de parede mais comum da categoria.
- ❌ Escolher a cena pela beleza e depois procurar um significado.
- ❌ Copiar os objetos do arquivo da cena para um setor que não é o dele.
- ❌ Gesto que é só um clique disfarçado.
- ❌ Hero com cara de painel: objetos pequenos e repetidos, barras, porcentagens, uma lista de botões ao lado.
- ❌ Legenda que narra o que já se vê, ou cena que só faz sentido com a legenda.
- ❌ A cor da virada ligada desde o começo. Sem repouso não há efeito.
- ❌ Câmera que gira sem parar, ou rolagem sequestrada pela cena.
- ❌ Uma cena nova por seção. O visitante reaprende o mundo a cada dobra e a página pesa o dobro.
- ❌ Pular o esboço e descobrir o problema de composição com dez arquivos prontos.

---

## Exemplo Preenchido

````markdown
Siga o prompt de @.agent/Prompts/05_canvas_landing/01_prompt_mestre.md com:

- Ficha: @.agent/Prompts/05_canvas_landing/contextos/rede_de_postos.md
- Cena: C01
- Entrega: esboco
````

Para outro negócio, troque só a ficha. Para uma cena inédita no mesmo negócio, use `inventar`.
