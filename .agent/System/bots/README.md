# Bots do Orca

Conjunto genérico de bots: a `SOUL.md` (papel, autoridade e proibições) e as `skills/` de cada um. Serve a qualquer repositório e não descreve nenhum.

O que muda de projeto para projeto (repositório, branches, ambientes, janelas, comandos, travas) fica no perfil do repositório atendido, `.agent/System/project_profile.md`, criado a partir do [template](../project_profile.template.md). As SOULs citam a seção, como em "perfil §3". Campo ausente no perfil não é permissão: para merge, release, tag, migration, produção ou remoção, o bot para e pergunta ao dono.

| Bot | Propósito | Skills |
|---|---|---|
| `assistant` | Mantém o catálogo central de skills e roteia os pedidos do dono ao bot da etapa. | 106 |
| `data-analytics` | Transforma o modelo de dados dos apps em métricas, blueprints e especificações de dashboard, e mede o impacto de release. | 55 |
| `deploy-watch` | Acompanha cada deploy pelo SHA, lê os logs, separa erro novo de crônico e encaminha incidentes. | 11 |
| `mobile-release` | Faz bump, builds e envio aos canais de teste a partir da tag beta; promove às lojas com o OK do dono. | 9 |
| `pull-request-review` | Revisa PRs com arquivo e linha e publica o veredito no SHA revisado. | 16 |
| `qa` | Roda o smoke e2e no SHA integrado antes da release e dá `QA ok` ou `QA falhou`. | 12 |
| `security` | Faz varreduras, analisa dependências e vulnerabilidades e corrige por PR. | 14 |
| `tasker` | Conduz o pipeline da issue pronta até o merge e a release, com gate no SHA. | 14 |
| `triagem` | Classifica, deduplica e prepara issues com critério de aceite verificável. | 10 |
| `workspace-cleanup` | Aponta workspaces concluídas ou abandonadas e remove só as escolhidas pelo dono. | 8 |

Modelo, effort e advisor da sessão de cada bot: [`models.md`](./models.md).

## Manutenção

- O catálogo das skills compartilhadas é [`bot-skills/`](../../../bot-skills/CATALOGO.md), com a distribuição em `distribution.json`. Skill usada por um só bot pode existir apenas na pasta dele.
- Esta pasta não contém memórias, `bot.json`, relatórios nem automações.
- **Sentido único: do `_base` para os bots instalados.** Não exporte uma instalação local por cima desta pasta nem de `bot-skills/`: ela pode ter sido adaptada a projetos reais. Melhoria genérica descoberta num bot volta por PR, sem contexto de projeto.
- Ao atualizar um bot já instalado, preserve o que ele aprendeu: regra de projeto vai para o `project_profile.md` do repositório e o restante para a memória do bot. Só depois substitua SOUL e skills.
