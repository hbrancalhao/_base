# C11. O passo desenhado no ar

> **Setor:** fisioterapia
> **Em uma frase:** uma pessoa atravessa a tela e deixa no ar o rastro de cada articulação; o passo torto se vê como linha torta, e o visitante a endireita.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| movimento do corpo | **corrigir a postura** | de lado, parada, como estúdio | esqueleto com cinemática inversa + rastro |

## Por que funciona

Quem sente dor não enxerga o próprio movimento. A cena mostra o que o fisioterapeuta vê e o paciente não. É a fotografia de movimento do século XIX, feita ao vivo.

## O que se vê

Fundo liso. Uma figura em poucos traços grossos caminha da esquerda para a direita. Atrás dela ficam as poses anteriores, cada vez mais claras, e três linhas contínuas: quadril, joelho, calcanhar. São as linhas que o olho segue.

## Roteiro

1. **Tensão:** a pessoa manca de leve. A linha do quadril sobe de um lado só.
2. **Gesto:** o visitante segura o ponto do quadril e o nivela.
3. **Virada:** o passo seguinte sai diferente. As linhas novas são regulares ao lado das antigas, que continuam ali.
4. **Prova:** o cartão mostra o exercício do dia e a comparação entre a primeira sessão e hoje.

## Movimento

```
ciclo        φ += dt / T ; perna esquerda e direita defasadas de 0.5
apoio        : 60% do ciclo, o pé fica FIXO no chão; balanço: 40%, arco com altura h
perna        : cinemática inversa de 2 ossos:
               cos(joelho) = (a² + b² - d²) / (2ab); passo e altura do quadril escolhidos para d ≤ 0.98 * (a + b)
               no toque e na saída do pé (limitar d faz o pé escorregar)
quadril      : y = base - A * cos(4πφ)   // φ = 0 no toque do calcanhar: mais alto no meio do apoio ; inclinação = desvio do controle
marcha       = normal + peso * desvio        // o desvio é um conjunto pequeno de parâmetros
rastro       : pose carimbada a cada 1/12 de ciclo; linhas com todos os pontos
antes/depois : duas faixas de rastro, com traço diferente além do tom
```

O pé que escorrega no chão destrói a credibilidade. É o primeiro item a verificar.

## Controles

`hip`, `knee`, `trunk` (desvio de -1 a 1) · `pace`. No teclado: um controle deslizante por articulação, com texto: "quadril direito 2 graus mais alto".

## Na página

**Três escalas:** a articulação · o passo · o dia. **Fechamento:** "Há quanto tempo dói?" não usa número na cena; muda o comprimento do rastro irregular antes da correção.

## Construção

Canvas 2D basta e o traço fica melhor. As poses antigas vão para um canvas em cache. **Estático:** seis poses sobrepostas e as três linhas. É a imagem de cartaz. **Celular:** caminhada em esteira, com o rastro correndo para trás.

**Toque:** no celular, o gesto direto só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Alternativa sempre presente: tocar para escolher e tocar para soltar, ou um controle deslizante.

## Não faça

Prometer cura ou prazo. Diagnóstico pela página. Esqueleto médico realista, corpo atlético idealizado ou zona de dor pulsando em vermelho. Represente corpos variados, incluindo quem usa bengala ou cadeira de rodas, com o próprio gráfico de movimento.

## Teste próprio

Deslocamento do pé em apoio menor que 0,5 px, e o limite de alcance da perna nunca é acionado. Comprimento dos ossos constante. Desvio zero produz lados iguais.

## Ficha de partida

Promessa: "Veja o passo que está doendo" · CTA: "Agendar avaliação" · Tensão: a pessoa compensa sem perceber · Histórias: joelho, coluna, volta ao esporte · Contador: tempo com dor

## A mesma física em outros setores

| Setor | Movimento | Corrigir |
|---|---|---|
| Ergonomia industrial | levantar uma caixa | altura da bancada |
| Academia de dança | salto e queda | o eixo do corpo |
| Calçados esportivos | pisada | a palmilha certa |
