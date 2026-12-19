# C01. A pista e o subsolo

> **Setor:** posto de combustíveis
> **Em uma frase:** o chão do posto é cortado ao meio; em cima os carros abastecem, embaixo o tanque seca, e o visitante faz o caminhão chegar a tempo.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| líquido em tanque fechado | **abrir a válvula** | corte lateral, parada | superfície por molas + vazão |

## Por que funciona

Quem tem posto olha a pista e sofre com o que está enterrado. O corte mostra as duas coisas juntas, uma imagem que o dono nunca viu e reconhece na hora.

## O que se vê

A linha do chão fica a 55% da altura. Acima: cobertura, duas ilhas, a placa de preços, carros entrando pela esquerda. Abaixo: terra em três tons e três cilindros deitados de tamanhos diferentes, cada um com a marca de **mínimo**. Tubos finos sobem de cada tanque até o bico certo. O título ocupa o céu.

## Roteiro

1. **Tensão:** sexta à tarde, fila de caminhonetes. Cada uma que sai leva um pouco do diesel. O nível desce até encostar na marca.
2. **Gesto:** a válvula de descarga acende. O visitante abre.
3. **Virada:** o caminhão já estava parado no canto da cena. O combustível entra pelo tubo que desce até perto do fundo, e o nível sobe com uma ondulação leve sobre a saída do tubo.
4. **Prova:** volta no tempo: o aviso no celular saiu **antes** da marca, e por isso o caminhão estava ali.

## Física

```
saída       = Σ bicos abertos * q
entrada     = abertura_da_válvula * Q
V          += (entrada - saída) * dt
nível(V)    = inversa da área do segmento circular (cilindro deitado não é linear: tabela de 64 pontos)
superfície  : a = -k*(y - repouso) - c*v + s*(y[i-1] + y[i+1] - 2*y[i])   // passo fixo de 1/120 s
entrada     : pelo fundo (tubo de descarga até perto do fundo do tanque, nunca queda livre):
              impulso pequeno nas colunas sobre a saída do tubo, proporcional à vazão
carro       : v_alvo = min(vmax, sqrt(2 * freio * distância)), freia antes de entrar na ilha
```

## Controles

`valve` (0 a 1) · `demand` (movimento da pista) · `tank` (qual tanque). Cada um é um botão ou controle deslizante em HTML com estado em texto.

## Na página

**Três escalas:** o tanque · o posto · a rede. **Fechamento:** "Quantos postos você tem?" repete o corte em miniatura, lado a lado, e os que estão perto do mínimo acendem.

## Construção

Canvas 2D com recorte pela forma do tanque; terra, tubos e cobertura num fundo em cache. **Estático:** três níveis, um encostado na marca. **Celular:** dois tanques, uma ilha, corte com 60% da altura.

## Não faça

Onda permanente em tanque parado. Bolhas e reflexos. Nível que sobe como barra de progresso. Litros e economia inventados.

## Teste próprio

Volume conservado em 10 minutos simulados. Superfície plana em menos de 4 s sem fluxo. Nível sempre entre 0 e a capacidade.

## Ficha de partida

Promessa: "Nenhum bico seco na sua rede" · CTA: "Cadastrar meu primeiro posto" · Ficha completa: [rede_de_postos](../contextos/rede_de_postos.md)

## A mesma física em outros setores

| Setor | Em cima | Embaixo | Válvula |
|---|---|---|---|
| Saneamento | bairro no horário do banho | reservatório | liga a bomba antes do pico |
| Laticínio | linha de envase | tanques de leite | coleta na fazenda |
| Cervejaria | balcão do bar | barris na câmara fria | troca do barril |
