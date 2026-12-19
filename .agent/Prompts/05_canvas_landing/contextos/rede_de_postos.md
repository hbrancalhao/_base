# Ficha de contexto: rede de postos de combustíveis

> Exemplo fictício. Produto, nomes e recursos foram inventados para demonstrar o preenchimento. Num projeto real, cada linha de `FATOS` precisa de fonte.

## 1. Produto

| Campo | Valor |
|---|---|
| `PRODUTO` | Bomba Cheia (fictício): acompanha os tanques, os preços e as entregas de uma rede de postos |
| `PUBLICO` | quem gerencia de 2 a 30 postos; está na estrada ou no escritório, com o celular na mão |
| `DOR` | mede o tanque com régua, anota em papel, pede combustível por telefone e descobre a falta quando o bico seca |
| `PROMESSA` | Nenhum bico seco na sua rede |
| `CTA` | Cadastrar meu primeiro posto → `/comecar` |
| `CTA_2` | Ver uma entrega no painel → `/recursos` |
| `FATOS` | lê o nível de cada tanque; avisa antes do mínimo; sugere o pedido; muda o preço em vários postos; registra a entrega na chegada do caminhão |
| `PROIBIDO_AFIRMAR` | percentual de economia; quantidade de postos atendidos; integração com marcas de bomba; previsão de preço |

## 2. Identidade

| Campo | Valor |
|---|---|
| `TOKENS` | indefinida |
| `TIPOGRAFIA` | sistema |
| `TOM` | direto, confiável, de pista. Exclui: futurista, corporativo |
| `MATERIAL_REAL` | nenhum |

## 3. Cena

| Campo | Valor |
|---|---|
| `CENA` | C01 |
| `OBJETO` | o tanque enterrado sob a pista |
| `MATERIA` | líquido que desce com cada carro e sobe com a descarga |
| `TENSAO` | sexta à tarde, o diesel encosta na marca de mínimo |
| `GESTO` | abrir a válvula de descarga |
| `VIRADA` | o nível sobe antes de o bico secar |
| `PROVA` | o aviso saiu antes da marca, por isso o caminhão já estava ali |
| `ELENCO` | cobertura, duas ilhas, placa de preços, três tanques (gasolina, etanol, diesel), caminhão-tanque, caminhonetes, carros |
| `NOMES` | Trevo, Ponte Alta, Serra Azul, Beira Rio, Contorno, Mirante |
| `FORA_DE_CENA` | fogo, faísca, marcas de bandeira, mangueira sem válvula |

## 4. Histórias

| id | Causa | Gesto ou mudança | Condição do efeito | Efeito | Resposta do produto | Cartão |
|---|---|---|---|---|---|---|
| diesel-baixo | O diesel do Trevo chega perto do mínimo | fila de caminhonetes; a válvula abre | nível do diesel passa da marca segura | O nível sobe antes de o bico secar | O aviso saiu antes; o caminhão já vinha | Diesel baixo, hoje, Pedido feito |
| preco-novo | O preço da gasolina muda às 6h | a placa troca, a fila muda de ilha | a placa terminou de virar | Placa e bomba mostram o mesmo preço | A troca foi feita uma vez só, no escritório | Preço novo, 06:00, Publicado |
| descarga-errada | O caminhão encosta no tanque quase cheio | a válvula daquele tanque não abre | a descarga entra no tanque certo | A carga não transborda | O produto conferiu o espaço antes | Descarga, 14:30, Conferida |

**Regra de visibilidade:** o gerente do posto vê só o dele; o escritório vê todos.

## 5. Interface

| Campo | Valor |
|---|---|
| `SUPERFICIE` | celular |
| `TELA` | "Tanques": produto, nível, dias restantes, botão "Pedir combustível" |
| `SELETOR` | o posto |

## 6. Seções

| Campo | Valor |
|---|---|
| `NIVEIS` | O tanque (nível a qualquer hora) · O posto (pista, preço e estoque juntos) · A rede (quem precisa de entrega primeiro) |
| `ROTINA` | 5h conferência · 10h pedido · 14h descarga · 22h fechamento |
| `FLUXOS` | escritório → postos (preço); tanques → pedido único; notas → fechamento do dia |
| `ORIGEM` | nenhum |
| `PLANOS` | nenhum |
| `PERGUNTAS` | Preciso trocar meus tanques? · E se a internet cair? · Funciona com um posto só? · Quem vê os preços? |
| `CONTADOR` | Quantos postos você tem? 1 a 30, passo 1. O CTA leva `postos=N` |

## 7. Técnica

| Campo | Valor |
|---|---|
| `STACK` | padrao |
| `ENTREGA` | esboco |
| `DESTINO` | a definir pelo projeto |
| `RESTRICOES` | sem rede externa |
