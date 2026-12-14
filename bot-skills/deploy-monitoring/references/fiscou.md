# Fiscou: staging após merge em master

Escopo autorizado (2026-12-06): `hbrancalhao/contabil`, merge em `master`, Railway projeto `fiscou`, ambiente `staging`. Não existe produção. Este modo só lê e relata: sem migration, sem ação no Railway e sem issue aberta pelo Deploy watch.

## Sequência

1. Do evento `pr_merged`, fixe repo, base, número da PR, merge SHA e horário. Base diferente de `master` → NO_REPLY.
2. Rode o `railway` CLI em `~/Development/contabil/contabil`, que já está vinculado a `fiscou`/`staging` (confira com `railway status`). Liste os serviços com `railway service list`. No staging aparecem `contabil` (a API NestJS, `apps/api`), `web` (SPA Angular, `apps/web`), `ms-data`, `web report`, `Postgres`, `Redis`, `adminer`, `minio` e `storage-migrate`; confira o nome antes de ler logs.
3. Confirme o deploy pelo SHA do merge: GitHub environment `fiscou / staging` (`gh api repos/hbrancalhao/contabil/deployments --jq '.[0:5][]|{environment,ref,created_at}'`) e o deployment de cada serviço afetado no Railway. Sem vínculo comprovado → resultado inconclusivo.
4. Janela: compare a hora após o deploy com a linha de base anterior, por serviço e classe de erro, como em [railway-logs](../../railway-logs/SKILL.md).
5. **Staging dorme das 04:00 às 11:00 BRT** (`.github/workflows/railway-staging-sleep.yml`: `down` às 04:00, `up` às 11:00). Serviço parado ou ausência de log nessa faixa não é incidente. Merge dentro dessa faixa: leia depois das 11:00.
6. Estado já falho antes do deploy (por exemplo um serviço com status `FAILED` na linha de base) é crônico: relate como linha de base, sem tratar como regressão do merge.
7. Schema: o Fiscou usa `DB_SYNCHRONIZE=true` (sem migrations). Erro de schema após o deploy é sinal de entity alterada; relate com o SHA e os arquivos de entity do diff.

## Saída

- Relato curto no chat do Deploy watch: SHA, serviços, deploy ok ou falho, erros novos ou piorados com contagem antes e depois.
- Erro novo ou piorado: `orca orchestration send --to bot:Triagem --type handoff --subject "Incidente fiscou"` com assinatura do erro, serviço, janela, contagens e SHA, sem dados pessoais nem segredos. A Triagem deduplica e abre a issue no contabil. **O Deploy watch não abre issue no contabil**, nem pela exceção P0 do salvae.
- Grave `deploy-ok` ou `incidente` em `fiscou-<n>` conforme [stage-registry](../../stage-registry/SKILL.md) (n = issue da PR, ou a PR).
- Rollback, redeploy, restart, variável, SQL e dado ficam com o dono.
