# C08. Quatro chapas

> **Setor:** gráfica
> **Em uma frase:** quatro camadas de pontinhos desalinhadas não dizem nada; o visitante acerta o registro e a imagem aparece impressa.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| tinta em retícula | **alinhar as chapas** | lupa sobre a folha | meio-tom por cor, multiplicado no fragmento |

## Por que funciona

O cliente da gráfica teme uma coisa: sair torto, com a cor errada, e só descobrir com mil cópias prontas. A cena faz o erro acontecer e entrega a correção na mão dele.

## O que se vê

A folha ocupa a tela toda. De longe, um borrão colorido tremido; de perto, pontos redondos de quatro tintas em ângulos diferentes. Nas bordas, as marcas de corte, a barra de cores e a mira de registro de uma folha de verdade.

## Roteiro

1. **Tensão:** as quatro chapas estão fora do lugar, e a imagem vibra.
2. **Gesto:** o visitante arrasta uma chapa. Perto do lugar certo, a mira se fecha com um encaixe leve.
3. **Virada:** a última encaixa e a imagem **estala** em foco. É a mesma tinta de antes.
4. **Prova:** a folha se multiplica numa pilha, todas iguais, e o corte separa os cartões. O cartão na tela diz "Prova aprovada".

## Cor

```
tela por tinta  : ângulos 15°, 75°, 0°, 45°; célula de 5 a 14 px, pelo nível de aproximação
ponto           : raio = sqrt(cobertura / π) * célula; acima de 78% os pontos se unem
borda do ponto  : smoothstep com fwidth, nítido em qualquer escala
mistura         : multiplicação das quatro transmitâncias sobre a cor do papel
chapa i         : deslocamento (dx, dy) e giro θ; encaixe quando |d| < 6 px e |θ| < 0.4°
encaixe         : aproxima com tau = 90 ms, uma vez, sem ressalto
```

As tintas são quatro tons definidos nos tokens da ficha, não ciano, magenta, amarelo e preto obrigatórios. Duas tintas especiais já dão outra personalidade.

## Controles

`plate[i]` (posição e giro) · `zoom`. No teclado: escolher a chapa e mover com as setas, 1 px por toque, e um botão "Alinhar tudo".

## Na página

**Três escalas:** o ponto · a folha · a tiragem. Cada imagem da página pode aparecer em retícula e se resolver ao entrar. **Fechamento:** "Quantas cópias?" (50 a 5.000) faz a pilha subir.

## Construção

WebGL2 com um único quadrado na tela: todo o trabalho está no fragmento, então é leve em geometria e sensível à resolução. Densidade de pixel limitada a 1,5. **Estático:** metade da folha fora de registro, metade certa. **Celular:** três chapas e uma que se alinha sozinha.

**Toque:** no celular, o gesto direto só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Alternativa sempre presente: tocar para escolher e tocar para soltar, ou um controle deslizante.

## Não faça

Filtro de ponto por cima de foto, sem chapas para mexer. Papel envelhecido. Piscar em alta frequência: o padrão de interferência incomoda; limite a velocidade das chapas.

## Teste próprio

Com tudo alinhado, a cor média numa janela de 4 × 4 células da chapa mais grossa fica a menos de 2% da versão em tom contínuo nas mesmas 4 tintas (cobertura c_i, mistura multiplicativa). Não há variação de brilho acima de 3 Hz em área grande.

## Ficha de partida

Promessa: "Impresso igual ao que você aprovou" · CTA: "Enviar meu arquivo" · Tensão: mil cartões com a cor errada · Histórias: cardápio, convite, embalagem · Contador: número de cópias

## A mesma física em outros setores

| Setor | Chapas | Registro certo |
|---|---|---|
| Estamparia | telas de serigrafia | a estampa fecha na camiseta |
| Cartografia | ruas, rede, lotes | o conflito entre as plantas aparece |
| Diagnóstico por imagem | exames de datas diferentes | a comparação fica possível (sem laudo na página) |
