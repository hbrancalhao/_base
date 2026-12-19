# C06. Arraste o sol

> **Setor:** energia solar
> **Em uma frase:** o visitante segura o sol com a mão e o leva pelo céu; as sombras giram, o telhado acende e, à noite, o medidor mostra o crédito que o dia deixou.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| luz e sombra de um dia inteiro | **mover o sol** | maquete de mesa, oblíqua | sombra projetada por posição solar |

## Por que funciona

A dúvida de quem compra é sempre a mesma: "e na minha casa, bate sol?". Aqui ela é respondida movendo a própria causa.

## O que se vê

Uma casa de maquete num terreno com árvore, caixa-d'água e o muro do vizinho. O arco do sol está desenhado no céu, do nascente ao poente, e o título mora dentro dele. A sombra da árvore varre o telhado como um ponteiro de relógio.

## Roteiro

1. **Tensão:** é de manhã e metade do telhado está na sombra da árvore.
2. **Gesto:** o visitante arrasta o sol. Cada placa acende na hora em que a sombra a deixa.
3. **Virada:** o sol se põe. A casa passa a usar a rede, e o medidor mostra o crédito que o telhado gerou durante o dia. (Com bateria, só se a ficha disser que o produto é híbrido.)
4. **Prova:** o visitante troca o mês para junho: o arco baixa, a sombra alonga, e o projeto muda duas placas de lugar.

## Geometria

```
declinação   δ = 23.44° * sin(2π * (284 + dia) / 365)
ângulo horário H = 15° * (hora_solar - 12) ; hora_solar = hora_civil + (longitude - meridiano_do_fuso) / 15
altura       sin(a) = sin(φ) sin(δ) + cos(φ) cos(δ) cos(H)       // φ = latitude da ficha
azimute      pela mesma base; ao sul do trópico de Capricórnio o sol do meio-dia fica sempre ao norte
sombra       p' = p - luz * ((n·p - c) / (n·luz))                // para cada plano receptor (chão e cada água do telhado), recortado ao polígono
placa        captação = max(0, normal · luz) * fração sem sombra (9 amostras por placa)
crédito      E += (captação - consumo(hora)) * dt_do_dia   // negativo à noite: a casa consome da rede
cor do céu   entre 5 tons dos tokens, pela altura do sol
```

A latitude vem da ficha. Sol no lado errado do céu destrói a confiança de quem entende do assunto.

## Controles

`hour` (5h a 22h) · `month` · `panels` (posição). O sol arrastável é também um controle deslizante com `aria-valuetext`: "14 horas, 9 de 12 placas no sol".

## Na página

**Três escalas:** a placa · a casa · a rua. **Fechamento:** "Quanto é sua conta de luz?" distribui placas no telhado até cobrir; se não couber, a cena mostra que não coube.

## Construção

WebGL2 com sombra plana projetada: dispensa mapa de sombra. Canvas 2D serve para uma casa só. **Estático:** fim de tarde, sombras longas, janelas acendendo. **Celular:** o arco ocupa a largura toda e o sol tem 48 px.

**Toque:** no celular, o gesto direto só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Alternativa sempre presente: tocar para escolher e tocar para soltar, ou um controle deslizante.

## Não faça

Economia em reais sem fonte. Céu com gradiente roxo. Casa de condomínio de luxo para público popular. Sol com rosto.

## Teste próprio

Altura do sol ao meio-dia confere com `90° - |φ - δ|` nos 12 meses. O crédito acumulado no fim do dia é igual à soma de captação menos consumo, hora a hora.

## Ficha de partida

Promessa: "Veja o sol trabalhar no seu telhado" · CTA: "Pedir análise do telhado" · Tensão: a sombra da árvore às 9h · Histórias: dia de verão, dia de inverno, noite com crédito · Contador: valor da conta de luz

## A mesma física em outros setores

| Setor | O sol mostra | O gesto decide |
|---|---|---|
| Arquitetura | luz em cada cômodo | onde abrir a janela |
| Estufa agrícola | sombra entre fileiras | espaçamento do plantio |
| Imobiliária | sol da manhã no apartamento | qual unidade escolher |
