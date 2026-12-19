# C14. Cabe tudo no caminhão

> **Setor:** transportadora de mudanças
> **Em uma frase:** a sala inteira está na calçada e o baú do caminhão parece pequeno; o visitante solta os móveis e eles se encaixam.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| móveis com volume e peso | **soltar e acomodar** | baú em corte, de lado | corpos rígidos 2D com pilha estável |

## Por que funciona

Quem vai se mudar pergunta duas coisas: cabe, e quebra? A cena responde às duas sem formulário.

## O que se vê

O caminhão em corte lateral ocupa dois terços da largura. Na calçada, sofá, geladeira, colchão, bicicleta, vaso e caixas. Cada móvel tem silhueta de verdade e comportamento de verdade: o colchão dobra um pouco, a geladeira é pesada, o vaso tem medo.

## Roteiro

1. **Tensão:** jogado de qualquer jeito, o sofá atravessa e metade fica de fora.
2. **Gesto:** o visitante arrasta e solta. A geladeira vai para o fundo, as caixas preenchem os vãos.
3. **Virada:** a porta fecha, o caminhão anda, freia no semáforo, e **nada se mexe**.
4. **Prova:** na casa nova, a porta abre e os móveis saem na ordem certa. O cartão mostra a lista conferida.

## Física

```
corpos        : caixas orientadas; formas complexas = união de 2 a 4 caixas; colchão = 2 caixas com dobradiça e mola
contato       : teorema dos eixos separadores + impulsos sequenciais, 10 iterações
estabilidade  : guarde o impulso do quadro anterior (warm starting), senão a pilha treme
atrito        : 0.6 entre móveis, 0.8 no piso do baú
dorme         : velocidade abaixo do limite por 0.5 s
lombada       : aceleração vertical abaixo de 0.8 g (nada salta)
frenagem      : aceleração horizontal; é ela que desloca a carga solta. Carga justa ou amarrada não se move
arraste       : mola entre o ponteiro e o ponto segurado, força limitada; nunca teleporte o corpo
encaixe       : sugestão em contorno tracejado, calculada por varredura do canto mais baixo
```

## Controles

`items` (o que vai) · `place` (posição) · "Acomodar tudo", que usa a sugestão. No teclado: escolher o móvel na lista, com "Colocar no fundo", "Colocar na frente" e "Tirar".

## Na página

**Três escalas:** a caixa · o caminhão · a rota. **Fechamento:** "Quantos cômodos?" (1 a 8) põe os móveis típicos na calçada e troca o tamanho do caminhão.

## Construção

Canvas 2D com até 30 corpos. A cena automática reproduz uma solução gravada por semente; a física livre só liga quando o visitante pega algo. **Estático:** baú cheio e porta entreaberta. **Celular:** baú na vertical, 10 itens, arraste só dentro da cena.

**Toque:** no celular, o gesto direto só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Alternativa sempre presente: tocar para escolher e tocar para soltar, ou um controle deslizante.

## Não faça

Transformar em jogo: sem pontos, tempo, fases ou peças geométricas que caem em grade. Objeto que se quebra em estilhaços. Caixa com rosto.

## Teste próprio

Pilha de 8 itens parada por 60 s se desloca menos de 1 px. Nenhuma sobreposição maior que 0,5 px em repouso. A solução gravada cabe sempre.

## Ficha de partida

Promessa: "Sua casa inteira, sem susto" · CTA: "Calcular minha mudança" · Tensão: o sofá que não passa · Histórias: apartamento pequeno, casa com piano, mudança de escritório · Contador: cômodos

## A mesma física em outros setores

| Setor | Itens | Baú |
|---|---|---|
| Guarda-volumes | o que não cabe em casa | o box do tamanho certo |
| Comércio eletrônico | produtos do pedido | a menor caixa possível |
| Cozinha planejada | panelas e eletros | o armário sob medida |
