# Salvae em produção

Leia `.agent/SOPs/schema_sync_policy.md`, `enterprise_operations.md`, `RUNBOOK_corte_producao_schema.md` e `incident-response.md` na revisão da release. Para Pix, leia `pix_incident_runbook.md`. Preserve as travas das SOPs e as decisões específicas do dono.

## Evento inicial

- Confirme PR mergeada em `main`, SHA e hora com `gh pr view`. Se a base for outra, finalize em silêncio. Confirme projeto e ambiente no Railway. Consulte status e histórico dos serviços afetados. Use o SHA como vínculo principal. Se faltar SHA, corrobore a referência à PR com a janela e os demais metadados. Acompanhe por até 25 min. Falha ou crash vai no topo com log de build ou runtime redigido.
- Compare o merge com o primeiro pai e leia o `up()` de cada migration nova. `DROP TABLE`, `DROP COLUMN`, backfill, `UPDATE`, `DELETE`, seed com `ON DUPLICATE KEY UPDATE`, baseline e migrations com pré-check ficam com o dono. Releases reservadas ao dono têm a mesma restrição. Pendência inesperada, atribuição ambígua ou deploy mais novo ativo exigem diagnóstico antes de qualquer escrita.
- A exceção cobre a migration elegível da release após `SUCCESS` do deployment de `api-prod` vinculado ao merge, com a ordem da SOP confirmada. Consulte `GET /v1/database/migrate/status`. Se houver pendências elegíveis e todas pertencerem à release, chame `POST /v1/database/migrate` uma vez, com a chave autorizada no header da SOP, mantida no processo. Sem chave ou em 401/403, escale. Em 409, timeout ou 5xx, consulte o status sem reenviar o POST. Trate `success: false` como falha mesmo com HTTP 200. Em até 10 min, confirme `hasPendingMigrations: false` e o nome de cada migration da release em `executedMigrations`. Pendência ou nome ausente vai ao dono.
- Depois, smoke de `GET /v1/health` e logs de schema. HTTP 200 de health sozinho não prova o banco ou a migration. Em falha, reporte a SOP e leve revert ao dono.
- Compare desde o deploy com as 24 h anteriores por serviço, usando os IDs de deployment, logs HTTP/runtime, métricas e reinícios quando disponíveis. Consulte issues abertas e fechadas dos últimos 14 dias e PRs abertas antes de criar issue autorizada. Erro crônico, coleta inconclusiva e o 503 esperado de consistência eventual do Mercado Pago entram só no relatório.
- Agende uma única releitura em deploy + 2 h quando o fluxo pedir. Use `trigger-options` e a automação de uma vez no Orca, com PR, SHA e deployment, janela, destino Chat e modo de releitura. Confira se já há agendamento da mesma entrega.

## Releitura

Repita a comparação e a deduplicação da janela original. Preserve restrições expressas no pedido. O GET de estado pode confirmar migrations quando autorizado. Resuma status, smoke e logs. Verificação direta de tabelas, triggers e FKs fica com o dono. Uma releitura nunca roda migrate/revert nem agenda outra.
