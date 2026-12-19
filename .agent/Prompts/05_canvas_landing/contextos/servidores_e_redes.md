# Ficha de contexto: servidores e redes

> Exemplo fictício. Produto, nomes e recursos foram inventados para demonstrar o preenchimento. Num projeto real, cada linha de `FATOS` precisa de fonte.

## 1. Produto

| Campo | Valor |
|---|---|
| `PRODUTO` | Contravia (fictício): desvia o tráfego quando um servidor falha e avisa quem está de plantão |
| `PUBLICO` | quem responde pela operação de sistemas em empresa média; recebe o chamado de madrugada, no celular |
| `DOR` | o cliente descobre a queda primeiro; o desvio é manual e depende de quem sabe o comando |
| `PROMESSA` | Um servidor cai. Seu cliente nem percebe |
| `CTA` | Conectar meu primeiro servidor → `/comecar` |
| `CTA_2` | Ver o registro de uma falha → `/exemplo` |
| `FATOS` | verifica cada servidor; tira da rota o que não responde; devolve quando volta; avisa o plantão; guarda a linha do tempo da falha |
| `PROIBIDO_AFIRMAR` | percentual de disponibilidade; tempo de desvio em milissegundos; "zero perda"; nomes de clientes |

## 2. Identidade

| Campo | Valor |
|---|---|
| `TOKENS` | indefinida |
| `TIPOGRAFIA` | sistema |
| `TOM` | calmo, exato, sem alarme. Exclui: hacker, futurista |
| `MATERIAL_REAL` | nenhum |

## 3. Cena

| Campo | Valor |
|---|---|
| `CENA` | C02 |
| `OBJETO` | a tomada de um gabinete no corredor de servidores |
| `MATERIA` | luz que corre sob o piso e procura passagem |
| `TENSAO` | um gabinete para no horário de maior movimento |
| `GESTO` | puxar a tomada |
| `VIRADA` | o tráfego hesita e contorna pelos vizinhos |
| `PROVA` | o plantão recebe o aviso já com o desvio feito |
| `ELENCO` | gabinetes, tomadas, piso vazado, cabos, porta do corredor, carrinho de manutenção |
| `NOMES` | Aroeira, Ipê, Jatobá, Cedro, Peroba, Imbuia, Angico, Jacarandá, Canela, Sucupira |
| `FORA_DE_CENA` | globo, cadeado, código verde caindo, pessoa encapuzada, porcentagem de disponibilidade |

## 4. Histórias

| id | Causa | Gesto ou mudança | Condição do efeito | Efeito | Resposta do produto | Cartão |
|---|---|---|---|---|---|---|
| queda | O Ipê para de responder | a tomada do Ipê sai | nenhum pacote em cabo morto e todas as saídas atendidas | O tráfego segue por Aroeira e Jatobá | O plantão recebe o aviso com o desvio já feito | Ipê fora, 02:14, Desviado |
| manutencao | O Cedro entra em manutenção | o tráfego sai **antes** de a tomada ser puxada | carga do Cedro chega a zero | O Cedro desliga sem ninguém nele | A janela foi programada | Manutenção, 23:00, Programada |
| pico | O movimento dobra ao meio-dia | o controle de tráfego sobe | a carga de todos fica abaixo do limite | Dois gabinetes de reserva acordam | A reserva entrou sozinha e sai sozinha | Pico, 12:05, Reserva ativa |

**Regra de visibilidade:** o plantão vê todos; cada equipe vê os servidores dela.

## 5. Interface

| Campo | Valor |
|---|---|
| `SUPERFICIE` | celular |
| `TELA` | "Ocorrências": servidor, horário, situação, botão "Ver linha do tempo" |
| `SELETOR` | o servidor |

## 6. Seções

| Campo | Valor |
|---|---|
| `NIVEIS` | O servidor (sinais de vida) · O serviço (vários servidores, um endereço) · A operação (todos os serviços numa tela) |
| `ROTINA` | madrugada da falha · manhã da revisão · tarde da manutenção |
| `FLUXOS` | vários servidores → um aviso só; uma falha → equipe certa |
| `ORIGEM` | nenhum |
| `PLANOS` | nenhum |
| `PERGUNTAS` | Preciso mudar meu código? · E se o próprio serviço cair? · Dá para testar sem risco? · Onde ficam os registros? |
| `CONTADOR` | Quantos servidores você cuida? 2 a 40, passo 1. O CTA leva `servidores=N` |

## 7. Técnica

| Campo | Valor |
|---|---|
| `STACK` | padrao |
| `ENTREGA` | esboco |
| `DESTINO` | a definir pelo projeto |
| `RESTRICOES` | sem rede externa |
