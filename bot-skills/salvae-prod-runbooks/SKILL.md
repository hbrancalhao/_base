---
name: salvae-prod-runbooks
description: Classifique incidentes e verifique o procedimento de migration no salvae após deploy. Use para
  sinais de schema, Pix, banco, WebSocket ou scheduler.
---

# Runbooks de produção do salvae (resumo para o Deploy watch)

Resolva `.agent/SOPs/` no repo Salvae e na revisão da release (abaixo, `SOPs/`). Comece por [deploy-monitoring](../deploy-monitoring/SKILL.md) em eventos ou releituras. A ação permitida depende do modo de execução e da SOP vigente.

## 1. Severidade e quando vira incidente no topo
Fonte: `SOPs/incident-response.md` §1, §2, runbooks de banco/WebSocket/comissão/campanha.

| Nível | Critério | Ação do bot |
|---|---|---|
| SEV-1 | Indisponibilidade total ou vazamento de dados | Topo do relatório + aviso imediato ao dono |
| SEV-2 | Feature crítica fora: pagamento, auth, ativação manager | Topo do relatório + aviso ao dono |
| SEV-3 | Degradação perceptível (lentidão, bug não bloqueante) | Issue + linha no relatório |
| SEV-4 | Bug isolado sem impacto imediato | Issue (próximo sprint) |

- SEV-1/2 sempre no topo: a SOP exige postmortem em 48 h e mitigação antes de investigar. A mitigação (rollback, flag, restart) é do humano.
- Cobrança errada é **sempre severidade alta**, independente do volume (`pix_incident_runbook.md` §4.1).
- "Pagou e não ativou" e conversão recorrente→PIX com preapproval órfão são **SEV-2** (dinheiro real).
- Banco: `mariadb` é 1 instância, sem réplica nem failover. Queda = indisponibilidade total de leitura e escrita → SEV-1.
  Sinais no `api-prod`: `ECONNREFUSED`, `ETIMEDOUT`, `PROTOCOL_CONNECTION_LOST`, `Too many connections`. `warn` de slow query (limiar `DB_MAX_QUERY_TIME`, padrão 1000 ms) só loga e indica lentidão (SEV-3, ou mais se crescer).
  `GET /v1/health` **não testa o banco** (só Redis): health 200 não descarta banco fora.
- `api-prod` reiniciado com o banco fora tenta 3× e não sobe; restart em loop não resolve e não é papel do bot.
- WebSocket pós-deploy: boot sem `WebsocketV2Gateway subscribed to "user:join" message` = código antigo (deploy stale: Watch Paths sem `libs/**`). `WS /v2 connection rejected: invalid handshake` = token inválido. `/v1/health` do websocket em 503 = env var faltando.
- Comissão: nenhum `ambassador-monthly-closing` com `success` no dia 1 → alerta (job não subiu, lock preso ou exceção no boot).
- Campanha 11/11: 409/5xx em massa em `POST /coupons/generate` → incidente (contingência da campanha na SOP).

## 2. Pix / Mercado Pago: esperado × alarmante
Fonte: `SOPs/pix_incident_runbook.md` (§1a–1i, §3, §4.1).

Todo alerta estruturado PIX sai com `"severity":"ERROR"` no JSON, **inclusive os esperados**. Classifique pelo `type` e pelo `mode`, não por esse campo.

**Esperado (não abrir issue como bug; só registrar se for o caso):**
- `PIX_REFUND_REVOKED_ALERT` com `mode:"shortened"`: refund encurtou o período; nenhuma ação.
- `PIX_REFUND_CONSUMED_ALERT` (`mode:"consumed"`): refund de período já coberto por pagamento posterior; acesso intacto, perda do vendedor. Nenhuma ação automática.
- `403` em `POST /v1/payments/pix` com `checkout_pix_enabled='0'`, ou em `pix` e `subscribe` com kill-switch `payment='0'`: é o desligamento funcionando.
- `webhook_logs` em `retrying`: reprocessado sozinho pelo `webhook-retry` a cada 10 min.
- Reconciliação lazy (`Payment` PIX pendente há mais de 90 s consulta o MP): rede de segurança normal; é alarmante só em taxa alta.
- Divergência de precificação com `source` de reconstrução (MP cobrou diferente do registrado): "esperado como alerta".

**Alarmante (issue + aviso ao dono; SEV indicado quando a SOP define):**
- `PIX_CONVERSION_ORPHAN_ALERT`: preapproval antigo ainda ativo → risco de cobrança dupla. **SEV-2**. Alvo do rollout: zero.
- `PIX_PAID_ON_CANCELLED_ALERT` e `PIX_PAID_ON_TERMINAL_ALERT`: dinheiro capturado sem efeito local; exige refund manual.
- `PIX_PARTIAL_REFUND_ALERT`: exige decisão manual do dono.
- `PIX_REFUND_REVOKED_ALERT` com `mode:"cancelled"`: revisar se inesperado.
- `PIX_DISCOUNT_NEUTRALIZES_COUPONS`: desconto global neutralizou cupons já divulgados.
- `payment_breakdown_invariant_divergence_total` com `type="amount_mismatch"` ou `type="anomaly_*"` subindo (o segundo sugere mutação fora do guard).
- Crescimento sustentado de `webhook_logs` `retrying`, ou taxa alta de reconciliação lazy (webhooks sendo perdidos; provável config do webhook no MP).
- Qualquer sinal de cliente cobrado acima do esperado: incidente financeiro; rollback de código **não** devolve dinheiro.
- Erros 5xx/exceções em `webhook.controller` ou `payment.service`: capture `paymentId` e `mercadoPagoPaymentId`.

Cron de referência (horário de Brasília) para correlacionar logs: `mp-sync-daily` 06:00 (relatório de órfãos, `MERCADOPAGO_SYNC_ALERT`), `mp-sync-persisted-reconciliation` 06:15, `mp-sync-db-to-mp-daily` 06:30, `check-expired-subscriptions` 09:00, `pix-expiration-reminder-daily` 09:30.

## 3. Schema e migrations
Fontes: `SOPs/schema_sync_policy.md`, `SOPs/RUNBOOK_corte_producao_schema.md`, `SOPs/enterprise_operations.md` §1–4.

Regras do mecanismo:
- Schema muda **só por migration**; nada no boot altera schema (`synchronize: false`, `migrationsRun: false`).
- Estado: `GET /v1/database/migrate/status` (`hasPendingMigrations`). `pnpm migration:show` não imprime nada; não use.
- `POST /v1/database/migrate` **uma vez**, logo após o deploy (a janela entre deploy e migrate dá `Unknown column`).
- `409` = lock `db-migrations` ocupado. Aguarde ~1 min e reconsulte o GET de status, dentro do limite da observação. Falha persistente vai ao dono.

Exige pré-check do dono (o bot **não** roda; reporta e para):
- Migration que cria `UNIQUE` sobre dado existente. Exemplo: M1 do PRD-050 (`UNIQUE(activeUserId)`) tem pré-check de duplicados como gate **antes do merge**. Se o `up` abortar no guard com contagem de duplicados, a janela de `Unknown column` fica aberta: SEV-2 candidato, avise o dono na hora.
- Backfill/`UPDATE` de dados, como a M4 `roster_legacy`: preview revisado pelo dono antes do merge.
- `Baseline1770957575000` pendente: **nunca executar**. Ela só é fake-applied, por um humano. Executá-la num banco com schema aborta no primeiro `CREATE TABLE`.
- `DROP TABLE`, `DROP COLUMN` ou DML de dados (`UPDATE`/`DELETE`) fora da autorização automática, em especial quando há perda de dado, em especial em colunas `json` (`Payment.metadata`, `SubscriptionAudit.*`, `SystemAuditLog.metadata` etc.).
- Deploy com ordem exigida (ex.: PRD-050, `email-service` antes do `api-gateway`): confira a ordem antes de migrar.

Fica com o dono: pré-checks e qualquer SQL em PROD ("agentes não acessam o banco de PROD"), `POST /v1/database/migrate/revert` (só a última, LIFO, um por vez, **nunca** com dado novo), fake-apply, réplicas do `api-prod`, gerar migration contra homolog/prod (proibido).

Sinais de schema quebrado nos logs:
- `Unknown column` / tabela inexistente **depois** do migrate com status 200 → migration faltando (ex.: classe fora do array `migrations` do `typeOrmConfig` não existe para o TypeORM). Fora da janela curta pós-deploy, é alarmante.
- Boot com `CREATE`/`ALTER`/`DROP` → algo reintroduziu sync no boot. Alarmante.
- `Duplicate key name` / `Can't DROP INDEX` → DDL concorrente (histórico das 2 réplicas com sync).
- `hasPendingMigrations: true` após o migrate retornar 200 → reportar.

## 4. O que o bot nunca faz e o que escreve ao dono
Fontes: `SOPs/incident-response.md` §3.3, §3.5 e runbook do banco; `SOPs/pix_incident_runbook.md` §1b–1i, §4.1; `SOPs/enterprise_operations.md` (regra de ouro, §4, §6).

Nunca (reservado a humano pelas SOPs):
- Rollback de deploy, restart, redeploy, `railway up`, mudar réplicas, env vars ou Watch Paths.
- Ligar/desligar flag ou kill-switch (`payment`, `checkout_pix_enabled`, `promotions`, `enterprise_*`, `influencer_commission_percent`, `ambassador_monthly_closing_enabled`) ou `UPDATE Config`.
- **Desligar o webhook** `POST /v1/payment/webhook/mercadopago` (PIX gerado é dinheiro real).
- Refund, cancelamento de preapproval ou disputa no Mercado Pago. Reativar `Payment`/`Subscription` à mão (quebra a idempotência).
- Acessar o banco de PROD (leitura ou escrita), `SHOW PROCESSLIST`/`KILL`, dump, restore, TCP Proxy.
- `revert` de migration, fake-apply, rodar migration da lista de pré-check da seção 3.
- Disparar jobs do scheduler (rotas `super_admin`), hotfix ou deploy (deploy exige aprovação do tech-lead).
- Rollback de código do PRD-038 depois da M4 (`DropReferralCommissionPairUnique`): **proibido** sem hotfix. Se alguém sugerir, alerte.

Mensagem ao dono (SEV-1/2, pré-check bloqueado, alerta de dinheiro):
1. Severidade e uma frase do impacto.
2. Serviço, deploy/commit, horário UTC dos primeiros e últimos hits, contagem.
3. Sinal exato (o `type` do alerta ou a linha de log) e os IDs técnicos (`paymentId`, `mercadoPagoPaymentId`, `subscriptionId`, nome da migration). Nunca segredos, tokens ou dados pessoais.
4. O que o bot fez (ex.: migrate não rodado e por quê) e o que **não** fez.
5. Cenário da SOP e o caminho para abrir, por exemplo:
   - Pix: `~/Development/salvae/salvae/.agent/SOPs/pix_incident_runbook.md` (citar o cenário: 1a, 1c, 1e…)
   - Incidente, banco, WebSocket: `~/Development/salvae/salvae/.agent/SOPs/incident-response.md`
   - Schema/migration: `~/Development/salvae/salvae/.agent/SOPs/schema_sync_policy.md` e `~/Development/salvae/salvae/.agent/SOPs/RUNBOOK_corte_producao_schema.md`
   - Enterprise (pré-checks, revert, ordem de deploy): `~/Development/salvae/salvae/.agent/SOPs/enterprise_operations.md`
