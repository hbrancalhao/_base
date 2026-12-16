---
name: status-board
description: Reconcilie a visão do Painel de status com fatos do GitHub, Orca e tags. Use no Tasker para mudanças
  de etapa em trabalho, release, beta ou segurança.
---

# Painel de status (artifact do dono)

O endereço do painel é configuração da instalação: leia o indicado no evento ou em `memory/status-board-location.md` do Tasker. Sem endereço, a instalação não tem painel: não crie um, e siga pelo item do Orca e pelo mail. Só o Tasker escreve nas coleções `data/board/*`. Os outros bots gravam a própria etapa no registro de etapas (skill `stage-registry`); sem registro disponível, enviam o estado via handoff.

O painel é uma **vista**. A fonte da verdade continua sendo os itens do Orca, o GitHub e as tags; o registro de etapas é a fonte das etapas que cada bot declara. Nunca registre no painel algo que não esteja nessas fontes.

"Perfil §N" é a seção N do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido). `<projeto>` é o mesmo apelido usado no `stage-registry`, e `<tag-beta>` é a tag de teste no formato do perfil §6. Entram no painel os repositórios que o fluxo atende (perfil §3).

## Onde fica cada coisa (ArtifactData)

| Coleção | Uma linha por | Campos |
|---|---|---|
| `data/board/apps` | projeto com app mobile (perfil §6; `não se aplica` não entra) | `ordem`, `app`, `repo`, `tag`, `etapa_n` (0–5), `etapa`, `proximo`, `responsavel` (`Você` quando a vez é do dono, ou o nome do bot), `atualizado` (`AAAA-MM-DD HH:MM` no fuso do dono) |
| `data/board/work` | trabalho aberto (id curto: `<projeto>-<n>` ou slug) | `ordem`, `status` (`Precisa de você` / `Em andamento` / `Bloqueada` / `Aguardando`), `titulo`, `repo`, `nota` (próximo passo, 1 linha), `link` (https ou vazio) |
| `data/board/delivered` | merge que publicou em produção (`<projeto>-<pr>`) | `data` (AAAA-MM-DD), `repo`, `pr` (`#n`), `titulo`, `link` |
| `data/board/metrics` | semana e projeto (`AAAA-Www-<projeto>`) | `semana` (`dd/mm–dd/mm`), `repo`, `prs` (PRs de feature mergeadas na base do perfil §3, sem backmerge), `releases` (merges que publicaram em produção; 0 se a produção está como `não se aplica`), `lead_h` (mediana em horas da criação da issue até o merge da release que a levou; null se nenhuma), `reviews_por_pr` (média de vereditos publicados por PR), `hotfixes` (PRs `hotfix/*` em produção) |
| `data/board/security` | projeto | `ordem`, `repo`, `criticos`, `altos` (achados abertos; null = sem varredura), `prs_abertas`, `ultima_varredura` (AAAA-MM-DD), `nota` (1 linha) |

`etapa_n` do app: 0 = sem beta; 1 = build (aguardando ou gerando); 2 = enviado aos testers; 3 = dono testando; 4 = aprovado e aguardando a tag final ou a loja; 5 = publicado (tag final criada, beta apagada).

## Quando atualizar

Com o registro de etapas disponível, as linhas de `apps`, `work` e `security` saem do registro: na revisão diária e a cada evento, leia o registro (skill `stage-registry`), confira cada etapa contra o GitHub e as tags e escreva no painel só o que bater. Etapa do registro que o GitHub desmente (PR já mergeada, tag inexistente) não vai ao painel: corrija a etapa no registro como reconciliação e avise o bot dono dela. Os gatilhos abaixo continuam valendo para o que não vem do registro e como fallback.

- **Merge publicado em produção** → adicione uma linha em `delivered`. Remova de `work` as linhas que ele entregou.
- **Tag beta criada ou movida** → em `apps`, a linha do app vai para `tag: <tag-beta>`, `etapa_n: 1` e `responsavel: Mobile release`.
- **Etapa do Mobile release no registro, ou mail dele quando não houver registro** (build gerado, enviado aos testers, pedido de OK) → atualize `etapa_n`, `etapa`, `proximo` e `responsavel`. Quando a vez for do dono, use `Você`.
- **Tag final criada e beta apagada** (vista na revisão diária com `git ls-remote --tags`) → `etapa_n: 5`, `tag` passa a ser a tag final.
- **Item vira Needs you / Waiting / bloqueado / done** → crie, atualize ou apague a linha em `work`.
- **Worker iniciado** → crie a linha em `work` com `Em andamento`.
- **Etapa do Security no registro, ou mail dele quando não houver registro** (resumo de varredura, PR de segurança aberta ou mergeada) → atualize a linha do projeto em `security`. Crítico aberto também vira linha `Precisa de você` em `work`.
- **Na primeira revisão diária da semana** → feche a semana anterior em `metrics` (uma linha por projeto) e recalcule a semana corrente. Fonte: `gh pr list --state merged --base <base>|<prod> --json number,headRefName,mergedAt,closingIssuesReferences` filtrando `mergedAt` em Python (o `--search merged:` junto com `--base` devolve vazio), `gh issue view --json createdAt` e os comentários com `Veredito:` de cada PR. Guarde só as últimas 8 semanas.

## Como escrever

- Antes de escrever, leia o documento e passe a `version` como `if_version`. Para criar um documento novo, não passe versão.
- Escrever mais de 2 documentos → use `batch`.
- Toda escrita atualiza também `datasets/<id>` → `update` com `updated: {at: <ISO UTC>, by: "Tasker"}`. Use `update`, nunca `set`, porque o `set` apaga campos que a página grava.
- Os textos são curtos e em português, sem número de item do Orca. O link aponta para a PR, a issue ou a release.
- `delivered` guarda só os últimos 30 dias: na revisão diária, apague as linhas mais antigas.
- **Não mexa** em `files/index.html`, `dash/*` nem `datasets/*` (exceto `updated`), a não ser que o dono peça mudança no layout.

## Revisão diária (automação "Painel de status: revisão diária")

Reconcilie o painel com as fontes de verdade:

- `orca bot item list` (o seu) e `orca bot item list --bot "Mobile release"`, se o comando existir;
- as PRs mergeadas em produção em cada repositório atendido (`gh pr list --state merged --base <prod>`, branch de produção do perfil §3);
- as tags beta e as tags finais, nos formatos do perfil §6 (`git ls-remote --tags`);
- o registro de etapas, quando disponível: etapa parada há mais de 4 h em horário útil vira linha `Precisa de você` em `work` com o bot dono e a etapa.

Corrija o que divergir. Depois disso, leia `data/users/me/check` só quando o dono tiver aberto o painel; se ele não abriu, não há o que verificar.
