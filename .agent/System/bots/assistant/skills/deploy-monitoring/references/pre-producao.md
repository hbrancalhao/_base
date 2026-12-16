# Ambiente não produtivo após o merge

Vale quando o merge na base publica em homologação, staging ou equivalente (perfil do projeto §3 e §4). Este modo só lê e relata: sem migration, sem ação no provedor e sem issue aberta pelo Deploy watch.

## Sequência

1. Do evento `pr_merged`, fixe repo, base, número da PR, merge SHA e horário. Base diferente da que o perfil §3 indica → NO_REPLY.
2. Confirme que o CLI do provedor está vinculado ao projeto e ao ambiente do perfil §4 (no Railway, `railway status`). Liste os serviços e confira o nome de cada um antes de ler logs: o nome no provedor nem sempre é o do app no repositório.
3. Confirme o deploy pelo SHA do merge: GitHub environment (`gh api repos/<owner/repo>/deployments --jq '.[0:5][]|{environment,ref,created_at}'`) e o deployment de cada serviço afetado no provedor. Sem vínculo comprovado → resultado inconclusivo.
4. Janela: compare a hora após o deploy com a linha de base anterior, por serviço e classe de erro, como em [railway-logs](../../railway-logs/SKILL.md).
5. Ambiente que hiberna em horário programado (perfil §4 ou workflow do repositório): serviço parado ou ausência de log nessa faixa não é incidente. Merge dentro da faixa: leia depois que o ambiente voltar.
6. Estado já falho antes do deploy (por exemplo, um serviço com status `FAILED` na linha de base) é crônico: relate como linha de base, sem tratar como regressão do merge.
7. Schema: confira o mecanismo no perfil §5. Com sincronização automática, erro de schema após o deploy é sinal de entity alterada; relate com o SHA e os arquivos de entity do diff. Com migration versionada, relate a pendência a quem o perfil indica para aplicá-la.

## Saída

- Relato curto no chat do Deploy watch: SHA, serviços, deploy ok ou falho, erros novos ou piorados com contagem antes e depois.
- Erro novo ou piorado: `orca orchestration send --to bot:Triagem --type handoff --subject "Incidente <repo>"` com assinatura do erro, serviço, ambiente, janela, contagens e SHA, sem dados pessoais nem segredos. A Triagem deduplica e abre a issue. **O Deploy watch não abre issue neste modo**, nem pela exceção P0 de produção. Sem a Triagem, o erro fica no relato ao dono.
- Grave `deploy-ok` ou `incidente` conforme [stage-registry](../../stage-registry/SKILL.md), com a issue da PR ou, sem issue, a própria PR.
- Rollback, redeploy, restart, variável, SQL e dado ficam com o dono.
