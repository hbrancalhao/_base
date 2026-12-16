# Scripts

Scripts para gerenciar a estrutura de contextos de IA.

**Scripts disponíveis**:

| Script               | Propósito                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `propagar-docs.mjs`  | **Atualiza a documentação (`.agent/`) dos projetos** sem apagar o que é do projeto (roda do \_base) |
| `setup.sh --update`  | Atualiza projeto existente com a base (roda de dentro do alvo)                                      |
| `sync-context.sh`    | Sincroniza estrutura completa para um alvo (roda do \_base)                                         |
| `init-context.sh`    | Inicializa estrutura em projeto novo (baixa do GitHub)                                              |
| `update-ai-guard.sh` | Aplica APENAS AI-Guard (performance + segurança + arquitetura)                                      |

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
# Relatório dos projetos da configuração (não altera nada)
node scripts/propagar-docs.mjs

# Um projeto, em JSON, depois de atualizar as refs remotas
node scripts/propagar-docs.mjs --projeto loja --fetch --json

# Aplica numa worktree do projeto (limpa e fora da branch base); não faz commit, push nem PR
node scripts/propagar-docs.mjs --projeto loja --aplicar --destino ~/worktrees/loja-docs
```

Sem `--aplicar`, o script só relata e compara o `_base` (`HEAD` do checkout em que o script está) com a ref
remota do projeto (`refRemota`), sem ler os arquivos do checkout do projeto. Com `--aplicar`, o destino é uma
worktree do projeto recebida em `--destino`: ela precisa estar limpa, em branch que não seja a `branchBase` e
ser do mesmo repositório de `caminho`. `--destino` tem de ser a raiz da worktree, nunca um subdiretório nem o
checkout principal. Antes de gravar, o script recusa o plano inteiro se algum alvo tiver link simbólico no caminho
ou se um documento a criar já existir (inclusive ignorado pelo Git). A comparação usa o `HEAD` dessa worktree.

Cada documento de `.agent/` do `_base` (menos `System/bots/**`) cai em uma classe:

| Classe                       | Critério                                                                            | Ação                                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| igual                        | mesmo blob do `_base`                                                               | nenhuma                                                                                                                                |
| cópia antiga                 | o blob já existiu naquele caminho no histórico do `_base`                           | troca                                                                                                                                  |
| só formatação                | igual a uma versão do histórico sem espaço, linha em branco e alinhamento de tabela | troca; se for equivalente à versão atual, nenhuma                                                                                      |
| modificado                   | mudou no projeto                                                                    | mesclagem de três vias (`git merge-file`) com a versão do histórico mais parecida; sem conflito aplica, com conflito só lista          |
| mesmo nome, origem diferente | modificado, mas nenhuma versão do histórico passa do limite de semelhança           | só lista                                                                                                                               |
| apagado no `_base`           | o caminho não existe mais no `_base` e o projeto ainda o tem                        | remove se for igual a uma versão do histórico (ou só diferir na formatação) e lista quem ainda o referencia; se foi alterado, só lista |
| ausente                      | o projeto não tem o documento                                                       | lista; cria só se o grupo estiver em `criar` do projeto                                                                                |
| fora do grupo                | o grupo está em `excluir` do projeto                                                | nenhuma (lista os que o projeto já tem)                                                                                                |

A semelhança é o coeficiente de Dice entre as linhas normalizadas do documento do projeto e de cada versão do
histórico. O ancestral da mesclagem é a versão anterior à atual mais parecida (em empate, a mais antiga, que
expõe o conflito); a versão atual só entra quando nenhuma anterior passa do limite. O limite é
`limiteDeSemelhanca` na configuração (padrão 0,6; `--limite` sobrescreve). O relatório imprime a semelhança de
cada modificado. Arquivo binário ou mesclagem que falha vira conflito com `motivo`, sem interromper o projeto.

"Só formatação" ignora todo espaço e quebra de linha, inclusive a indentação dentro de bloco de código. Uma
correção do projeto que seja só de indentação, numa cópia que também é antiga, é trocada junto com ela. Confira
o `git diff` da worktree antes do commit.

O script nunca cria, troca, mescla nem remove `project_profile.md`, `Tasks/` fora dos modelos `TEMPLATE_*`,
`Plans/`, ADRs, `.mcp.json`, `.codex/config.toml`, `settings*.json`, `AGENTS.md` e `System/bots/**`. A lista
fica em `scripts/propagar-docs/protecao.mjs` e vale também para remoção; esses arquivos aparecem no relatório
como `protegido`. Arquivo que só existe no projeto não entra no universo.

Rodar de novo depois do commit não muda nada: os modificados mesclados continuam em "modificado, sem novidade".

### Configuração (`scripts/propagar-docs.config.json`)

- `grupos`: nome para lista de globs. `tudo` é obrigatório.
- `projetos[]`: `nome`, `caminho` (aceita `~/`), `refRemota`, `branchBase`, `incluir` (grupos, padrão `["tudo"]`),
  `excluir` (grupos que o projeto não recebe) e `criar` (grupos cujos ausentes são criados).
- A exclusão vale para trocar, mesclar e criar. O apagado no `_base` é removido mesmo em grupo excluído, desde que a
  cópia seja igual a uma versão do histórico.

Este arquivo é o único do repositório que nomeia projetos. Código, testes e esta documentação usam domínio fictício.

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
