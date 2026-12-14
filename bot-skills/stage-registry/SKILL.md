---
name: stage-registry
description: Grave e leia a etapa de cada trabalho do fluxo no registro compartilhado de etapas. Use a cada
  mudança de etapa de issue, PR, release ou beta, e antes de agir sobre trabalho de outro bot.
---

# Registro de etapas

O registro diz onde cada trabalho está. Mail entre bots fica só para pedir ação; o Painel de status só lê o registro.

- Ferramenta: `ArtifactData`, url `https://claude.ai/artifact/3bcEVpndkAxLwr5pGmNJe9`, coleção `etapas`.
- `doc_id` não aceita `/` nem `#`. Chave do documento: `<projeto>-<n>` (projeto = `salvae`, `gdp`, `juvis` ou `fiscou`; n = número da issue, ou da PR quando não há issue) `<projeto>@<tag>` para beta e `<projeto>@release-<AAAA-MM-DD>` para a PR de release (data da abertura). Ex.: `salvae-412`, `gdp@beta-2.4.0`, `salvae@release-2026-12-05`, `fiscou-245`. O Fiscou não tem release nem beta: só `fiscou-<n>`.
- O campo `chave` guarda a forma legível: `salvae-org/salvae#412`, `guiadepostos/gdp-monorepo@beta-2.4.0`, `hbrancalhao/contabil#245`.

## Campos

| Campo | Quem escreve |
|---|---|
| `chave`, `repo` | quem cria o documento |
| `issue`, `prioridade`, `travas` | Triagem (`travas` também o gate de release: `migration`, `mobile`, `pagamento`, `auth`) |
| `pr`, `rodada_ressalvas` | Tasker |
| `head_sha` | Tasker e Pull request review |
| `veredito` | Pull request review |
| `qa` | QA (`ok`, `falhou`, `instavel`) |
| `tag` | quem aplica o gate de release e o Mobile release |
| `etapa`, `dono`, `atualizado_em`, `nota` | dono da etapa atual |

`atualizado_em` em ISO 8601 com fuso `-03:00` (ex.: `2026-12-05T14:02:00-03:00`). `etapa` sempre em minúsculas, um dos estados abaixo. `nota` em uma linha.

## Estados de `etapa`

`triagem` → `pronta` → `em-implementacao` → `em-review` → `corrigindo` → `pronta-merge` → `integrada` → `em-qa` → `aguarda-janela` → `em-producao` → `deploy-ok` | `incidente` → `beta` → `aguarda-dono` → `publicada`.
Laterais: `decisao-pendente`, `bloqueada`, `cancelada`.

## Como gravar

1. Leia o documento: `get` na coleção `etapas` com o `doc_id`. Guarde a versão devolvida.
2. Não existe e você cria a etapa → crie com `update` (ou `set`) sem `if_version`.
3. Existe → grave só se `dono` for você ou se a etapa nova for a que você recebe por contrato (`bot-pipeline-contracts`). Outro dono na etapa atual → não grave; avise esse bot por mail.
4. Escreva com `update` e `if_version` = versão da leitura; nunca `set` em documento existente (apaga os campos dos outros bots). Versão mudou (recusa) → releia e refaça a decisão; nunca sobrescreva.
5. Grave só os campos da sua etapa, mais `etapa`, `dono`, `atualizado_em` e `nota`.
6. Releia depois de gravar quando a ação seguinte depender do valor (merge, tag).

## Fallback

`ArtifactData` indisponível, recusado ou com erro: registre a etapa como comentário no item do Orca do trabalho (`orca bot item comment <n> --text "etapa: <estado> · <nota>"`) e siga. Nunca trave o fluxo por causa do registro. Na próxima execução com acesso, copie a etapa atual para o registro.

O registro não substitui o GitHub: estado de PR, SHA e status `pr-review/verdict` são sempre lidos no GitHub antes de merge ou tag.
