# C02. Derrube um servidor

> **Setor:** infraestrutura de servidores e redes
> **Em uma frase:** um corredor de gabinetes funcionando; o visitante desliga um deles com as próprias mãos e vê o tráfego achar outro caminho.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| tráfego em cabos | **desligar da tomada** | corredor em perspectiva, baixa | grafo com rota recalculada |

## Por que funciona

Todo concorrente diz que é redundante. Aqui o visitante tenta quebrar e não consegue. É a única promessa da categoria que se prova com um clique.

## O que se vê

Um corredor de centro de dados no escuro, com oito a doze gabinetes em duas fileiras e piso elevado de placas vazadas. Os cabos correm **sob o piso**, e a luz deles vaza pelos furos. Nada de bolinhas ligadas por linhas: a rede é o chão do lugar.

## Roteiro

1. **Tensão:** tudo aceso, o piso pulsa. Um gabinete perto da câmera tem a tomada à vista.
2. **Gesto:** o visitante puxa a tomada.
3. **Virada:** o gabinete apaga fileira por fileira, de cima para baixo. Sob o piso, a luz para, hesita e contorna pelos vizinhos, que ficam mais cheios.
4. **Prova:** o celular do plantão mostra "Desviado". O visitante puxa outra tomada. Continua de pé.

## Física

```
grafo       : entre cada entrada e saída, 3 caminhos sem nó interno em comum (2 quedas exigem 3 caminhos);
              entradas e saídas são comutadores que nunca caem, não gabinetes
peso        = comprimento * (1 + carga / capacidade)
pacote      : anda por distância na aresta; termina a atual antes de desviar, exceto se ela toca o nó morto:
              aí, na detecção, volta pela aresta e pega a nova rota
queda       → detecção em 600 ms → rotas refeitas (Dijkstra só quando a topologia muda)
carga       : média móvel, tau = 800 ms → brilho que vaza pelo piso
limite      : 2 quedas ao mesmo tempo; na terceira, "Desligar" fica desabilitado com o motivo em texto
              (a cena nunca desfaz o gesto do visitante)
```

A hesitação de 600 ms é a parte mais importante. Sem ela parece mágica; com ela parece engenharia.

## Controles

`down` (conjunto de gabinetes desligados) · `traffic` (0 a 1). Em HTML: uma lista com "Desligar" e "Religar" por gabinete.

## Na página

**Três escalas:** o servidor · o serviço · a operação. **Fechamento:** "Quantos servidores você cuida?" alonga o corredor até o fundo.

## Construção

WebGL2 com gabinetes instanciados; a luz sob o piso é uma textura de carga lida pelo fragmento das placas. **Estático:** um gabinete apagado e o contorno aceso no chão. **Celular:** uma fileira só, câmera mais alta.

## Não faça

Código verde caindo, ciano sobre preto, globo, cadeado. "99,9%" sem fonte. Vermelho em tudo: só o gabinete desligado muda, e a tomada solta diz o resto.

## Teste próprio

Para quaisquer 2 gabinetes fora, existe caminho. Nenhum pacote em aresta morta depois da detecção.

## Ficha de partida

Promessa: "Um servidor cai. Seu cliente nem percebe" · CTA: "Conectar meu primeiro servidor" · Ficha completa: [servidores_e_redes](../contextos/servidores_e_redes.md)

## A mesma física em outros setores

| Setor | Gabinete | Cabo | Desligar |
|---|---|---|---|
| Energia elétrica | subestação | linha de transmissão | raio derruba a linha |
| Hospital | gerador e quadro | alimentação das salas | queda da rua |
| Telefonia de emergência | central de atendimento | chamadas | uma central lotada |
