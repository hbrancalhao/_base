# PR Quality Gate

O workflow `CI` inicia em pull request para `main` ou `master`; PR para outra base não o inicia. Trocar a base para `main` ou `master` também não (gera `edited`): depois da troca, feche e reabra a PR ou envie um commit novo, e só mescle com o CI rodado no head. `select` compara a base da PR com o commit de merge do GitHub e seleciona as verificações. Alterações apenas em documentação dispensam a instalação de dependências e os jobs de aplicação. Alterações no lockfile ou em `.github/**` acionam a seleção completa dos checks de PR.

O check `gate` é o veredito para revisão e automação. Seleção obrigatória que falhou, foi cancelada ou ficou sem resultado reprova o gate. Um grupo obrigatório que falhou ou foi cancelado também reprova. Grupos pulados são aceitos quando o seletor os dispensou. A variável de repositório `CI_ALLOWED_FAILURES` aceita IDs de jobs separados por vírgulas ou espaços. `select` sempre é obrigatório. O resultado de `pick-runner` aparece no resumo e o próprio job tem fallback.

O job de resumo publica o resultado no GitHub Actions com duração e link dos jobs quando disponíveis. Em PRs internas, ele atualiza o comentário marcado com `<!-- pr-quality-gate -->`. Pushes, forks e Dependabot só recebem o resumo na execução. A classificação de falhas usa o status do job e a etapa que falhou. Consulte o log para confirmar a causa.

O template usa o lockfile na raiz para escolher Bun (`bun.lock` ou `bun.lockb`), pnpm (`pnpm-lock.yaml`) ou npm (`package-lock.json` ou `npm-shrinkwrap.json`). Ao trocar de gerenciador, mantenha apenas o lockfile do novo gerenciador e atualize `packageManager`, quando declarado. O CI instala dependências com lockfile congelado e usa o Nx instalado no projeto.

O `_base` é público e usa `ubuntu-latest`. Se o template for usado em um repositório privado de confiança, o seletor aceita o runner `ci`.

## Configuração do runner

- Use `CI_RUNNER=github` para forçar `ubuntu-latest` ou `CI_RUNNER=self-hosted` para uma execução interna de confiança no `ci`.
- A escolha automática consulta o runner com o secret `RUNNER_STATUS_TOKEN`. O token precisa de leitura de administração do repositório ou de leitura dos runners da organização, conforme seu cadastro. Um runner ocupado conta como online.
- Forks e Dependabot usam `ubuntu-latest`. O runner próprio requer o label `ci`, Linux e acesso ao Docker para jobs que usam containers.
- Para testar alterações na seleção, use PRs separadas com documentação, código e lockfile, todas para `main` ou `master`. Em uma PR interna, verifique o mesmo comentário de resumo após um novo push.
