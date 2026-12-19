# C16. A água acha o caminho

> **Setor:** irrigação agrícola
> **Em uma frase:** terra seca vista do alto; o visitante risca um canal com o dedo, a água desce por ele e o verde nasce nas margens.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| água sobre relevo | **cavar um canal** | aérea oblíqua | escoamento em grade de altura |

## Por que funciona

Quem planta conhece o próprio chão e desconfia de tela. Aqui o chão reage como chão: a água só desce, empoça no baixo e não sobe morro. Ganha-se a confiança pela física.

## O que se vê

Um vale de manhã cedo, com curvas de nível riscadas, talhões em formatos irregulares e um reservatório no alto. Ocre e seco. A cor só aparece onde a água passou.

## Roteiro

1. **Tensão:** o talhão de baixo está rachado, com água parada no reservatório logo acima.
2. **Gesto:** o visitante risca o chão. Abre-se um sulco com a profundidade do traço.
3. **Virada:** a água corre, desvia de uma elevação, se divide e chega. Primeiro a terra escurece, depois brota.
4. **Prova:** um talhão já estava úmido, e o registro dele se fecha sozinho. O cartão mostra a próxima rega por talhão.

## Física

```
grade         : 120 x 75 (ou a água em textura na GPU), altura do terreno b, lâmina d'água d
modelo        : tubos virtuais entre células vizinhas:
                f += dt * A * g * ((b+d) - (b'+d')) / l ; f = max(0, f)
                escale os 4 fluxos de saída para nunca tirar mais água do que existe
canal         : b -= profundidade * perfil(distância ao traço) ; a terra vira borda baixa dos dois lados
infiltração   : inf = min(d, taxa * dt) ; d -= inf ; umidade += inf ; evapora devagar
planta        : cresce pela umidade acumulada, com teto; excesso amarela
curvas        : fract(b / passo) com largura por fwidth
```

Regar demais também é erro. É isso que separa a cena de um brinquedo e vende o controle.

## Controles

`dig` (traço) · `gate[i]` (registro de cada talhão) · `rain`. No teclado: três traçados prontos e um botão por registro. "Desfazer" devolve a terra.

## Na página

**Três escalas:** a raiz · o talhão · a fazenda. **Fechamento:** "Quantos hectares você irriga?" amplia o vale e distribui os talhões.

## Construção

WebGL2 para o desenho e CPU para a água: 9 mil células a 60 passos por segundo cabem perto do limite (16 mil passam de 4 ms com CPU 4×); meça. Envie altura, água e umidade em uma textura por quadro. **Estático:** metade seca, metade verde, separadas por um canal. **Celular:** grade 96 × 72, traço com 24 px de largura mínima.

**Toque:** no celular, o gesto direto só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Alternativa sempre presente: tocar para escolher e tocar para soltar, ou um controle deslizante.

## Não faça

Mapa de calor do vermelho ao verde. Trator de desenho infantil. Água subindo. Promessa de produtividade.

## Teste próprio

Água total = inicial + entrada - infiltrada - evaporada, com erro menor que 0,1% em 10 minutos. Nenhuma lâmina negativa. Em terreno inclinado sem canal, nada corre para cima.

## Ficha de partida

Promessa: "Água onde a raiz pede" · CTA: "Mapear meus talhões" · Tensão: reservatório cheio, talhão seco · Histórias: canal novo, talhão encharcado, semana sem chuva · Contador: hectares

## A mesma física em outros setores

| Setor | Relevo | Canal |
|---|---|---|
| Drenagem urbana | ruas e bueiros | o piscinão que evita a enchente |
| Paisagismo e piscinas naturais | jardim em declive | o caimento certo |
| Mineração e recuperação ambiental | cava antiga | a água devolvida ao rio |
