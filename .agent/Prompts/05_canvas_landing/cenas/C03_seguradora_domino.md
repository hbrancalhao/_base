# C03. O dominó que para

> **Setor:** seguradora
> **Em uma frase:** uma fileira de objetos da vida real começa a cair um sobre o outro, e o visitante tira uma peça do caminho antes que chegue à casa.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| corpos rígidos em cadeia | **tirar uma peça** | trilho que acompanha a queda | pêndulo invertido com contato |

## Por que funciona

Seguro é difícil de vender porque nada acontece. O dominó mostra o prejuízo **em movimento** e dá ao visitante o poder de interromper. Ele sente o alívio antes de ler o preço.

## O que se vê

Um tampo claro, vazio, com sombra suave. Sobre ele, uma curva de 8 a 14 peças que não são dominós: no começo pequenas (uma xícara, uma chave), depois maiores (bicicleta, carro, loja) e, no fim, a casa, que é a protagonista e ocupa um terço da cena. Cada peça é uma placa grossa com o recorte do objeto.

## Roteiro

1. **Tensão:** a xícara balança e cai. A queda corre pela curva, cada vez mais pesada e mais lenta.
2. **Gesto:** há peças que o visitante pode **puxar para fora da fila**, de lado. Ele puxa uma.
3. **Virada:** a última peça cai no vazio. Silêncio. O carro, a loja e a casa continuam em pé.
4. **Prova:** a lacuna tem o formato da apólice. Sem o gesto, a queda vai até o fim, e então as peças se levantam de trás para a frente: "Também dá para recomeçar."

## Física

```
peça i       : placa rígida de altura h_i e espessura e_i, girando na aresta da frente da base
               I_i = m_i * (h_i² + e_i²) / 3
               θ'' = m_i * g * (h_i/2 * sin θ - e_i/2 * cos θ) / I_i      // a espessura é a barreira: abaixo de atan(e/h) ela volta
crescimento  : fator = (h_casa / h_primeira)^(1 / (n - 1))   // NUNCA fixe o fator: tire dos extremos e de n
               com n = 9 e a casa 12 vezes a xícara, fator ≈ 1.36; peça seguinte no máximo 2× a anterior
espaçamento  : folga_i = 0.6 * h_i  (de 0.5 a 0.75: menos trava, mais passa direto)
toque        : quando a aresta de cima de i encosta na face de i+1: impulso no ponto de contato,
               restituição de 0 a 0.2, sem fórmula fixa de ω (fórmula fixa cria energia a cada toque);
               i fica escorada em i+1 como contato sem penetração, 4 iterações
proporção    : e_i ≤ 0.15 * h_i; mais grossa que isso, a peça escorada não vence a seguinte
repouso      : escorada na vizinha, ou deitada no tampo se não há vizinha
puxar        : a peça desliza de lado (w_{i-1} + w_i) / 2 + margem, com amortecimento crítico (w = largura da silhueta);
               conta como fora só com a folga lateral completa. Puxar no meio da queda: simule de novo a partir do estado atual
câmera       : segue a frente da queda com tau = 400 ms e recua conforme as peças crescem
```

Antes de desenhar, simule a fileira e confira: sem lacuna, todas caem; com qualquer lacuna permitida, nada depois dela se mexe. Se uma peça não derruba a seguinte, ajuste a folga e o fator, nunca a gravidade.

## Controles

Um controle por peça protegível, de 0 (na fila) a 1 (fora): `protect-car`, `protect-shop`... · `start` (em que peça a queda começa: cada história começa na peça da sua causa). Em HTML: botões com `aria-pressed` e o nome da proteção ("Proteger o carro"). Depois do primeiro gesto aparece "Recomeçar".

## Na página

**Três escalas:** o objeto · a casa · o negócio. **Fechamento:** "O que você não pode perder?" escolhe de 1 a 6 objetos. A curva tem sempre 9 peças: os escolhidos ocupam as posições pela altura, o resto são peças neutras, e o CTA leva a lista.

## Construção

Canvas 2D com placas extrudadas em isometria (frente, lado, topo e sombra no tampo) basta para 14 peças. Simule a fileira inteira uma vez por configuração e guarde a trajetória: o laço só reproduz, e o custo por quadro fica no desenho. Peças paradas vão para um cache e só as que se movem são redesenhadas. **Estático:** a lacuna, com peças caídas de um lado e em pé do outro. É a melhor imagem parada da coleção. **Celular:** 8 peças em fila horizontal que desce em degraus. Proteger é **tocar** a peça: ela recua para trás da fila, em profundidade, sem disputar espaço com as vizinhas nem com a rolagem. O arrasto lateral fica só no computador.

## Não faça

Acidente com pessoas, fogo ou sangue. Medo como argumento. Peças de dominó com pontinhos: a graça é o objeto.

## Teste próprio

Sem lacuna, todas caem. Com uma lacuna em qualquer posição permitida, nada cai depois dela. A ordem dos contatos é estritamente crescente. Mesmo resultado a 30, 60 e 120 Hz.

## Ficha de partida

Promessa: "Pare a queda antes da casa" · CTA: "Simular minha proteção" · Tensão: um imprevisto pequeno leva a outro maior · Histórias: batida no carro, cano estourado na loja, mês sem renda · Contador: quantas coisas proteger (1 a 6) · Ficha completa: [seguradora](../contextos/seguradora.md)

## A mesma física em outros setores

| Setor | Peças | A lacuna é |
|---|---|---|
| Segurança do trabalho | falhas pequenas até o acidente | a inspeção |
| Cadeia de suprimentos | fornecedor, fábrica, loja | o estoque de reserva |
| Recuperação de crédito | contas atrasadas | a renegociação |
