# C13. O móbile em equilíbrio

> **Setor:** planejamento financeiro familiar
> **Em uma frase:** um móbile pendurado no teto, com a casa, a escola, o lazer e a dívida; o visitante move um peso e o resto todo se ajusta.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| peso e alavanca | **pendurar e deslizar** | de baixo para cima, leve giro | hastes articuladas com torque |

## Por que funciona

Orçamento em planilha parece punição. No móbile, gastar mais num lado não é erro: é um peso que precisa de outro ponto de apoio. O visitante entende compensação com a mão.

## O que se vê

Quatro hastes finas penduradas umas nas outras, em cascata, com cinco formas recortadas e foscas (cada haste tem uma ponta para a forma e outra para a haste de baixo; a última tem duas formas). A sombra do conjunto na parede gira devagar. Muito espaço vazio. O título fica onde o móbile não alcança.

## Roteiro

1. **Tensão:** cai uma peça nova e pesada: um conserto. O conjunto despenca para um lado e balança.
2. **Gesto:** o visitante desliza o ponto de apoio, ou tira um peso de outra haste.
3. **Virada:** o balanço diminui, as hastes voltam à horizontal uma a uma, de baixo para cima.
4. **Prova:** a reserva era uma peça pequena na ponta da haste mais longa: com pouco peso e bom braço, segurou o conserto. O cartão mostra o plano do mês.

## Física

```
haste i      τ = (m_esq * a - m_dir * b) * g * cos(θ) ; I = m_esq * a² + m_dir * b²
             θ'' = τ / I - c * θ' - k * sin(θ)          // k pequeno: apoio acima do centro de massa
massa        : de uma haste = soma de tudo que está pendurado nela
ordem        : resolva das folhas para o teto a cada passo fixo de 1/120 s
giro         : cada haste gira no fio com velocidade própria, ida e volta, mais que 20 s por ciclo
equilíbrio   : sugestão de apoio = L * m_dir / (m_esq + m_dir), mostrada como uma marca discreta
limite       : |θ| menor que 50°
```

## Controles

`weight[i]` · `pivot[i]`. Cada peça é um botão com nome; setas deslizam o apoio. O texto diz o estado: "Moradia pesa mais que o resto. Apoio precisa ir para a esquerda."

## Na página

**Três escalas:** a despesa · o mês · o ano. **Fechamento:** "Quantas pessoas dependem dessa renda?" (1 a 5) pendura uma figura por pessoa, uma em cada ponta livre.

## Construção

Canvas 2D com traço fino; a sombra é o mesmo desenho projetado, com opacidade baixa e sem desfoque. **Estático:** conjunto inclinado, com a peça nova pendurada. **Celular:** três hastes e quatro formas, e o apoio se move por controle deslizante, não por arraste fino.

## Não faça

Conselho de investimento ou promessa de rendimento. Cofrinho, moeda, seta subindo. Imitar a obra de um escultor específico: as formas saem do domínio, não da arte dele.

## Teste próprio

Com o apoio no ponto calculado, o ângulo final é menor que 1°. A energia só diminui quando ninguém mexe.

## Ficha de partida

Promessa: "Todo mês fecha com o apoio certo" · CTA: "Montar meu orçamento" · Tensão: o conserto que ninguém previu · Histórias: conserto, escola nova, renda que varia · Contador: pessoas na família

## A mesma física em outros setores

| Setor | Pesos | Apoio |
|---|---|---|
| Nutrição | refeições do dia | horário e porção |
| Gestão de equipe | demandas por pessoa | redistribuir a carga |
| Engenharia de guindastes | carga e contrapeso | alcance seguro da lança |
