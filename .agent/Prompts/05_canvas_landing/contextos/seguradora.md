# Ficha de contexto: seguradora

> Exemplo fictício. Produto, nomes e recursos foram inventados para demonstrar o preenchimento. Num projeto real, cada linha de `FATOS` precisa de fonte.

## 1. Produto

| Campo | Valor |
|---|---|
| `PRODUTO` | Anteparo (fictício): seguro de casa, carro e pequeno negócio, contratado por item |
| `PUBLICO` | quem tem uma casa, um carro e uma loja pequena, e nunca leu uma apólice até o fim |
| `DOR` | paga um pacote que não entende e descobre o que não cobria no pior dia |
| `PROMESSA` | Pare a queda antes da casa |
| `CTA` | Simular minha proteção → `/simular` |
| `CTA_2` | nenhum |
| `FATOS` | contratação por item; aviso de sinistro pelo celular com fotos; acompanhamento do pedido; lista do que não está coberto em linguagem simples |
| `PROIBIDO_AFIRMAR` | prazo de pagamento; "cobertura total"; número de clientes; preço sem simulação |

## 2. Identidade

| Campo | Valor |
|---|---|
| `TOKENS` | indefinida |
| `TIPOGRAFIA` | sistema |
| `TOM` | franco, leve, firme. Exclui: alarmista, institucional |
| `MATERIAL_REAL` | nenhum |

## 3. Cena

| Campo | Valor |
|---|---|
| `CENA` | C03 |
| `OBJETO` | uma fileira de coisas da vida, em pé, prontas para cair |
| `MATERIA` | peso: cada peça derruba a seguinte, maior que ela |
| `TENSAO` | uma xícara cai e a queda cresce até a casa |
| `GESTO` | tirar uma peça do caminho |
| `VIRADA` | a queda termina no vazio |
| `PROVA` | a lacuna é o item protegido |
| `ELENCO` | na ordem da fila, que é também a ordem de altura: xícara, chave, celular, cano, bicicleta, geladeira, carro, vitrine da loja, casa |
| `NOMES` | nenhum |
| `FORA_DE_CENA` | acidente com pessoas, fogo, hospital, guarda-chuva, família de banco de imagem |

## 4. Histórias

| id | Causa | Gesto ou mudança | Condição do efeito | Efeito | Resposta do produto | Cartão |
|---|---|---|---|---|---|---|
| carro | Uma distração pequena no trânsito | a queda começa no celular; a peça do carro sai da fila | nada se move e a casa está em pé | A queda acaba no vazio | O aviso é feito ali mesmo, com fotos | Batida leve, hoje, Em análise |
| loja | Um cano estoura na loja | a queda começa no cano; a peça da vitrine sai da fila | nada se move e a casa está em pé | O prejuízo não chega em casa | A vistoria é marcada pelo celular | Cano estourado, 08:40, Vistoria marcada |
| sem-protecao | Ninguém tira nenhuma peça | a queda começa na xícara | a casa toca o tampo | Tudo cai | O simulador marca as peças que podiam sair da fila | Nenhum item protegido |

**Regra de visibilidade:** cada pessoa vê só os próprios itens.

## 5. Interface

| Campo | Valor |
|---|---|
| `SUPERFICIE` | celular |
| `TELA` | "Meus itens": item, situação, botão "Avisar um problema" |
| `SELETOR` | o item protegido |

## 6. Seções

| Campo | Valor |
|---|---|
| `NIVEIS` | O objeto · A casa · O negócio |
| `ROTINA` | nenhum |
| `FLUXOS` | várias fotos → um aviso só; um aviso → vistoria, oficina e você |
| `ORIGEM` | nenhum |
| `PLANOS` | nenhum |
| `PERGUNTAS` | O que não está coberto? · Posso proteger só o carro? · Como aviso um problema? · Posso cancelar? |
| `CONTADOR` | O que você não pode perder? 1 a 6 itens. O CTA leva `itens=` com os escolhidos |

## 7. Técnica

| Campo | Valor |
|---|---|
| `STACK` | padrao |
| `ENTREGA` | esboco |
| `DESTINO` | a definir pelo projeto |
| `RESTRICOES` | sem rede externa |
