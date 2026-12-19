# Scripts

Scripts para gerenciar a estrutura de contextos de IA.

**Scripts disponíveis**:

| Script                 | Propósito                                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `propagar-docs.mjs`    | **Atualiza a documentação (`.agent/`) dos projetos** sem apagar o que é do projeto (roda do \_base)                                         |
| `setup.sh --update`    | Atualiza projeto existente com a base (roda de dentro do alvo)                                                                              |
| `sync-context.sh`      | Sincroniza estrutura completa para um alvo (roda do \_base)                                                                                 |
| `init-context.sh`      | Inicializa estrutura em projeto novo (baixa do GitHub)                                                                                      |
| `setup-token-tools.sh` | Instala RTK (hook global) e Graphify na máquina; `--graph` gera o grafo de código do projeto atual. Ver `.agent/System/token_efficiency.md` |
| `update-ai-guard.sh`   | Aplica APENAS AI-Guard (performance + segurança + arquitetura)                                                                              |

## Documentação: use `propagar-docs.mjs`

Para atualizar os documentos de `.agent/` nos projetos, use só `propagar-docs.mjs`.
`sync-context.sh` e `setup.sh --update` não servem para isso:

- copiam por cima de quase tudo e apagam o que o projeto alterou no documento;
- mantêm sem atualizar os arquivos da lista de preservados (linhas 181 a 189 do `sync-context.sh`): `AGENTS.md`, `CLAUDE.md`, `MODELS.md`, `DESIGN.md`, `.ruler/*`, `.claude/CLAUDE.md`, `.agent/README.md`, `model_hierarchy.md`, `barrel_best_practices.md`, `libs_architecture_pattern.md`, `12-FRONTEND-PATTERNS.md`, `angular_best_practices.md` e `project_architecture.md`. A mesma lista está nos hooks `setup/update.sh` de `.claude` e de `.codex`. Quando o arquivo já existe no projeto, esses scripts nunca o atualizam;
- não removem documento apagado do `_base`.

Os dois scripts continuam úteis para o resto da estrutura (`.claude`, `.codex`, `.ruler`, `.mcp.json`).
Eles não chamam a classificação do `propagar-docs.mjs`: ela lê objetos do Git (a ref do projeto, não o
checkout) e depende da configuração por projeto, e trocar o comportamento dos dois scripts é uma mudança
maior do que esta. Se um dia precisarem convergir, o ponto de partida é `scripts/propagar-docs/`.

## propagar-docs.mjs

```bash
# Relatório dos projetos da configuração local (não altera nada)
node scripts/propagar-docs.mjs

# Um projeto, em JSON, depois de atualizar as refs remotas
node scripts/propagar-docs.mjs --projeto loja --fetch --json

# Aplica numa worktree do projeto (limpa e fora das branches protegidas); não faz commit, push nem PR
node scripts/propagar-docs.mjs --projeto loja --aplicar --destino ~/worktrees/loja-docs

# Depois de resolver um conflito à mão e commitar: registra a versão atual do _base para o documento
node scripts/propagar-docs.mjs --projeto loja --registrar .agent/System/x.md --destino ~/worktrees/loja-docs
```

### Configuração local (fora do Git)

O script lê `scripts/propagar-docs.config.local.json`, que o `.gitignore` ignora: a lista de projetos, os
caminhos e as branches de cada um não entram no repositório. Sem esse arquivo o script para e explica o que fazer:

```bash
cp scripts/propagar-docs.config.example.json scripts/propagar-docs.config.local.json
# edite os projetos (nome, caminho, refRemota, branchesProtegidas, excluir, criar)
```

`--config <arquivo>` aponta para outro arquivo. O exemplo versionado usa só projetos fictícios.

- `raizes` e `escopo`: o que o `_base` propaga (`.agent`, `.ruler/RULES.md`, `.claude/CLAUDE.md`,
  `.github/copilot-instructions.md`, `.claude/commands`, `.claude/skills` e `.claude/agents`). `.codex/agents` fica fora.
- `grupos`: nome para lista de globs. `tudo` é obrigatório.
- `substituicoes`: documento que saiu do `_base` para a lista dos que o substituem (ver "Apagados").
- `projetos[]`: `nome`, `caminho` (aceita `~/`), `refRemota`, `branchesProtegidas` (lista; o `--aplicar` recusa
  qualquer uma delas), `incluir` (grupos, padrão `["tudo"]`), `excluir` (grupos que o projeto não recebe) e
  `criar` (grupos cujos ausentes são criados).
- A exclusão vale para trocar, mesclar e criar. O apagado no `_base` é removido mesmo em grupo excluído, desde que a
  cópia seja igual a uma versão do histórico e os substitutos declarados existam no projeto.

`.github/copilot-instructions.md` é gerado pelo ruler a partir de `.ruler/RULES.md` (`output_path` do
`ruler.toml`). O script propaga os dois como arquivos comuns; se o projeto rodar o ruler depois, o gerado volta a ser
derivado do `RULES.md` que ele tem.

### Como compara

Sem `--aplicar`, o script relata e compara o `_base` (`HEAD` do checkout em que o script está, ou `--ref-base`) com a
ref remota do projeto (`refRemota`; `--ref` troca), sem ler o checkout do projeto. Com `--aplicar` ou `--registrar`:

- o destino é a raiz de uma worktree do projeto (mesmo repositório de `caminho`, limpa, em branch fora de
  `branchesProtegidas`, nunca o checkout principal nem um subdiretório); a comparação usa o `HEAD` dela;
- a base é `origin/main` do `_base`; `--ref-base` só aceita commit que ela contém, e `--ref` é erro;
- antes de gravar, o plano inteiro é recusado se algum alvo tiver link simbólico no caminho ou se um documento a
  criar já existir (inclusive ignorado pelo Git).

Cada documento do `escopo` do `_base` (menos `System/bots/**`) cai em uma classe:

| Classe                       | Critério                                                                            | Ação                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| igual                        | mesmo blob do `_base`                                                               | nenhuma                                                                                                |
| cópia antiga                 | o blob já existiu naquele caminho no histórico do `_base`                           | troca                                                                                                  |
| só formatação                | igual a uma versão do histórico sem espaço, linha em branco e alinhamento de tabela | troca; se for equivalente à versão atual, nenhuma                                                      |
| modificado                   | mudou no projeto e há ancestral confiável                                           | mesclagem de três vias (`git merge-file`); sem conflito aplica, com conflito só lista                  |
| sem ancestral confiável      | modificado; a versão mais parecida é a atual do `_base`                             | só lista                                                                                               |
| mesmo nome, origem diferente | modificado; nenhuma versão do `_base` passa do limite de semelhança                 | só lista                                                                                               |
| apagado no `_base`           | o caminho não existe mais no `_base` e o projeto ainda o tem                        | remove se for igual a uma versão do histórico (ou só diferir na formatação); se foi alterado, só lista |
| ausente                      | o projeto não tem o documento                                                       | lista; cria só se o grupo estiver em `criar` do projeto                                                |
| fora do grupo                | o grupo está em `excluir` do projeto                                                | nenhuma (lista os que o projeto já tem)                                                                |

### Ancestral e registro de propagação

A mesclagem de três vias precisa da versão do `_base` que o projeto recebeu. A ordem de busca:

1. o registro `.agent/propagacao.json` do projeto (por documento, o blob da versão recebida e o commit de origem; sem
   nome de projeto), gravado pelo `--aplicar` e versionado junto com o commit do projeto;
2. a versão mais recente daquele caminho no histórico do projeto que também existe no histórico do `_base`;
3. a versão do `_base` mais parecida (Dice entre linhas normalizadas; empate fica com a mais antiga, que expõe o
   conflito). Se a mais parecida é a atual, o documento é listado como "sem ancestral confiável" em vez de mesclado.

O limite de semelhança é `limiteDeSemelhanca` (padrão 0,6; `--limite` sobrescreve e precisa ser um número de 0 a 1).
Com ancestral do registro ou do histórico, um documento muito distante dele continua mesclável, mas um conflito
sai marcado como `muitoDivergente`; "origem diferente" só aparece quando nenhuma das três buscas acha ancestral.

O registro só avança nos documentos trocados, mesclados, criados ou já iguais à versão atual. Conflito, lista e
protegido não avançam, então o conflito reaparece a cada execução. Documento removido sai do registro. Depois de
resolver um conflito à mão e commitar, `--registrar <caminho>` (repetível) grava a versão atual do `_base` como
recebida; ele recusa arquivo com marcador de conflito, caminho protegido e caminho fora do escopo.
**`--registrar` não traz nada do `_base`**: ele declara que o documento do projeto já está em dia com a versão
atual. O que essa versão mudou e o projeto não tem nunca chega; só as versões seguintes chegam (com a atual como
ancestral). Use-o quando você decidiu à mão o que fica, não para "aceitar" a versão nova.

O registro também precisa ser coerente com o `_base` em uso, e cada entrada precisa de `blob` e de `commit` com o SHA
completo (entrada sem `commit` ou com SHA abreviado é registro inválido). Se o commit registrado num documento não é
ancestral do commit do `_base` ou não existe no checkout, o `--aplicar` e o `--registrar` recusam antes de gravar; sem
`--aplicar`, o relatório mostra um aviso. A mensagem cita a ref do `_base` em uso e a saída de cada causa; `git fetch`
não resolve todas:

| Causa                                                                                                           | Saída                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Checkout do `_base` atrasado (`origin/main` antigo)                                                             | `git fetch` no checkout do `_base` e repetir                                                                                                                                                                                                                                                                                                                                                                                                          |
| Relatório sem `--aplicar`: usa o `HEAD` do checkout, que está atrás                                             | `git fetch` e `--ref-base origin/main` (o fetch não move o `HEAD`)                                                                                                                                                                                                                                                                                                                                                                                    |
| `--ref-base` antigo                                                                                             | repetir o comando falha igual; passar uma ref que contenha o commit registrado                                                                                                                                                                                                                                                                                                                                                                        |
| `_base` em clone raso (o commit fica fora do histórico baixado, ou o histórico cortado o desliga da ref em uso) | `git fetch --unshallow` no checkout do `_base` (vem primeiro, antes de qualquer `git fetch`)                                                                                                                                                                                                                                                                                                                                                          |
| Histórico do `_base` reescrito (o commit não existe mais, ou não é mais ancestral)                              | recusa permanente: editar `.agent/propagacao.json` do projeto e trocar o `commit` do documento pelo SHA completo de um commit do `_base` que contenha o `blob` da entrada (o mais antigo de `git log --format=%H --find-object=<blob> origin/main -- <documento>` serve). Apagar a entrada também destrava, mas o registro deixa de valer para o documento: o que o projeto desfez pode voltar e um documento que o projeto removeu pode ser recriado |

O registro é lido de `.agent/propagacao.json` do projeto, qualquer que seja `raizes`.

**O registro vale antes de "cópia antiga" e "só formatação".** Se o projeto tem um documento que difere da versão
registrada (por exemplo, reverteu para uma versão antiga do `_base`, exata ou só com espaço diferente), o script não
troca pela versão atual: usa a versão registrada como ancestral e mescla. O que o projeto desfez não volta e o que o
`_base` mudou em outro trecho chega. Só o documento igual ao atual (ou equivalente a ele sem espaço) fica antes.
Pela mesma razão, um apagado no `_base` que o projeto mudou depois de receber vira lista ("alterado depois de
recebido"), não remoção. O ancestral da execução seguinte é a versão do `_base` recebida, não a mesclada.

O registro guarda a versão do `_base` recebida, não o que foi gravado. Se você descartar uma mesclagem na worktree
(`git checkout -- <doc>`) e commitar o `propagacao.json` junto, a decisão vale: o documento não volta a ser trocado
nem mesclado com o trecho descartado, mesmo que a cópia fique igual a uma versão antiga. Um documento com entrada no
registro que o projeto removeu não é recriado, mesmo em grupo `criar`: fica listado. Um `propagacao.json` inválido
(JSON, formato, link simbólico ou sem permissão de escrita) interrompe a execução antes de gravar qualquer arquivo.
`--registrar` também recusa documento de grupo que o projeto não recebe.

### Apagados, substitutos e referências

- `substituicoes` declara que um documento apagado tem substitutos. Enquanto algum deles não existir no projeto
  (nem for criado no mesmo plano), o apagado fica na árvore e aparece como "substituto ausente". O grupo `substitutos`
  da configuração de exemplo, em `criar`, traz o substituto e remove o antigo no mesmo plano.
- Cada apagado removido lista quem ainda o cita, por caminho (link relativo, caminho completo ou nome do arquivo
  quando é único), considerando o projeto depois do plano; só os itens realmente removidos saem da busca.
- O relatório lista as referências `.agent/...` e links que, depois do plano, apontam para arquivos inexistentes,
  separando as que o plano introduz das que já existiam e marcando se o destino existe no `_base`.

### Modelo e esforço: o que o script trava

O script trava no frontmatter só as chaves listadas abaixo (`name`, `description` e as demais vêm do `_base`) e, no corpo, **só linhas de tabela Markdown**. Prosa, listas e diagramas que
citem modelo ou esforço passam pela troca e pela mesclagem como qualquer outro texto: confira esses trechos no
`git diff` da worktree antes do commit.

**Frontmatter.** `model`, `effort`, `tools`, `allowed-tools`, `disallowedTools`, `permissionMode`, `hooks`,
`mcpServers` e `memory` mantêm o valor do projeto; o resto vem do `_base`. As duas últimas entram porque
`mcpServers` pode executar comando e `memory` concede Read, Write e Edit (página de subagentes da documentação do
Claude Code). A trava falha fechada: o documento é listado como conflito, sem gravar, se o documento novo não tem
frontmatter e o projeto define essas chaves, se o resultado da mesclagem perde o frontmatter, se uma chave travada
aparece repetida ou se o frontmatter do projeto tem essas chaves mas não dá para lê-lo com segurança (por exemplo,
linha em branco antes do `---`). Uma chave travada que o `_base` acrescenta não chega ao projeto que não a tinha, e a
trava vale para qualquer documento do escopo que comece com `---`.

**Corpo.** Vale só para linha que começa e termina com `|` (tabela Markdown) e contém `opus`, `sonnet`, `haiku`,
`fable` ou `gpt-*`. Se a troca ou a mesclagem alterasse, incluísse ou removesse uma linha dessas num documento que já
existe no projeto, o documento fica na lista com o motivo "tabela de modelos" e nada é gravado. Diferença só de espaço
ou de alinhamento na linha não conta; documento novo é criado normalmente. Não são cobertos: linha de tabela que só
tem esforço (`xhigh`, `high`), outros nomes de modelo (`o3`, `gemini`, `codex`), tabela sem `|` nas pontas, prosa,
lista e diagrama. Também conta por engano tabela dentro de bloco de código e palavra inteira usada em outro sentido ("opus" em
"magnum opus"; "opuscule" não conta, porque a busca é por palavra inteira).

**O documento listado por "tabela de modelos" reaparece a cada execução** (o registro não avança em item listado) e
fica sem receber nada do `_base`, nem as mudanças que não têm relação com a tabela, até você agir. A ordem certa:

1. Decida a tabela no projeto e edite as linhas à mão (na worktree, commit no projeto).
2. Para **receber** o resto da versão nova: copie do `_base` a linha de modelo que mudou **e as linhas vizinhas que
   o `_base` mudou junto com ela** (por exemplo, o parágrafo acrescentado logo abaixo da tabela); rode `--aplicar` de
   novo. Igualar só a linha de modelo não basta: a mudança do `_base` cobre a linha e a vizinha como um trecho só, e o
   documento sai como conflito, sem gravar, a cada execução. Se ainda sobrar conflito, resolva à mão, commite e use
   `--registrar` (passo 3). Sem conflito, o documento passa pela mesclagem normal e o registro avança.
3. Para **manter** a tabela do projeto e descartar as mudanças da versão atual nesse documento: commite o documento
   como você quer, rode `--registrar <documento>` e commite o `propagacao.json`. O que a versão atual mudou no
   documento nunca chega; só as versões seguintes.

### Caminhos

Todo caminho vindo da árvore do `_base` ou do projeto, da configuração (`raizes`, `escopo`, `foraDoEscopo`, `grupos`,
`substituicoes`) e da linha de comando (`--registrar`) é recusado com erro se tiver segmento `..`, `.` ou vazio, for
absoluto ou tiver quebra de linha no nome. O destino resolvido precisa ficar dentro da worktree ao gravar, remover e
mudar permissão. O git roda com `GIT_LITERAL_PATHSPECS=1`: o nome do documento não é padrão de busca.

### Proteções

O script nunca cria, troca, mescla nem remove `project_profile.md`, `Tasks/` fora dos modelos `TEMPLATE_*`,
`Plans/`, ADRs, `.mcp.json`, `.codex/config.toml`, `settings*.json`, `AGENTS.md`, `MODELS.md`,
`System/model_hierarchy.md`, `.agent/propagacao.json` (só o script o grava) e `System/bots/**`. A lista fica em
`scripts/propagar-docs/protecao.mjs`, vale também para remoção e aparece no relatório como `protegido`. Arquivo que
só existe no projeto não entra no universo.

"Só formatação" ignora todo espaço e quebra de linha, inclusive a indentação dentro de bloco de código. Confira o
`git diff` da worktree antes do commit. Arquivo binário ou mesclagem que falha vira conflito com `motivo`, sem
interromper o projeto. Rodar de novo depois do commit não muda nada.

## Instruções do checkout

Mantenha o `AGENTS.md` na raiz versionado no Git. Clones e worktrees recebem
as instruções junto com os arquivos da branch, antes de executar o setup.
Os links apontam para as regras do Ruler, as convenções do projeto, o índice
de `.agent` e a política de modelos na mesma revisão.

Ao inicializar um projeto, os scripts usam `.ruler/checkout.md.template` para criar
o `AGENTS.md` se ele estiver ausente. Personalize o arquivo da raiz para o
projeto e inclua-o no primeiro commit. A sincronização preserva a entrada e
as fontes de instruções que já existem, inclusive com `--force`.

O comando padrão do Ruler gera instruções em caminhos configurados em
`.ruler/ruler.toml`. O Codex lê o `AGENTS.md` versionado na raiz.

## setup.sh --update

Atualiza projetos existentes com a configuração mais recente do `_base`. Diferente do `sync-context.sh`, este script roda **de dentro do projeto alvo** e auto-detecta a localização do `_base`.

### Uso

```bash
# Preview do que seria atualizado
.claude/hooks/setup.sh --update --dry-run

# Aplica atualizações (auto-detecta _base)
.claude/hooks/setup.sh --update

# Especifica o _base manualmente
.claude/hooks/setup.sh --update --base <caminho-do-_base>

# Atualiza de dentro do _base, apontando para outro projeto
.claude/hooks/setup.sh --update --target ~/projects/meu-projeto

# Sem sincronizar MCP ou Tasks específicas
.claude/hooks/setup.sh --update --no-mcp --no-tasks --verbose
```

### Opções

| Flag              | Descrição                                                     |
| ----------------- | ------------------------------------------------------------- |
| `--base <path>`   | Caminho para o repositório \_base (auto-detectado se omitido) |
| `--target <path>` | Caminho do projeto alvo (default: raiz do projeto atual)      |
| `--dry-run`       | Mostra o que seria feito sem fazer alterações                 |
| `--force`         | Sobrescreve todos os arquivos sem criar backups               |
| `--no-mcp`        | Não sincroniza `.mcp.json` nem `.codex/config.toml`           |
| `--no-tasks`      | Não sincroniza .agent/Tasks/ (exceto templates TEMPLATE\_\*)  |
| `--verbose`       | Mostra progresso detalhado arquivo por arquivo                |

### O que é sincronizado

```
.claude/agents/      → Agentes do pipeline de orquestração
.claude/commands/    → Slash commands
.claude/hooks/       → Scripts de hooks e setup
.claude/skills/      → Skills do Claude
.agent/SOPs/         → Procedimentos padrão
.agent/Tasks/        → Templates (TEMPLATE_dev_prd.md, TEMPLATE_spec.md)
.agent/System/       → Documentação técnica
.agent/Agents/       → Sub-agentes de desenvolvimento
.agent/Prompts/      → Biblioteca de prompts (4 categorias + _context + _meta)
                       ├── 01_two_way_interaction/
                       ├── 02_code_review/   (inclui explain-html ⭐)
                       ├── 03_design_prototypes/
                       ├── 04_reports_research/
                       ├── _context/  (blocos reutilizáveis)
                       └── _meta/     (princípios + template)
.ruler/              → Regras de injeção
CLAUDE.md            → Instruções principais
.claudeignore        → Exclusões de contexto
```

### Arquivos protegidos (nunca sobrescritos)

- `.claude/settings.local.json` (configurações pessoais)
- `.agent/Tasks/README.md` (específico do projeto)
- `.agent/System/project_profile.md` (perfil do projeto; só o template é sincronizado)
- `.codex/config.toml` e `.codex/hooks.json`, quando já existem no projeto

### Quando usar

- Quando o `_base` recebe novos agentes, commands ou regras
- Ao adotar features novas como orquestração multi-task
- Para manter projetos existentes em sincronia com as últimas práticas

---

## sync-context.sh

Sincroniza a estrutura de contextos para um projeto existente.

### Uso

```bash
# Básico - sincroniza tudo
./scripts/sync-context.sh ~/projects/meu-projeto

# Preview sem fazer alterações
./scripts/sync-context.sh ~/projects/meu-projeto --dry-run

# Força sobrescrever tudo
./scripts/sync-context.sh ~/projects/meu-projeto --force

# Não sincroniza .mcp.json (projeto já tem config própria)
./scripts/sync-context.sh ~/projects/meu-projeto --no-mcp

# Não sincroniza PRDs (mantém os do projeto)
./scripts/sync-context.sh ~/projects/meu-projeto --no-tasks

# Modo minimal - apenas essenciais
./scripts/sync-context.sh ~/projects/meu-projeto --minimal

# Combinações
./scripts/sync-context.sh ~/projects/meu-projeto --no-mcp --no-tasks --verbose
```

### Opções

| Flag         | Descrição                                                |
| ------------ | -------------------------------------------------------- |
| `--dry-run`  | Mostra o que seria feito sem fazer alterações            |
| `--force`    | Sobrescreve todos os arquivos sem perguntar              |
| `--no-mcp`   | Não sincroniza `.mcp.json` nem `.codex/config.toml`      |
| `--no-tasks` | Não sincroniza .agent/Tasks/ (exceto README)             |
| `--minimal`  | Apenas arquivos essenciais (commands, hooks, base rules) |
| `--verbose`  | Mostra progresso detalhado                               |
| `--help`     | Mostra ajuda                                             |

### O que é sincronizado

```
.agent/           → Documentação e agentes
.claude/          → Commands, hooks, skills, settings
.ruler/           → Regras de injeção
.claudeignore     → Exclusões de contexto
.mcp.json         → Configuração de MCPs
CLAUDE.md         → Instruções principais
```

### Arquivos ignorados

- `.DS_Store` e arquivos de sistema
- `.claude/settings.local.json` (configurações locais do usuário)
- PRDs específicos quando `--no-tasks` é usado

---

## init-context.sh

Inicializa a estrutura de contextos em qualquer projeto, baixando do repositório remoto.

### Uso Local

```bash
# No diretório atual
./scripts/init-context.sh

# Em outro diretório
./scripts/init-context.sh ~/projects/novo-projeto
```

### Uso Remoto (quando o repositório estiver público)

```bash
# Inicializa no diretório atual
curl -fsSL https://raw.githubusercontent.com/USER/REPO/main/scripts/init-context.sh | bash

# Inicializa em outro diretório
curl -fsSL https://raw.githubusercontent.com/USER/REPO/main/scripts/init-context.sh | bash -s ~/projects/meu-projeto
```

---

## update-ai-guard.sh

Aplica **apenas** a stack de auditoria AI-Guard (3 agents + 3 skills + 1 slash command + 3 docs espelho). Ideal para projetos que já têm `.agent/` e `.claude/` configurados e querem adicionar só o novo.

### Uso

```bash
# Preview
./scripts/update-ai-guard.sh ~/projects/meu-projeto --dry-run

# Aplica
./scripts/update-ai-guard.sh ~/projects/meu-projeto

# Com detalhes
./scripts/update-ai-guard.sh ~/projects/meu-projeto --verbose
```

### Arquivos sincronizados

```
.claude/skills/performance-auditor/SKILL.md
.claude/skills/security-auditor/SKILL.md
.claude/skills/architecture-reviewer/SKILL.md
.claude/agents/performance-auditor.md
.claude/agents/security-auditor.md
.claude/agents/architecture-reviewer.md
.claude/commands/audit-report.md
.agent/Agents/quality/@performance-auditor.md
.agent/Agents/quality/@security-auditor.md
.agent/Agents/quality/@architecture-reviewer.md
```

### O que fazer depois

1. Adicionar linha `AI-Guard` na tabela Agent Categories do `CLAUDE.md` e `.claude/CLAUDE.md`
2. Atualizar `.agent/Agents/README.md` (seção quality)
3. Rodar `/audit-report` no Claude Code

### Quando usar

- Projeto existente que **já sincronizou a base** e quer só o novo pacote AI-Guard
- Evitar conflitos com ajustes locais em outros arquivos da base
- Cherry-pick da feature sem sobrescrever mais nada

---

## Fluxo Recomendado

### Projeto Novo

```bash
# 1. Cria o projeto
mkdir meu-projeto && cd meu-projeto
git init

# 2. Inicializa contexto
../path/to/_base/scripts/init-context.sh .

# 3. Configura para seu stack
#    - Edita .agent/README.md (nome, stack)
#    - Exporta as API keys no shell (nunca no .mcp.json, que é versionado)
#    - Remove docs desnecessários de .agent/System/

# 4. Commit
git add AGENTS.md MODELS.md DESIGN.md .agent .claude .codex .ruler .claudeignore .mcp.json
git commit -m "chore: initialize AI context structure"
```

### Projeto Existente

```bash
# 1. Sincroniza estrutura
../path/to/_base/scripts/sync-context.sh . --dry-run  # preview
../path/to/_base/scripts/sync-context.sh .            # aplica

# 2. Review e ajusta
git diff

# 3. Commit
git add AGENTS.md MODELS.md DESIGN.md .agent .claude .codex .ruler .claudeignore .mcp.json
git commit -m "chore: sync AI context structure from base"
```

### Atualizar Projeto

Documentação (`.agent/`): `node scripts/propagar-docs.mjs` (ver acima). Para o resto da estrutura,
quando a base for atualizada, há duas opções:

```bash
# Opção 1: De dentro do projeto alvo (recomendado)
cd ~/projects/meu-projeto
.claude/hooks/setup.sh --update --dry-run    # preview
.claude/hooks/setup.sh --update              # aplica

# Opção 2: De dentro do _base (via sync-context)
./scripts/sync-context.sh ~/projects/meu-projeto --no-tasks --no-mcp
```

---

## Personalização Pós-Sync

### 1. Identificação do Projeto

Edite `.agent/README.md`:

```yaml
project: '@meu-projeto/source'
type: Nx Monorepo
package_manager: pnpm # ou npm, yarn, bun

stack:
  frontend: React 19+ # ou Angular, Vue, etc
  backend: Express 5+ # ou NestJS, Fastify, etc
  ui: shadcn/ui # ou PrimeNG, MUI, etc
  css: Tailwind 4+
  test: Vitest # ou Jest
```

### 2. MCPs

O `.mcp.json` é versionado: nunca escreva uma chave nele. Ele lê as chaves do ambiente, então exporte-as no seu shell:

```bash
export CONTEXT7_API_KEY=...
export FIRECRAWL_API_KEY=...
```

Edite o arquivo só para incluir ou remover servidores. Chave nova entra como `"${NOME_DA_VARIAVEL}"`.

Servidor iniciado com `npx` leva `--prefix ~/.npm` antes dos demais argumentos: sem ele, o npm lê todo o `node_modules` do projeto antes de abrir o servidor e pode passar do limite de 30 s do Claude Code. A pasta `~/.npm` precisa existir, e registry privado vai no `~/.npmrc`, porque o `.npmrc` do projeto deixa de ser lido.

### 3. Documentação do Stack

Em `.agent/System/`, mantenha apenas docs relevantes:

**Para React:**

- Remova: `angular_*.md`, `primeng_*.md`, `nestjs_*.md`
- Adicione: `react_best_practices.md`, `nextjs_reference.md`

**Para Angular:**

- Mantenha: `angular_*.md`, `primeng_*.md`
- Remova: `react_*.md`

### 4. Settings Locais

Crie `.claude/settings.local.json` para configurações pessoais (não commitado):

```json
{
  "permissions": {
    "allow": ["Bash(pnpm *)"]
  }
}
```
