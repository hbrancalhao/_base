# Produção

Leia o perfil do projeto (§3, §4, §5 e §9) e as SOPs de schema, incidente e pagamento que ele lista, na revisão da release. Preserve as travas das SOPs e do dono. Se o perfil declara que não há produção, use [pre-producao.md](pre-producao.md).

**A única escrita possível aqui é aplicar a migration elegível da release**, e só quando o perfil §5 nomeia o bot como quem aplica em produção e o §4 permite essa ação no ambiente. Campo vazio, ambíguo ou divergente da SOP: não aplique e abra item em Needs you.

## Evento inicial

- Confirme PR mergeada na branch de produção (perfil §3), SHA e hora com `gh pr view`. Se a base for outra, finalize em silêncio. Confirme projeto e ambiente no provedor. Consulte status e histórico dos serviços afetados. Use o SHA como vínculo principal. Se faltar SHA, corrobore a referência à PR com a janela e os demais metadados. Acompanhe por até 25 min. Falha ou crash vai no topo com log de build ou runtime redigido.
- Compare o merge com o primeiro pai e leia o `up()` de cada migration nova. `DROP TABLE`, `DROP COLUMN`, backfill, `UPDATE`, `DELETE`, seed que sobrescreve dado (`ON DUPLICATE KEY UPDATE`, `ON CONFLICT DO UPDATE`), baseline e migrations com pré-check ficam com o dono, assim como o que o perfil §5 acrescentar. Releases reservadas ao dono têm a mesma restrição. Pendência inesperada, atribuição ambígua ou deploy mais novo ativo exigem diagnóstico antes de qualquer escrita.
- Aplicação da migration elegível, quando autorizada:
  1. Espere o `SUCCESS` do deployment do serviço que carrega as migrations, vinculado ao merge, e confirme a ordem de deploy entre serviços (perfil §4 e SOP).
  2. Consulte o estado. Só siga se houver pendências elegíveis e todas pertencerem à release.
  3. Execute o procedimento da SOP **uma vez**, com a credencial autorizada por ela, mantida no processo. Sem credencial ou em 401/403, escale.
  4. Em lock ocupado (409), timeout ou 5xx, consulte o estado sem reenviar. Resposta que declara falha no corpo é falha mesmo com HTTP 200.
  5. Em até 10 min, confirme que não há pendência e que o nome de cada migration da release aparece entre as executadas. Pendência ou nome ausente vai ao dono.
- Depois, smoke do health check (perfil §4) e logs de schema. HTTP 200 de health sozinho não prova o banco ou a migration. Em falha, reporte a SOP e leve revert ao dono.
- Compare desde o deploy com as 24 h anteriores por serviço, usando os IDs de deployment, logs HTTP/runtime, métricas e reinícios quando disponíveis. Consulte issues abertas e fechadas dos últimos 14 dias e PRs abertas antes de criar issue autorizada. Erro crônico, coleta inconclusiva e ruído conhecido (perfil §4) entram só no relatório.
- Agende uma única releitura em deploy + 2 h quando o fluxo pedir. Use `trigger-options` e a automação de uma vez no Orca, com PR, SHA e deployment, janela, destino Chat e modo de releitura. Confira se já há agendamento da mesma entrega.

## Releitura

Repita a comparação e a deduplicação da janela original. Preserve restrições expressas no pedido. A consulta de estado pode confirmar migrations quando autorizada. Resuma status, smoke e logs. Verificação direta de tabelas, triggers e FKs fica com o dono. Uma releitura nunca aplica nem reverte migration, nem agenda outra.
