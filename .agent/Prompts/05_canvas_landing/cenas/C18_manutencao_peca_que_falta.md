# C18. A peça que falta

> **Setor:** manutenção industrial
> **Em uma frase:** uma máquina inteira parada por um dente quebrado; o visitante encaixa a engrenagem e o movimento se espalha até o outro lado da tela.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| engrenagens e correias | **encaixar e dar partida** | de frente, desliza com o movimento | transmissão por relação de dentes |

## Por que funciona

Parada de máquina é o medo do setor, e o culpado é quase sempre uma peça barata. A cena põe a peça na mão do visitante e devolve o som da fábrica sem tocar som nenhum.

## O que se vê

Um mecanismo largo, de ponta a ponta: motor à esquerda, quinze engrenagens, duas correias, uma biela, e à direita uma esteira com caixas. Está tudo parado. No meio, um eixo vazio. Encostada embaixo, a engrenagem nova.

## Roteiro

1. **Tensão:** o motor gira sozinho. Do eixo vazio em diante, nada. As caixas esperam.
2. **Gesto:** o visitante leva a peça até o eixo. Os dentes procuram o encaixe e entram.
3. **Virada:** ao encaixar, o motor para e dá partida suave de novo. O movimento passa pela peça nova e acorda uma engrenagem, depois outra, a correia estica, a biela sobe, a caixa anda.
4. **Prova:** volta três semanas: um dente com folga já tremia. O cartão mostra a troca marcada para o domingo, com a fábrica parada por decisão.

## Mecânica

```
relação       ω_j = -ω_i * z_i / z_j            // engrenadas; com correia, mesmo sentido
distância     entre eixos = m * (z_i + z_j) / 2  // mesmo módulo m em todo o trem
fase          φ_j = ângulo que põe o dente no vão da vizinha; calcule uma vez por par
dente         : perfil em trapézio com flancos curvos, 20° de pressão; gere o contorno por código
partida       : ao encaixar, o motor para e ω sobe de novo com τ = 600 ms ; com ω ainda baixo, a folga de 1,5° por par
                atrasa a vizinha de forma VISÍVEL (com o trem já girando, a folga se consome em ~4 ms e some)
correia       : tangentes externas comuns + arcos; textura anda com ω * r
biela         : x = r cos φ + sqrt(l² - r² sin² φ)
desgaste      : tremor de amplitude pequena na fase, crescente, antes da quebra
```

A folga é o segredo. Com ela, o movimento viaja de peça em peça; sem ela, tudo liga junto e parece vídeo.

## Controles

`slot` (peça no lugar ou não) · `speed` · `wear`. No teclado: "Encaixar a peça", "Retirar", e o controle de velocidade.

## Na página

O mecanismo atravessa a página: a correia sai do hero e move algo em cada seção, como fio condutor. **Três escalas:** o dente · a máquina · a fábrica. **Fechamento:** "Quantas máquinas você mantém?" (1 a 60) engrena mais um conjunto a cada passo, todos ligados. Acima de 8, os conjuntos extras são um sprite girando cada (60 máquinas desenhadas peça a peça passam de 900 sólidos).

## Construção

Canvas 2D com cada engrenagem em cache e só rotação no laço, ou SVG com `transform` abaixo de 20 peças. **Estático:** o eixo vazio e a peça ao lado. **Celular:** o trem desce na vertical, com sete engrenagens.

**Toque:** no celular, o gesto direto só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Alternativa sempre presente: tocar para escolher e tocar para soltar, ou um controle deslizante.

## Não faça

Engrenagens que não se tocam ou giram no mesmo sentido: é o erro clássico do ícone, e todo mecânico vê. Três engrenagens em triângulo, que travam. Latão e estética vitoriana.

## Teste próprio

Em todo par engrenado, `ω_i z_i + ω_j z_j = 0`, e não há sobreposição de dentes em 360 posições. O grafo do trem não tem ciclo ímpar.

## Ficha de partida

Promessa: "Troque a peça antes da parada" · CTA: "Cadastrar minhas máquinas" · Tensão: linha parada por uma peça pequena · Histórias: dente gasto, correia frouxa, parada programada · Contador: máquinas

## A mesma física em outros setores

| Setor | Trem | Peça que falta |
|---|---|---|
| Recrutamento | etapas de uma operação | a pessoa certa no posto |
| Contabilidade | notas, folha, impostos | o documento que trava o fechamento |
| Produção de eventos | fornecedores em sequência | o que não confirmou |
