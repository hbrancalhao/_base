# C15. O prédio em corte

> **Setor:** administração de condomínios
> **Em uma frase:** a parede da frente do prédio sumiu; em cada janela vive alguém, e o visitante acende um apartamento para descobrir o que está acontecendo.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| vidas em vinhetas | **acender uma janela** | de frente, sobe como elevador | pequenas rotinas animadas em grade |

## Por que funciona

Condomínio se vende falando de boleto e assembleia. O visitante se importa com a vizinha, a infiltração e o portão. Aqui ele vê o prédio como quem mora.

## O que se vê

Um prédio de seis andares sem a fachada, como casa de boneca. Doze apartamentos, escada, elevador, garagem e caixa-d'água. Cada cômodo tem uma cena de 4 a 8 segundos: alguém rega planta, uma criança pula, um cano pinga. À noite, quase tudo escuro, o prédio respira.

## Roteiro

1. **Tensão:** um pingo no 4º andar. A mancha desce para o 3º.
2. **Gesto:** o visitante acende o 3º e vê o morador olhando para o teto.
3. **Virada:** o aviso sobe pela escada como uma luz, chega ao 4º, ao zelador, ao encanador. O pingo para.
4. **Prova:** o cartão mostra o chamado com começo, meio e fim. Outra janela já tem outra história.

## Movimento

```
morador       : máquina de estados com 3 a 5 ações; caminho por cômodos e escada, com semente
passo         : velocidade constante e pose em 4 quadros; parar também é uma ação
elevador      : trapézio de velocidade; atende os chamados no sentido em que está andando (coletivo seletivo)
água          : mancha cresce por andar com 1 - exp(-t / τ), segue o cano, não a gravidade pura
luz           : acende com queda quadrática dentro do cômodo; vaza pela porta aberta
sincronia     : no máximo 3 moradores em movimento ao mesmo tempo; os outros respiram
relação       : toda história envolve 2 apartamentos. É condomínio, não é vitrine
```

## Controles

`lit` (apartamento aceso) · `hour`. Cada janela é um botão de verdade, com nome: "Apartamento 32, infiltração no teto".

## Na página

A rolagem sobe do subsolo à cobertura, e cada andar é uma seção: garagem (portão), térreo (portaria), andares (chamados), cobertura (assembleia). **Fechamento:** "Quantos apartamentos?" (4 a 120) ergue o prédio andar por andar.

## Construção

Canvas 2D ou SVG por cômodo; só os cômodos visíveis animam. Os desenhos são formas próprias, em dados: cada cômodo é uma lista de móveis e uma rotina. **Estático:** noite, três janelas acesas. **Celular:** duas colunas, um andar e meio por tela.

## Não faça

Personagem mascote. Estereótipo de vizinho, porteiro ou empregada. Vigilância: o produto cuida do prédio, não espia moradores, e a cena deixa isso claro usando só o que foi comunicado num chamado.

## Teste próprio

Nenhum morador atravessa parede em 10 minutos simulados. No máximo 3 se movem ao mesmo tempo. Toda história termina resolvida.

## Ficha de partida

Promessa: "Do pingo ao encanador, sem reunião" · CTA: "Cadastrar meu condomínio" · Tensão: a mancha que desce um andar · Histórias: infiltração, portão travado, assembleia · Contador: apartamentos

## A mesma física em outros setores

| Setor | Prédio | Janelas |
|---|---|---|
| Hotel | andares de quartos | check-in, arrumação, café da manhã |
| Escola | salas em corte | o que cada turma faz às 10h |
| Residência para idosos | quartos e jardim | rotina de cuidado, com dignidade |
