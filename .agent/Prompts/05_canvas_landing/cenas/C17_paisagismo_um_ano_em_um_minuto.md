# C17. Um ano no jardim

> **Setor:** paisagismo
> **Em uma frase:** um quintal de terra batida; o visitante planta onde clicar e passa os meses com o dedo, até o jardim ter sombra, flor e folha no chão.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| planta que cresce | **plantar e passar os meses** | altura dos olhos, parada | crescimento por regras, função do tempo |

## Por que funciona

O cliente compra um projeto que só fica bonito em um ano, e precisa confiar nesse ano. A cena entrega a espera, incluindo o inverno.

## O que se vê

O mesmo enquadramento do começo ao fim, como uma câmera esquecida no tripé: muro, portão, banco, terra. Tudo muda menos o lugar. As plantas são traço e mancha, com espécies de silhuetas bem diferentes: touceira, arbusto redondo, trepadeira, árvore de copa.

## Roteiro

1. **Tensão:** terra, muro quente e um banco onde ninguém senta.
2. **Gesto:** o visitante planta três espécies (a árvore já entra formada, com cerca de 3 m; muda não dá sombra em um ano) e gira os meses.
3. **Virada:** em julho há folhas no chão; em outubro a trepadeira cobre o muro e a sombra da árvore **chega ao banco**.
4. **Prova:** alguém senta. O cartão mostra o calendário de cuidados daquele jardim.

## Crescimento

```
planta        = regra(espécie, semente) → lista de ramos com instante de nascimento
idade         = T - plantio ; comprimento = L * (1 - exp(-idade / τ_espécie))
espessura     : r_pai² = Σ r_filho²
estação       : folha(T) por espécie: brota, cheia, seca, cai; perene só troca aos poucos
queda         : cada folha tem seu dia; cai em trajetória de vaivém e fica no chão até o vento
luz           : planta sombreada cresce inclinada para o claro e com menos folhas; isso depende do caminho,
                então integre mês a mês e guarde o estado de cada mês (voltar no tempo lê o estado guardado)
```

Plantar perto demais tem consequência: uma sombreia a outra. É aí que o paisagista se justifica.

## Controles

`month` (0 a 24) · `plant` (espécie e lugar). No teclado: lista de espécies, 9 lugares nomeados ("ao lado do portão") e o controle dos meses com `aria-valuetext` em mês por extenso.

## Na página

A rolagem avança os meses da página inteira: hero em agosto, planos em novembro, fechamento no ano seguinte. É o fio condutor. **Fechamento:** "Quantos metros tem o seu quintal?" muda o recuo do muro e quantas espécies cabem.

## Construção

Canvas 2D. Cache só do mês atual e dos vizinhos (±1), ou `Path2D` por mês: bitmap de todos os meses passa de 500 MB. **Estático:** o jardim em outubro. **Celular:** enquadramento vertical com muro e árvore, cinco lugares.

## Não faça

Verde por hábito: a paleta parte dos tokens e a estação muda a luminosidade. Pétalas voando sem motivo. Fractal simétrico. Espécie inexistente na região da ficha.

## Teste próprio

`month` ida e volta dá o mesmo quadro. Nenhuma folha nasce antes do ramo. A sombra da árvore alcança o banco no mês que a legenda diz.

## Ficha de partida

Promessa: "Plante hoje, veja outubro" · CTA: "Enviar foto do meu quintal" · Tensão: quintal que ninguém usa · Histórias: sombra no banco, muro coberto, jardim que aguenta seca · Contador: metros quadrados

## A mesma física em outros setores

| Setor | Muda | Os meses mostram |
|---|---|---|
| Reflorestamento | talhão de mudas | a mata fechando a copa |
| Previdência | aporte pequeno | a copa que só o tempo faz (sem prometer rendimento) |
| Escola de formação longa | primeira aula | a prática que engrossa o tronco |
