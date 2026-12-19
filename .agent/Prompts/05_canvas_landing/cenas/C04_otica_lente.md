# C04. A lente que devolve o mundo

> **Setor:** ótica
> **Em uma frase:** a página inteira está fora de foco; o visitante passa uma lente por cima, gira o grau e o mundo fica nítido.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| luz que atravessa vidro | **ajustar o foco** | de frente, o olho é a câmera | desfoque variável + refração no fragmento |

## Por que funciona

Ninguém precisa de explicação: a pessoa **sente** o problema e a solução em dois segundos. A interface inteira vira o teste de vista.

## O que se vê

Uma rua no fim da tarde: placa de ônibus, cardápio de calçada, rosto numa janela, fio com passarinhos. Tudo desfocado, as luzes viram discos. No centro, uma lente redonda de armação fina, e dentro dela a rua existe de verdade.

## Roteiro

1. **Tensão:** não dá para ler a placa. O ônibus chega e o número é um borrão.
2. **Gesto:** o visitante leva a lente até a placa e gira o aro. Passa do ponto, volta, acerta.
3. **Virada:** o número do ônibus aparece. A nitidez **transborda** da lente e toma a cena inteira.
4. **Prova:** o cartão mostra a receita guardada e a data do próximo exame.

## Óptica

```
profundidade   : mapa por camada (perto, meio, longe)
círculo        c(p) = |1/z_foco - 1/z(p)| * abertura           // raio do desfoque por ponto
fora da lente  : c com o grau do visitante em erro
dentro         : c com (erro + grau da lente) → zero quando grau = -erro
refração       uv += normal.xy * espessura(r) * (1 - 1/n)       // só perto do aro
discos de luz  : sprites separados, raio = c, para o desfoque ter cara de olho e não de filtro
transbordo     : raio de nitidez cresce do centro da lente com 1 - exp(-t / 500ms)
```

O desfoque usa uma pirâmide de 4 texturas reduzidas e interpola entre elas. Não faça desfoque gaussiano de raio grande por pixel.

## Controles

`lensX`, `lensY` · `power` (-4 a +4, passo 0,25) · `problem` (perto, longe; astigmatismo só com controles `cyl` e `axis` e desfoque que muda com a direção, ou fica fora). O `power` é um controle deslizante em HTML com `aria-valuetext`: "longe nítido, perto borrado".

## Na página

**Três escalas:** a letra · o rosto · a rua. **Fechamento:** "Há quantos anos foi seu último exame?" (0 a 10) aumenta o desfoque da cena devagar.

**Regra inegociável:** o desfoque atinge só o canvas. Título, texto e CTA são sempre nítidos, desde o primeiro quadro.

## Construção

WebGL2. A cena é desenhada pelo próprio código em camadas chapadas, num quadro fora da tela, e o desfoque lê dali. **Estático:** metade nítida dentro da lente, metade em discos de luz. **Celular:** a lente segue o dedo só na horizontal; resolução pela metade, que aqui não se nota.

## Não faça

Diagnóstico: a página não mede a visão de ninguém, e precisa dizer isso. Vidro fosco decorativo na interface. Arco-íris na borda da lente.

## Teste próprio

Com `power = -erro`, o raio do desfoque dentro da lente é zero em toda a camada. A lente nunca cobre o CTA.

## Ficha de partida

Promessa: "Volte a ler a placa do ônibus" · CTA: "Trazer minha receita" (oferecer exame de vista numa ótica depende da regra profissional vigente: confirme antes de usar esse CTA) · Tensão: a pessoa se acostumou a enxergar mal · Histórias: placa longe, cardápio perto, luzes à noite · Contador: anos desde o último exame

## A mesma física em outros setores

| Setor | Borrado | Lente |
|---|---|---|
| Auditoria | planilha ilegível | a linha que não bate |
| Consultoria de dados | multidão de pontos | o grupo que importa |
| Restauração de arte | tela escurecida | a cor original sob o verniz |
