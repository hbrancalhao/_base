# Ficha de contexto: [NOME]

> **Este é o único arquivo que muda de um projeto para outro.** Preencha, salve e aponte o prompt mestre para ele.
> Campo obrigatório vazio faz o agente parar e perguntar. Campo opcional vazio: escreva `nenhum`.
> Marque cada afirmação sobre o produto como **FATO** (conferido em código, contrato ou com o dono) ou **PROPOSTA** (precisa de aval). PROPOSTA não vai para a página sem confirmação.

## 1. Produto

| Campo | Obrigatório | Valor |
|---|---|---|
| `PRODUTO` | sim | nome e o que faz, em uma frase |
| `PUBLICO` | sim | quem decide, onde está e o que tem na mão quando usa |
| `DOR` | sim | como a pessoa resolve isso hoje e o que dá errado |
| `PROMESSA` | sim | o título da página, até 7 palavras, com verbo |
| `CTA` | sim | verbo + objeto, e para onde leva |
| `CTA_2` | não | ação secundária |
| `FATOS` | sim | lista do que o produto comprovadamente faz |
| `PROIBIDO_AFIRMAR` | não | o que parece verdade e não é (recurso ausente, número sem fonte) |

## 2. Identidade

| Campo | Obrigatório | Valor |
|---|---|---|
| `TOKENS` | sim | caminho do arquivo de tema, ou `indefinida` (o agente para e pergunta) |
| `TIPOGRAFIA` | sim | famílias em uso, ou `sistema` |
| `TOM` | sim | 2 ou 3 adjetivos e o que eles excluem |
| `MATERIAL_REAL` | sim | fotos, prints, textos e prova social autorizados, ou `nenhum` |

## 3. Cena

Com `CENA: auto` ou `inventar`, só `CENA` é obrigatório: o agente propõe os demais no mapa do domínio, marcados como PROPOSTA, e você corrige. Com uma cena escolhida (`C01`…`C18`), preencha tudo.

| Campo | Obrigatório | Valor |
|---|---|---|
| `CENA` | sim | `auto` (escolhe entre as prontas), `C01`…`C18`, ou `inventar` (cria uma do zero para este setor) |
| `OBJETO` | sim | a coisa do setor que o público já tocou. Concreta: "leiteira", não "experiência" |
| `MATERIA` | sim | como ela se comporta: pesa, escorre, dobra, gira, acende, cresce |
| `TENSAO` | sim | o que dá errado sem o produto, visível sem explicação |
| `GESTO` | não | o verbo da mão; vazio usa o da cena |
| `VIRADA` | sim | o que muda diante do visitante |
| `PROVA` | sim | onde o produto aparece como causa da virada |
| `ELENCO` | sim | de 4 a 10 coisas que aparecem em cena, com o nome que o setor usa |
| `NOMES` | não | nomes fictícios e verossímeis, se houver lugares ou pessoas |
| `FORA_DE_CENA` | não | o que seria clichê, ofensivo ou tecnicamente errado para quem é do ramo |

## 4. Histórias (3 a 5)

Cada história termina num quadro diferente das outras. Com `auto` ou `inventar`, pode ficar em branco: o agente propõe.

| id | Causa (até 60 caracteres) | Gesto ou mudança | Condição do efeito (medida na cena) | Efeito (até 70) | Resposta do produto | Cartão: título, quando, situação |
|---|---|---|---|---|---|---|

## 5. Interface do produto ao lado da cena

| Campo | Obrigatório | Valor |
|---|---|---|
| `SUPERFICIE` | sim | celular, tablet, painel, totem, relógio, `nenhuma` |
| `TELA` | sim | qual tela real do produto, com os rótulos reais |
| `SELETOR` | sim | o que o visitante escolhe nela (o lugar, o período, o produto) |

## 6. Seções da página

| Campo | Obrigatório | Valor |
|---|---|---|
| `NIVEIS` | sim | 3 escalas, do pequeno ao todo: nome, uma frase, o que muda na cena |
| `ROTINA` | não | os momentos da semana ou do dia em que o produto aparece |
| `FLUXOS` | não | 2 a 4 relações "de muitos para um" ou "de um para muitos" |
| `ORIGEM` | não | história real do produto, com foto autorizada |
| `PLANOS` | não | tabela de preços confirmada |
| `PERGUNTAS` | não | 4 a 7 dúvidas reais com resposta |
| `CONTADOR` | sim | a pergunta do fechamento: "Quantos(as) ... você tem?", mínimo, máximo, passo e o que muda no CTA |

## 7. Técnica

| Campo | Obrigatório | Valor |
|---|---|---|
| `STACK` | sim | `padrao` (a deste repositório) ou descreva |
| `ENTREGA` | sim | `esboco` (HTML único), `componentes` ou `pagina` |
| `DESTINO` | sim | pasta ou lib |
| `RESTRICOES` | não | CSP, pré-renderização, navegadores, peso máximo |
