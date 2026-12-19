# C09. A areia desenha a nota

> **Setor:** escola de música
> **Em uma frase:** grãos de areia espalhados numa placa; o visitante toca uma nota e eles correm para formar um desenho, diferente em cada tom.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| areia sobre placa vibrando | **tocar uma nota** | de cima, parada | partículas que fogem da vibração |

## Por que funciona

É um experimento real e quase ninguém viu. O aluno que se acha sem ouvido toca uma tecla e produz uma figura perfeita. O som deixa de ser abstrato.

## O que se vê

Uma placa quadrada de metal escuro, presa no centro, e doze mil grãos claros. Embaixo, uma oitava de teclas grandes. Nada além disso: é a cena mais quieta da coleção, e a que mais prende.

## Roteiro

1. **Tensão:** a areia está espalhada, sem forma.
2. **Gesto:** o visitante toca uma tecla. Os grãos saltam onde a placa vibra.
3. **Virada:** em dois segundos eles se acomodam nas linhas paradas e surge uma figura simétrica.
4. **Prova:** outra tecla, outra figura. Três notas em sequência formam uma frase, e o cartão mostra a primeira aula com aquelas notas.

## Física

```
placa        u(x, y) = cos(nπx) cos(mπy) - s * cos(mπx) cos(nπy)     // x, y em [0,1]; s = ±1
vibração     A = |u| * volume(t)
grão         : v += aleatório_semeado * A * força - v * atrito ; p += v * dt
deriva       : p -= ∇(u²) * k * volume(t) * dt   // leva à linha parada; sem volume, para
borda        : grão que sai volta pela borda oposta a ele, com pouca velocidade
tecla → (n, m, s) : tabela fixa, da figura simples à complexa conforme a nota sobe;
                    só entram n ≠ m e u(0.5, 0.5) = 0 (com n = m e s = +1, u é zero na placa toda)
aleatório    : tabela semeada de 4.096 valores indexada por (i + passo); cos e sin de nπx em tabelas 1D
               (um gerador por grão a cada passo custa ~20 ms por quadro com CPU 4×)
volume(t)    : ataque curto, queda em 2.5 s; sem volume, os grãos param onde estão
```

Som **desligado até o visitante tocar uma tecla**: o toque é a permissão. Use um oscilador curto com envelope; a cena funciona igual sem áudio. Há um botão de silêncio ao lado das teclas.

## Controles

`note` (0 a 11) · `volume`. As teclas são botões em HTML com o nome da nota, e o teclado do computador também toca.

## Na página

**Três escalas:** a nota · a frase · a turma. **Fechamento:** "Quantos minutos por dia você tem?" (5 a 60): com mais tempo, a areia completa figuras mais complexas.

## Construção

WebGL2 com pontos; 12.000 grãos na CPU em `Float32Array` é um bom começo, meça. Celular com 4.000. O gradiente sai de fórmula, não de diferença. **Estático:** uma figura pronta, em um só `<path>` com no máximo 2.000 pontos (12 mil passam de 100 KB). **Celular:** placa na largura toda, oito teclas.

## Não faça

Barras de volume coloridas. Notas musicais voando. Tocar som ao rolar a página. Dizer que cada nota "tem" uma figura única na natureza: depende da placa, e a legenda conta isso.

## Teste próprio

Depois de 2,5 s, 80% dos grãos estão onde `|u| / max|u| < 0.15`. Nenhuma nota da tabela tem u identicamente zero. Mesma nota e mesma semente dão o mesmo desenho.

## Ficha de partida

Promessa: "Toque a sua primeira nota agora" · CTA: "Marcar aula experimental" · Tensão: "não tenho ouvido para música" · Histórias: primeira nota, três notas, tocar junto · Contador: minutos por dia

## A mesma física em outros setores

| Setor | Nota | Desenho |
|---|---|---|
| Tratamento acústico | frequência do ambiente | onde o som se acumula na sala |
| Terapia sonora e bem-estar | ritmo da respiração | a areia assenta junto (sem promessa clínica) |
| Ensaio de materiais | vibração aplicada | a trinca muda a figura |
