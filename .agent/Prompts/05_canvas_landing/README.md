# Canvas & Landing

> Prompts para gerar homepages em que **uma cena viva em canvas deixa o visitante resolver o problema do negócio com a mão**. São 18 cenas, de 18 setores, cada uma com uma matéria e um gesto que nenhuma outra usa.

---

## A ideia em 30 segundos

```
 FICHA DE CONTEXTO        CENA                  CONTRATO + PROMPT MESTRE
 (o negócio)         ×    (matéria e gesto) ×   (a engenharia)            =  landing animada
 muda sempre              você escolhe          não muda nunca
```

Quase todo site "animado" mostra pontinhos, globo ou ondas atrás do título. Aqui é o contrário: o seguro é um dominó que o visitante interrompe, a ótica deixa a tela fora de foco até ele girar a lente, a oficina só volta a funcionar quando ele encaixa a peça.

- **Trocou de negócio?** Troque só a ficha.
- **Nenhuma cena serve?** Use `inventar`: o prompt cria uma para o seu setor.
- **Nunca** edite o prompt mestre para atender um projeto.

---

## Como usar

**1. Copie** [`contextos/TEMPLATE_contexto.md`](./contextos/TEMPLATE_contexto.md) e preencha. As seções 3 (cena) e 4 (histórias) decidem a qualidade.

**2. Envie ao agente:**

````markdown
Siga o prompt de @.agent/Prompts/05_canvas_landing/01_prompt_mestre.md com:

- Ficha: @.agent/Prompts/05_canvas_landing/contextos/minha_ficha.md
- Cena: auto
- Entrega: esboco
````

**3. Avalie o esboço.** É um HTML único, que abre no navegador. Não convenceu? Troque a cena e mantenha a ficha.

**4. Aprovou?** Peça `componentes` (a cena na stack do projeto) ou `pagina` (a landing inteira).

Não vá direto a `pagina`. O esboço custa pouco, e problema de composição descoberto depois custa muito.

---

## As 18 cenas

| # | Setor | O visitante... | Matéria |
|---|---|---|---|
| [C01](./cenas/C01_posto_pista_e_subsolo.md) | Posto de combustíveis | **abre a válvula** antes de o tanque secar | líquido em corte |
| [C02](./cenas/C02_servidores_derrube_um.md) | Servidores e redes | **puxa a tomada** e não consegue derrubar o sistema | luz sob o piso |
| [C03](./cenas/C03_seguradora_domino.md) | Seguradora | **tira uma peça** e a queda para antes da casa | corpos que caem em cadeia |
| [C04](./cenas/C04_otica_lente.md) | Ótica | **gira a lente** até ler a placa do ônibus | luz e desfoque |
| [C05](./cenas/C05_confeccao_tecido.md) | Confecção | **puxa o pano**, que se risca, se costura e veste | tecido com peso |
| [C06](./cenas/C06_solar_arraste_o_sol.md) | Energia solar | **arrasta o sol** pelo céu, o telhado acende e o crédito aparece no medidor | sombra |
| [C07](./cenas/C07_viagens_livro_que_se_ergue.md) | Agência de viagens | **vira a página** e o destino se ergue em papel | papel dobrado |
| [C08](./cenas/C08_grafica_quatro_chapas.md) | Gráfica | **alinha as chapas** e a imagem aparece | tinta em retícula |
| [C09](./cenas/C09_escola_de_musica_areia.md) | Escola de música | **toca uma nota** e a areia forma uma figura | areia vibrando |
| [C10](./cenas/C10_cafeteria_leite.md) | Cafeteria | **despeja o leite** e faz o próprio desenho | fluidos que se misturam |
| [C11](./cenas/C11_fisioterapia_passo.md) | Fisioterapia | **nivela o quadril** e o rastro do passo se endireita | corpo em movimento |
| [C12](./cenas/C12_laboratorio_zoom.md) | Laboratório | **mergulha** da rua até a célula, sem corte | escala |
| [C13](./cenas/C13_financas_mobile.md) | Planejamento financeiro | **desliza o apoio** e o móbile se equilibra | peso e alavanca |
| [C14](./cenas/C14_mudancas_cabe_tudo.md) | Mudanças | **acomoda os móveis** e nada se mexe na freada | volumes empilhados |
| [C15](./cenas/C15_condominio_predio_em_corte.md) | Condomínio | **acende uma janela** e encontra a história | pequenas vidas |
| [C16](./cenas/C16_irrigacao_agua_acha_caminho.md) | Irrigação agrícola | **risca um canal** e o verde nasce na margem | água sobre relevo |
| [C17](./cenas/C17_paisagismo_um_ano_em_um_minuto.md) | Paisagismo | **passa os meses** até a sombra chegar ao banco | planta que cresce |
| [C18](./cenas/C18_manutencao_peca_que_falta.md) | Manutenção industrial | **encaixa a peça** e a fábrica acorda | engrenagens |

Cada arquivo traz o roteiro, a física em fórmulas, os controles por teclado, o que muda no celular, o que não fazer, um teste e uma ficha de partida.

---

## Qual escolher

### Meu setor está na lista

Use a cena dele.

### Meu setor não está na lista

Comece pela **emoção da promessa**, não pelo tema:

| O cliente quer sentir... | Cena | Serve também para |
|---|---|---|
| "não vai faltar" | C01 | saneamento, laticínio, cervejaria |
| "aguenta o tranco" | C02 | energia elétrica, hospital, telefonia de emergência |
| "parou antes do pior" | C03 | segurança do trabalho, suprimentos, recuperação de crédito |
| "agora eu enxergo" | C04 | auditoria, análise de dados, restauração de arte |
| "foi feito para mim" | C05 | estofaria, toldos, enxoval de hotel |
| "funciona na minha casa" | C06 | arquitetura, estufa, imobiliária |
| "já me vejo lá" | C07 | escola infantil, cenografia, embalagens |
| "vai sair certo" | C08 | estamparia, cartografia, comparação de exames |
| "eu consigo" | C09 | acústica, bem-estar, ensaio de materiais |
| "é do meu jeito" | C10 | tintas, cosméticos, cerâmica |
| "entendi o que estava errado" | C11 | ergonomia, dança, calçados |
| "cuidaram de cada detalhe" | C12 | vinícola, relojoaria, perícia |
| "dá para equilibrar" | C13 | nutrição, gestão de equipe, guindastes |
| "cabe e não quebra" | C14 | guarda-volumes, comércio eletrônico, cozinha planejada |
| "tem alguém olhando por isso" | C15 | hotel, escola, residência para idosos |
| "chega onde precisa" | C16 | drenagem, piscinas naturais, recuperação ambiental |
| "vale esperar" | C17 | reflorestamento, previdência, formação longa |
| "voltou a andar" | C18 | recrutamento, contabilidade, produção de eventos |

A física é reaproveitada; **os objetos são sempre os do seu setor**. Um dominó de segurança do trabalho não tem xícara.

### Com `auto`

O agente dá de 0 a 3 em cada critério e segue com o maior total:

| Critério | 0 | 3 |
|---|---|---|
| **Gesto** | a mão não faz isso no produto nem na vida | é o gesto do ofício |
| **Tensão** | nada pode dar errado na cena | o medo do cliente aparece sozinho |
| **Objeto** | precisa de legenda | reconhecido em 1 segundo |
| **Prova** | a virada aconteceria sem o produto | só acontece por causa dele |

A nota vale para a cena **já adaptada** aos objetos do seu setor. Empate: vence a de maior **Prova**, depois a mais simples. Se a melhor somar menos de 8 de 12, o agente troca para `inventar`. Com `auto` ou `inventar`, as seções 3 e 4 da ficha podem ficar em branco: o agente propõe e você corrige.

### Com `inventar`

O prompt parte do que as pessoas do setor **tocam** num dia comum, procura como aquilo falha e cria um gesto novo. O resultado sai no mesmo formato dos arquivos de `cenas/`, então pode entrar na coleção.

---

## O que tem aqui

| Arquivo | Para quê | Você edita? |
|---|---|---|
| [`01_prompt_mestre.md`](./01_prompt_mestre.md) | o prompt: do mapa do domínio à verificação | não |
| [`00_contrato_da_cena.md`](./00_contrato_da_cena.md) | engenharia comum: física, tempo, legendas, pausa, desempenho, testes | não |
| [`contextos/TEMPLATE_contexto.md`](./contextos/TEMPLATE_contexto.md) | a ficha em branco | copie e preencha |
| [`contextos/`](./contextos/) | fichas completas: [postos](./contextos/rede_de_postos.md), [servidores](./contextos/servidores_e_redes.md), [seguradora](./contextos/seguradora.md) | use de modelo |
| [`cenas/`](./cenas/) | as 18 cenas | não |

---

## O que sempre vem junto

Está no [contrato](./00_contrato_da_cena.md) e vale para qualquer cena:

- **Funciona sem a cena.** Texto, CTA e um SVG estático aparecem sem JavaScript e sem WebGL.
- **O visitante manda.** A cena se apresenta sozinha e entrega o controle no primeiro toque.
- **Teclado faz tudo** que o dedo faz.
- **Pausa sempre visível** e quadro parado para quem prefere menos movimento.
- **Matéria parada dorme:** sem movimento, sem gasto de bateria.
- **Nada inventado.** Sem métrica, cliente ou depoimento falso.
- **Sem cor de marca definida, o esboço sai neutro** de propósito; antes de `componentes` ou `pagina`, o agente pergunta.

---

## Dificuldade

Para decidir por onde começar, do mais simples ao mais exigente. É avaliação de projeto, não medição.

| Nível | Cenas | Por quê |
|---|---|---|
| Direto | C08, C09, C13, C18 | fórmula fechada ou um só efeito |
| Médio | C01, C02, C03, C06, C07, C11, C12, C17 | geometria ou simulação contida |
| Exigente | C04, C05, C10, C14, C15, C16 | física com muitos contatos, muita arte ou carga na placa de vídeo |

---

## Problemas comuns

| Sintoma | Causa provável | Onde mexer |
|---|---|---|
| Ficou genérica | `OBJETO` abstrato ("dados", "soluções") | algo que se pega com a mão |
| Bonita, mas não convence | a virada aconteceria sem o produto | campo `PROVA` |
| Ninguém mexe | o gesto não se anuncia | seção 9 do contrato |
| Parece vídeo | tudo se move junto | "O que dá peso às coisas", seção 4 do contrato |
| Parece joguinho | ponto, fase ou tempo na tela | volte ao "Não faça" da cena |
| O agente parou para perguntar | campo obrigatório vazio | responda na ficha, para servir na próxima |

---

## Criar uma cena nova

1. Rode com `Cena: inventar`, ou copie a estrutura de qualquer arquivo de `cenas/`.
2. Ela só entra se tiver **setor, matéria e gesto** que nenhuma outra tem. Se muda só o tema, é uma ficha.
3. Precisa de física em fórmula, um teste próprio e um "Não faça" escrito por quem conhece o setor.
4. Inclua nas tabelas "As 18 cenas" e "Meu setor não está na lista".
