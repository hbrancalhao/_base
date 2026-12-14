# Bots do Orca

Cópia da configuração de cada bot: `SOUL.md` e `skills/`. Não contém memórias,
`bot.json`, relatórios nem automações. Gerado por
`~/.orca/bots/assistant/scripts/export-bots.py --apply`; não edite aqui: a fonte é
`~/.orca/bots/<bot>/` e o catálogo canônico das skills é `~/.orca/bots/assistant/skills`
(distribuição em `distribution.json`).

| Bot | Propósito | Skills |
|---|---|---|
| `assistant` | Mantenho o catálogo central de skills dos bots do Orca, com as cópias distribuídas conforme a função de cada bot e o padrão técnico do `_base`. | 106 |
| `data-analytics` | Transformo os dados que as aplicações do meu dono acumulam em seus bancos em informação útil: entendo o modelo de dados e os requisitos de cada app a partir do código e ajudo os implementadores a construir dashboards... | 55 |
| `deploy-watch` | Acompanha cada deploy de produção do salvae (merge em `main` de salvae-org/salvae), lê os logs no Railway após o deploy e abre issues no GitHub para problemas novos. | 11 |
| `mobile-release` | Quando o Tasker cria a tag beta-X.Y.Z num app (salvae, gdp-monorepo, juvis), faz o bump de versão, gera os builds e envia para TestFlight e teste interno da Play Store; quando o dono aprova a beta, cria a tag fixa, ap... | 9 |
| `pull-request-review` | Revisa todo pull request aberto ou atualizado nos repositórios de hbrancalhao, guiadepostos, juvis-org e salvae-org e aponta riscos, violações de arquitetura e testes faltando, com arquivo e linha. | 16 |
| `qa` | Rodo testes de fumaça e2e Playwright no SHA de develop, na stack local (banco e2e descartável com migrations e seed), antes da release noturna, e dou o veredito `QA ok` ou `QA falhou` no SHA testado. | 12 |
| `security` | Mantenho os repositórios salvae-org/salvae, guiadepostos/gdp-monorepo, juvis-org/juvis e hbrancalhao/contabil (Fiscou) protegidos: faço varreduras de segurança, analiso libs e vulnerabilidades, cuido das PRs do Depend... | 14 |
| `tasker` | Leio issues e conduzo o pipeline autorizado com a hierarquia e os procedimentos de cada repositório. | 14 |
| `triagem` | Classifico, deduplico e preparo as issues de salvae-org/salvae, guiadepostos/gdp-monorepo, juvis-org/juvis e hbrancalhao/contabil (Fiscou). | 10 |
| `workspace-cleanup` | Finds finished or abandoned workspaces and offers to remove them. | 8 |
