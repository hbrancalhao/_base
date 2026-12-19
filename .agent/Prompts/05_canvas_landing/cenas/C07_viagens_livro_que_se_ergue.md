# C07. O livro que se ergue

> **Setor:** agência de viagens
> **Em uma frase:** a página é um livro fechado; o visitante o abre e o destino se levanta em papel, com montanha, trem e varanda.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| papel dobrado | **virar a página** | sobre a mesa, 35° | dobras rígidas dirigidas pelo ângulo de abertura |

## Por que funciona

Viagem se vende por antecipação. O livro de dobraduras é o objeto da infância que faz exatamente isso: um lugar inteiro cabe na mão e aparece quando você quer.

## O que se vê

Um livro grosso sobre uma mesa lisa. Cada página dupla é um destino em quatro ou cinco planos de papel recortado: frente, meio, fundo, céu. Vê-se a espessura do papel e a sombra de um plano no outro. O título está impresso na página, e por isso inclina junto.

## Roteiro

1. **Tensão:** o livro está quase fechado e, pela fresta, aparece a ponta de uma torre.
2. **Gesto:** o visitante puxa o canto. Conforme abre, tudo sobe.
3. **Virada:** com 180°, o trem de papel atravessa a ponte e uma janela acende.
4. **Prova:** virar a página guarda um lugar e ergue outro. Três páginas, um roteiro, e o cartão mostra os dias da viagem montada.

## Geometria

```
abertura       A em [0, π]
dobra em V     : duas faces coladas nas páginas com ângulo β da lombada
                 eixo da dobra é a interseção de dois cones; resolva por A e β, sem animar à mão
plano paralelo : caixa com altura h e base d → sobe com sin(A/2)
regra          : nada atravessa o papel: em A = 0 todo plano cabe dentro da página
inércia        : A segue o gesto com tau = 120 ms; solto acima de 50% termina de abrir, abaixo fecha
papel          : frente num tom, verso mais claro, borda de 1 px; sombra de contato sob cada plano
curva da folha : páginas com dobradura giram rígidas como cartão; o cilindro (raio 0.18 da largura) vale só para páginas lisas
```

Tudo é função de `A`. Parar no meio é um estado válido, e fechar é abrir ao contrário.

## Controles

`open` (0 a 1) · `page` (destino). No teclado: "Próximo destino", "Destino anterior" e um controle deslizante de abertura.

## Na página

**Três escalas:** a varanda · a cidade · o roteiro. A rolagem pode escrever `open`. **Fechamento:** "Quantos dias você tem?" (3 a 30) ergue uma página por trecho da viagem.

## Construção

WebGL2 com ~60 polígonos por página; Canvas 2D também resolve, porque a ordem dos planos é conhecida. **Estático:** livro aberto a 120°, com o destino principal. **Celular:** o livro gira e abre na vertical, como um bloco.

**Toque:** no celular, o gesto direto só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Alternativa sempre presente: tocar para escolher e tocar para soltar, ou um controle deslizante.

## Não faça

Fotografia colada em plano de papel. Textura de papel amassado por cima de tudo. Cartão-postal de ponto turístico que a agência não vende.

## Teste próprio

Em 100 valores de `A`, nenhum plano atravessa outro nem passa da borda com o livro fechado. Toda aresta rígida mantém o comprimento com erro menor que 0,1%.

## Ficha de partida

Promessa: "Abra a viagem antes de comprar" · CTA: "Montar meu roteiro" · Tensão: abas demais abertas e nenhuma viagem marcada · Histórias: serra no inverno, litoral com criança, trem entre cidades · Contador: dias de férias

## A mesma física em outros setores

| Setor | A página ergue | Virar significa |
|---|---|---|
| Escola infantil | uma história por turma | a semana da criança |
| Cenografia e eventos | o palco montado | trocar de ato |
| Embalagens | a caixa a partir da chapa plana | testar outro formato |
