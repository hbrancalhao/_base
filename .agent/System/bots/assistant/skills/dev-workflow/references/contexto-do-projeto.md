# Como levantar o contexto técnico de um projeto

Use os caminhos a partir da raiz da revisão em que o trabalho acontece (worktree ou ref). `origin/*` do clone é evidência local e pode estar atrasada: confira com `git fetch` ou `gh` antes de concluir sobre a base.

## Ordem de leitura

1. **Perfil do projeto**, `.agent/System/project_profile.md`: stack e comandos (§2), fluxo Git (§3), ambientes (§4), schema (§5), mobile (§6), áreas críticas (§8), travas e SOPs (§9).
2. **Instruções do repo:** `AGENTS.md` ou `CLAUDE.md` da raiz e o mais próximo da mudança, `.agent/README.md`, `.agent/System/README.md` e `MODELS.md`.
3. **Decisões:** ADRs e SOPs que o perfil (§9) aponta para o escopo tocado.
4. **Código e configuração:** `package.json` e lockfile (gerenciador e versões instaladas), `nx.json`, `project.json`, `tsconfig.base.json`, `eslint.config.mjs`.
5. **Padrão compartilhado**, só para o que o projeto não define: `_base/.agent/System`, `_base/DESIGN.md` e as SOPs genéricas.

## O que vence

Decisão efetiva do dono > lint e código do repo > ADR e SOP do repo > perfil > padrão compartilhado. Registre a divergência em vez de escolher em silêncio.

## Sem perfil, ou com campo vazio

Para ler, investigar e escrever código, infira do repositório e declare a suposição na spec:

| Pergunta | Onde olhar |
|---|---|
| Gerenciador de pacotes | lockfile e campo `packageManager` |
| Base das PRs | branch padrão no GitHub e destino das últimas PRs mergeadas |
| Comandos de validação | scripts do `package.json`, targets Nx e workflows de CI |
| ORM, banco e mecanismo de schema | data sources, pasta de migrations, flag de `synchronize` |
| Tem app mobile? | `app.json`, `app.config.*`, `eas.json`, pastas nativas |
| O que dispara deploy | workflows de CI e configuração do provedor |

Inferência não autoriza merge, release, tag, migration, ação em produção nem remoção. Nesses casos, pare e pergunte ao dono.

## Antes de propor a mudança

- Identifique as tags Nx e os ADRs que governam o escopo antes de criar dependência nova.
- Em UI, use o sistema de design do repo: componentes, tokens, responsividade e dark mode.
- Em backend, confira a direção entre domínio, contratos, implementação e composition root, além dos DTOs e guards no limite HTTP. Se a regra mora em serviço externo ao monorepo, marque essa fronteira na spec.
- Na validação, use os scripts e alvos da revisão em questão.
