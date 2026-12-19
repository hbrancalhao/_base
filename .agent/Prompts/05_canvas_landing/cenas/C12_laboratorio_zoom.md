# C12. Do bairro à célula

> **Setor:** laboratório de análises
> **Em uma frase:** um mergulho sem corte: rua, balcão, tubo, gota, célula. O visitante controla a aproximação e para onde quiser.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| escala | **aproximar** | vertical, atravessa 7 ordens de grandeza | mundos aninhados com troca de origem |

## Por que funciona

Exame é uma caixa-preta: entrega-se um tubo e recebe-se um papel. O mergulho contínuo mostra que existe um caminho e que o tubo de cada um tem nome do começo ao fim.

## O que se vê

Seis níveis: o quarteirão à noite com uma janela acesa, a sala de coleta, a estante de tubos, o tubo com etiqueta, a gota na lâmina, as células. Não há fundo genérico entre os níveis: cada um **contém** o seguinte no lugar exato.

## Roteiro

1. **Tensão:** tudo é pequeno e parecido. Qual é o meu?
2. **Gesto:** o visitante aproxima. A etiqueta com o nome fictício acompanha a descida.
3. **Virada:** entre as células, uma diferente se destaca pela forma.
4. **Prova:** subida rápida, de volta à rua, e o resultado já está no celular da pessoa que caminha lá embaixo.

## Escala

```
nível        k = 0..5 ; cada mundo em [-1, 1], e o próximo ocupa um quadrado de lado r_k dentro dele
zoom         z contínuo ; nível atual = floor(z) ; fração f = z - floor(z)
câmera       escala = (1 / r_k)^f ; centro interpolado na mesma curva
origem       : desenhe sempre relativo ao nível atual. Nunca acumule coordenadas absolutas: estoura a precisão
detalhe      : filho entra quando ocupa mais de 8% da tela; o pai sai só quando o filho cobre a tela inteira (escala ≥ 1 / r_k)
               com 6 níveis em 7 ordens de grandeza, r_k ≈ 1/25
velocidade   : constante em z, ou seja, exponencial no mundo. É o que faz parecer mergulho
parada       : cada nível tem um ponto de descanso com atração leve
```

## Controles

`depth` (0 a 5). Rolagem dentro de uma seção `sticky`, pinça só no computador (no celular, rolagem e botões), botões "Aproximar" e "Afastar" e os nomes dos níveis como botões. A roda do mouse só aproxima com a tecla de controle; sem ela, rola a página.

## Na página

A própria página são as escalas: cada seção é uma profundidade. **Fechamento:** "Quantas pessoas na sua família?" (1 a 8) mostra essa quantidade de tubos etiquetados na mesma estante.

## Construção

Canvas 2D ou WebGL2; cada nível é uma função `draw(escala, opacidade)`. No máximo dois níveis desenhados ao mesmo tempo. **Estático:** o tubo com a etiqueta, e a célula vista dentro da gota. **Celular:** os seis níveis, descida pela rolagem e botões; sem pinça (o navegador dá o zoom antes da cena).

## Não faça

Números de referência, laudo ou diagnóstico. Célula "doente" em vermelho assustador. Dupla hélice. Troca de nível por dissolução: se precisou dissolver, os mundos não se encaixam.

## Teste próprio

Nas fronteiras entre níveis, a imagem difere menos de 2% entre o fim de um e o começo do outro. `depth` ida e volta termina no mesmo quadro.

## Ficha de partida

Promessa: "Do seu braço à resposta, sem se perder" · CTA: "Agendar coleta" · Tensão: um tubo igual a centenas · Histórias: coleta em casa, exame de rotina, resultado no celular · Contador: pessoas da família

## A mesma física em outros setores

| Setor | Do maior | Ao menor |
|---|---|---|
| Vinícola | o vale | o bago no cacho |
| Relojoaria | a vitrine | o dente da engrenagem |
| Perícia em seguros | a cidade | o parafuso que cedeu |
