---
name: stage-registry
description: Grave e leia a etapa de cada trabalho do fluxo no registro compartilhado de etapas. Use a cada
  mudança de etapa de issue, PR, release ou beta, e antes de agir sobre trabalho de outro bot.
---

# Registro de etapas

O registro diz onde cada trabalho está. Mail entre bots fica só para pedir ação; o Painel de status só lê o registro.

- **Onde fica:** o endereço é configuração da instalação (SOUL ou memória do bot). Sem endereço configurado, não crie um registro por conta própria: siga pelo fallback abaixo.
- Ferramenta: `ArtifactData`, com a url da instalação, coleção `etapas`.
- `doc_id` não aceita `/` nem `#`. Chave do documento: `<projeto>-<n>` (projeto = apelido curto e estável do repositório, o mesmo em todos os bots; n = número da issue, ou da PR quando não há issue), `<projeto>@<tag-beta>` para beta e `<projeto>@release-<AAAA-MM-DD>` para a PR de release (data da abertura). Ex.: `app-412`, `app@<tag-beta>`, `app@release-AAAA-MM-DD`. Repositório sem release separada ou sem app usa só a primeira forma.
- O campo `chave` guarda a forma legível: `owner/repo#412`, `owner/repo@<tag-beta>`.

## Campos

| Campo | Quem escreve |
|---|---|
| `chave`, `repo` | quem cria o documento |
| `issue`, `prioridade`, `travas` | Triagem (`travas` também o gate de release: `migration`, `mobile`, `pagamento`, `auth` ou outra área crítica do perfil do projeto, `.agent/System/project_profile.md` §8) |
| `pr`, `rodada_ressalvas` | Tasker |
| `head_sha` | Tasker e Pull request review |
| `veredito` | Pull request review |
| `qa` | QA (`ok`, `falhou`, `instavel`) |
| `tag` | quem aplica o gate de release e o Mobile release |
| `etapa`, `dono`, `atualizado_em`, `nota` | dono da etapa atual |

`atualizado_em` em ISO 8601 com offset de fuso explícito (`AAAA-MM-DDTHH:MM:SS±HH:MM`). `etapa` sempre em minúsculas, um dos estados abaixo. `nota` em uma linha.

## Estados de `etapa`

`triagem` → `pronta` → `em-implementacao` → `em-review` → `corrigindo` → `pronta-merge` → `integrada` → `em-qa` → `aguarda-janela` → `em-producao` → `deploy-ok` | `incidente` → `beta` → `aguarda-dono` → `publicada`.
Laterais: `decisao-pendente`, `bloqueada`, `cancelada`.

Nem todo repositório passa por todos: sem produção, o trabalho termina em `integrada`, `em-qa` ou `deploy-ok`; com a base publicando direto em produção, `pronta-merge` vai para `aguarda-janela` ou `em-producao`.

## Como gravar

1. Leia o documento: `get` na coleção `etapas` com o `doc_id`. Guarde a versão devolvida.
2. Não existe e você cria a etapa → crie com `update` (ou `set`) sem `if_version`.
3. Existe → grave só se `dono` for você ou se a etapa nova for a que você recebe por contrato (`bot-pipeline-contracts`). Outro dono na etapa atual → não grave; avise esse bot por mail.
4. Escreva com `update` e `if_version` = versão da leitura; nunca `set` em documento existente (apaga os campos dos outros bots). Versão mudou (recusa) → releia e refaça a decisão; nunca sobrescreva.
5. Grave só os campos da sua etapa, mais `etapa`, `dono`, `atualizado_em` e `nota`.
6. Releia depois de gravar quando a ação seguinte depender do valor (merge, tag).

## Fallback

Registro não configurado, `ArtifactData` indisponível, recusado ou com erro: registre a etapa como comentário no item do Orca do trabalho (`orca bot item comment <n> --text "etapa: <estado> · <nota>"`) e siga. Nunca trave o fluxo por causa do registro. Na próxima execução com acesso, copie a etapa atual para o registro.

O registro não substitui o GitHub: estado de PR, SHA e status `pr-review/verdict` são sempre lidos no GitHub antes de merge ou tag.
