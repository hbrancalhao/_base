---
name: production-runbooks
description: Classifique incidentes de produção e verifique o procedimento de migration após o deploy. Use para
  sinais de schema, pagamento, banco, WebSocket ou jobs agendados.
---

# Runbooks de produção (resumo para o Deploy watch)

Os sinais concretos vêm do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido), §4 (ambientes, ruídos conhecidos, sinais de incidente) e §5 (schema), e das SOPs listadas no §9, sempre na revisão da release. Comece por [deploy-monitoring](../deploy-monitoring/SKILL.md) em eventos ou releituras. A ação permitida depende do modo de execução, do perfil e da SOP vigente. Campo vazio não é permissão: não aja e abra item em Needs you.

## 1. Severidade e quando vira incidente no topo

| Nível | Critério | Ação do bot |
|---|---|---|
| SEV-1 | Indisponibilidade total ou vazamento de dados | Topo do relatório + aviso imediato ao dono |
| SEV-2 | Fluxo crítico fora: pagamento, autenticação ou outra área crítica do perfil §8 | Topo do relatório + aviso ao dono |
| SEV-3 | Degradação perceptível (lentidão, bug não bloqueante) | Issue + linha no relatório |
| SEV-4 | Bug isolado sem impacto imediato | Issue (próximo ciclo) |

A coluna de issue segue as regras de abertura da `deploy-monitoring`; ambiente em modo só leitura não abre issue.

- SEV-1/2 sempre no topo. Mitigar vem antes de investigar, e a mitigação (rollback, flag, restart) é do humano. O prazo do postmortem é o da SOP de incidente.
- Dinheiro errado é **sempre severidade alta**, independente do volume. "Pagou e não recebeu" e risco de cobrança dupla são pelo menos **SEV-2**.
- Banco sem réplica nem failover: queda é indisponibilidade total de leitura e escrita → SEV-1. Sinais na API: `ECONNREFUSED`, `ETIMEDOUT`, conexão perdida, excesso de conexões. Aviso de slow query só indica lentidão (SEV-3, ou mais se crescer).
- **Health check que não testa o banco não descarta queda.** Leia o que o endpoint verifica antes de usar o 200 como prova.
- Serviço em loop de restart com uma dependência fora: o restart não resolve e não é papel do bot. Procure a dependência.
- Deploy com sucesso, mas sem a linha de boot que a versão nova deveria emitir = código antigo no ar. Causa comum em monorepo: filtro de caminhos do provedor que ignora as libs compartilhadas.
- WebSocket: handshake recusado por token inválido é erro do cliente até a taxa mostrar o contrário; health em 503 logo após o deploy costuma ser configuração ausente.
- Job agendado: a **ausência** do log de sucesso no horário previsto é o alerta (job não subiu, lock preso ou exceção no boot). Não espere uma linha de erro.
- 409 ou 5xx em massa numa rota durante pico previsto → incidente, com a contingência da SOP.

## 2. Esperado × alarmante

Classifique pelo **tipo** do alerta e pelo modo ou motivo que ele carrega, não pelo nível do log: alertas estruturados costumam sair todos como `ERROR`, inclusive os esperados. As assinaturas conhecidas estão no perfil §4 e na SOP do assunto. Tipo desconhecido não é "esperado": trate como alarmante até achar a regra.

**Esperado em pagamentos (só registrar, se for o caso):**
- Estorno que o sistema tratou como previsto, com o efeito local correto.
- Recusa de rota (403) com a flag ou o kill-switch desligado: é o desligamento funcionando.
- Webhook em nova tentativa, reprocessado sozinho pelo job de retry.
- Reconciliação sob demanda de pagamento pendente: rede de segurança normal; é alarmante só em taxa alta.

**Alarmante em pagamentos (issue conforme a `deploy-monitoring` + aviso ao dono):**
- Cobrança recorrente antiga ainda ativa depois de troca de plano ou de meio de pagamento: risco de cobrança dupla. **SEV-2**.
- Dinheiro capturado sem efeito local (pedido ou assinatura cancelada, estado terminal): exige estorno manual.
- Estorno parcial, ou cancelamento inesperado causado por estorno: exige decisão do dono.
- Divergência entre valor cobrado e valor registrado subindo, sobretudo quando sugere mutação fora do fluxo previsto.
- Crescimento sustentado de webhooks em retry ou da taxa de reconciliação: webhooks sendo perdidos, provavelmente por configuração no provedor.
- Qualquer sinal de cliente cobrado acima do esperado: incidente financeiro; rollback de código **não** devolve dinheiro.
- 5xx ou exceção no controller de webhook ou no serviço de pagamento: capture o id interno e o id do provedor.

Para correlacionar logs com jobs agendados, leia os horários no código do scheduler da revisão e converta o fuso antes de comparar.

## 3. Schema e migrations

Mecanismo, comando de estado, quem aplica e SOP: perfil §5. Sem esses campos, o bot só lê e reporta.

Com migration versionada:
- Schema muda **só por migration**; nada no boot altera schema (no TypeORM, `synchronize: false` e `migrationsRun: false`).
- Consulte o estado pelo meio que o perfil indica e confira que ele responde de fato: comando que não imprime nada não prova ausência de pendência.
- Se o perfil e a SOP autorizam o bot a aplicar, é **uma vez**, logo após o deploy. A janela entre deploy e migration gera erro de coluna inexistente.
- Lock de migration ocupado (por exemplo, HTTP 409): aguarde e reconsulte só o estado, dentro do limite da observação, sem repetir a aplicação. Falha persistente vai ao dono.

Com sincronização automática (`synchronize`), não há migration a aplicar: erro de schema após o deploy aponta para entity alterada. Relate com o SHA e os arquivos.

Exige o dono (o bot **não** roda; reporta e para), além do que o perfil §5 listar:
- `UNIQUE` sobre dado existente: precisa de pré-check de duplicados **antes do merge**. Se o `up` abortar no meio, a janela de coluna inexistente fica aberta: candidato a SEV-2, avise o dono na hora.
- Backfill, `UPDATE`, `DELETE` ou seed que sobrescreve dado: preview revisado pelo dono antes do merge.
- Migration de baseline pendente: **nunca executar**. Ela só é marcada como aplicada, por um humano; executada num banco com schema, aborta no primeiro `CREATE TABLE`.
- `DROP TABLE`, `DROP COLUMN` ou qualquer perda de dado, em especial em colunas `json`.
- Deploy com ordem exigida entre serviços (perfil §4): confirme a ordem antes de migrar. Ordem não confirmada, não migre.

Fica com o dono: pré-checks e qualquer SQL em produção, reverter migration (só a última, uma por vez, **nunca** com dado novo), marcar como aplicada sem executar, mudar réplicas. Gerar migration contra banco de homologação ou produção é proibido.

Sinais de schema quebrado nos logs:
- Coluna ou tabela inexistente **depois** da migration com sucesso → migration faltando (por exemplo, classe não registrada na configuração do ORM). Fora da janela curta pós-deploy, é alarmante.
- Boot com `CREATE`, `ALTER` ou `DROP` num projeto de migration versionada → algo reintroduziu a sincronização no boot. Alarmante.
- Índice duplicado ou `DROP INDEX` que falha → DDL concorrente, típico de réplicas sincronizando ao mesmo tempo.
- Pendência que continua após a aplicação reportar sucesso → reportar.

## 4. O que o bot nunca faz e o que escreve ao dono

Nunca (reservado a humano; nenhum campo do perfil muda esta lista):
- Rollback de deploy, restart, redeploy, deploy manual pelo CLI, hotfix; mudar réplicas, variáveis de ambiente ou filtros de caminho.
- Ligar ou desligar flag ou kill-switch, por tela, API ou `UPDATE` em tabela de configuração.
- **Desligar webhook de pagamento**: cobrança já emitida é dinheiro real.
- Estorno, cancelamento de cobrança recorrente ou disputa no provedor. Reativar pagamento ou assinatura à mão (quebra a idempotência).
- Acessar o banco de produção (leitura ou escrita), listar ou matar processos, dump, restore, abrir proxy TCP.
- Reverter migration, marcar como aplicada ou rodar migration da lista do dono na seção 3.
- Disparar job agendado por rota administrativa.
- Sugerir rollback de código para versão incompatível com o schema já migrado (coluna ou constraint removida): é **proibido** sem hotfix. Se alguém sugerir, alerte.

Mensagem ao dono (SEV-1/2, pré-check bloqueado, alerta de dinheiro):
1. Severidade e uma frase do impacto.
2. Serviço, deploy/commit, horário UTC dos primeiros e últimos hits, contagem.
3. Sinal exato (o tipo do alerta ou a linha de log) e os IDs técnicos (pagamento interno, pagamento no provedor, assinatura, nome da migration). Nunca segredos, tokens ou dados pessoais.
4. O que o bot fez (por exemplo, migration não rodada e por quê) e o que **não** fez.
5. Cenário da SOP e o caminho dela no repositório atendido (perfil §9), citando a seção. Sem SOP para o caso, diga que não há.
