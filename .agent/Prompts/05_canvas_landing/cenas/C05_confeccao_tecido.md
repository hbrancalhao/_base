# C05. O pano que vira roupa

> **Setor:** confecção e moda sob medida
> **Em uma frase:** um tecido cai sobre a tela com peso de verdade; o visitante puxa, risca, e os moldes se soltam e se costuram numa peça vestida.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| pano com peso e dobra | **puxar o tecido** | de frente para a mesa, depois para o manequim | malha de partículas com restrições |

## Por que funciona

Todo mundo já passou a mão num tecido para decidir. O site de moda comum mostra foto; este deixa **pegar**. O caimento é o argumento de venda.

## O que se vê

Um pano grande preso por dois pontos no alto, com dobras fundas e sombra nas pregas. A trama aparece de perto. O risco do molde é giz. A linha de costura é um ponto que anda.

## Roteiro

1. **Tensão:** o pano está preso e amarrotado; o contorno da peça de prateleira não encaixa no manequim.
2. **Gesto:** o visitante puxa e solta. O pano responde. O giz risca o molde onde ele esticou.
3. **Virada:** os moldes se soltam, giram e se encontram no ar. A agulha corre pela borda e, a cada ponto, as partes se fecham.
4. **Prova:** a peça cai sobre o manequim e assenta. O cartão mostra as medidas da pessoa e a etapa da produção.

## Física

```
partículas     : malha 32 x 24 (celular 20 x 14), integração de Verlet, passo fixo de 1/60 s
restrições     : estrutura, diagonal e dobra; 4 passadas por passo, mais amarras até os pontos presos
rigidez        : por tecido (linho firme, malha mole, lã pesada), é isso que o controle muda
costura        : pares de bordas com distância de repouso caindo de d para 0, um par por vez, na ordem da agulha
colisão        : manequim como 6 cápsulas, atrito de 0.4
normais        : recalculadas por quadro; 3 tons chapados + sombra da dobra pela curvatura
dorme          : energia abaixo do limite por 1 s → para de simular até o próximo toque
```

## Controles

`grab` (ponto puxado) · `fabric` (tecido) · `fit` (justo a solto). No teclado: botões "Puxar a barra", "Soltar" e a escolha do tecido.

## Na página

**Três escalas:** o fio · a peça · a coleção. **Fechamento:** "Quantas peças você produz por mês?" enche uma arara, e o espaçamento entre cabides encolhe.

## Construção

WebGL2 com malha dinâmica de ~770 vértices; a simulação cabe na CPU nessa resolução (44 × 32 com 10 passadas não cabe em 4 ms). Meça antes de subir. **Estático:** o pano preso com duas dobras e o risco de giz. **Celular:** malha 20 × 14, um ponto de apoio.

**Toque:** no celular, o gesto direto só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Alternativa sempre presente: tocar para escolher e tocar para soltar, ou um controle deslizante.

## Não faça

Pano tremendo sem parar. Vento inventado. Corpo idealizado: use manequim de costura. Textura de tecido baixada sem licença; a trama sai do fragmento.

## Teste próprio

Em linho, nenhuma restrição estica além de 8% em repouso (malha mole estica de propósito). Todas as costuras fecham com erro menor que 0,5% da altura. Dorme em até 6 s.

## Ficha de partida

Promessa: "Roupa que cai no seu corpo" · CTA: "Enviar minhas medidas" · Tensão: a numeração de loja não serve em ninguém · Histórias: vestido de festa, uniforme de equipe, ajuste de barra · Contador: peças por mês (1 a 500)

## A mesma física em outros setores

| Setor | Pano | Costura |
|---|---|---|
| Estofaria | revestimento | fecha sobre a poltrona antiga |
| Toldos e coberturas | lona | estica sobre a estrutura da fachada |
| Lavanderia de hotel | lençol | passa, dobra e empilha |
