# /validate - Post-Implementation Validation

Pipeline de validação pós-implementação. Você é o lead (Opus, advisor Fable) — delega o braçal e consolida. Hierarquia: `.agent/System/model_hierarchy.md`.

## Usage

```
/validate [scope]
```

- `scope`: `affected` (default) | `all` | `[project-name]`

## Steps

### 0. Base e range

O range é o da tarefa inteira, `origin/[base]...HEAD`, e não `HEAD~1` (que só enxerga o último commit). `[base]` é o campo `base` da spec em curso ou, sem spec, a linha do tipo de trabalho em "Base das PRs" de `.agent/System/project_profile.md` §3; linha vazia: pergunte. Rode `git fetch origin [base]` antes.

O range só enxerga commits. Antes de qualquer passo, rode `git status --porcelain -- ':(top)' ':(top,exclude).agent/Tasks/'` e `git status --porcelain -uno -- ':(top).agent/Tasks/'` (de qualquer diretório). A primeira deixa `.agent/Tasks/` de fora: PRDs e relatórios de `audit-reports/` não rastreados não entram no diff de código nem podem travar o fluxo. A segunda (`-uno`) lista só o que já é rastreado em `.agent/Tasks/` e foi alterado (`README.md`, `TEMPLATE_spec.md`, spec versionada), que é conteúdo da tarefa. Saídas vazias: siga. Com arquivos listados (arquivo novo não rastreado conta), pare: mostre a lista ao usuário, commite só os arquivos da tarefa (`git add <arquivo>`, um a um) e pergunte sobre os outros. Nunca `git add -A`, `git clean`, `git stash`, `git reset` nem descarte. Sem o commit, o diff do review e o gatilho do passo 3 saem vazios ou incompletos, enquanto o QA do passo 1 (`nx affected`) enxerga o trabalho local e poderia dar PASS sem revisão.

### 1. QA Pipeline — `qa-runner` (haiku)

```
Task tool:
  subagent_type: qa-runner
  description: "QA pipeline"
  prompt: |
    Run the pipeline for scope: $ARGUMENTS (default: affected, base origin/[base]).
    Report failures per project. Do not fix anything.
```

### 2. Code Review — `code-reviewer` (opus)

Em paralelo com o passo 1 (mesma mensagem):

```
Task tool:
  subagent_type: code-reviewer
  description: "Review recent changes"
  prompt: |
    Review the diff: git diff origin/[base]...HEAD (ou o range do scope).
    Return verdict + findings by severity.
```

### 3. Arquitetura — skill `arch-validator` (condicional)

Rode a skill `arch-validator` (Skill tool; não existe `subagent_type` com esse nome) quando o diff cria lib ou muda tags, `project.json` ou as regras de boundary:

```bash
git diff --name-only origin/[base]...HEAD -- '*project.json' '*eslint.config.*' '*.eslintrc*' 'tsconfig.base.json' nx.json
```

Saída vazia → pule o passo: as boundaries já são cobertas pelo lint do Nx no passo 1, e violação estrutural aparece no review do passo 2.

### 4. AI-Guard (opcional — recomendado antes de release)

3 auditores opus em paralelo via `/audit-report $ARGUMENTS` (performance + segurança + arquitetura).

## Output

```markdown
## Validation Report

### QA (qa-runner)
| Check | Status |
|-------|--------|
| Lint  | ✅/❌ |
| Test  | ✅/❌ |
| Build | ✅/❌ |

### Arquitetura (arch-validator, se executado)
- Veredicto e violações de boundary

### Code Review (code-reviewer)
- Veredicto: APPROVE / APPROVE_WITH_NOTES / REQUEST_CHANGES
- Findings: critical=X, high=X, medium=X

### AI-Guard (se executado)
- Relatório: `.agent/Tasks/audit-reports/YYYY-MM-DD-audit-report.md`

### Overall: PASS/FAIL
```

FAIL → devolva os findings ao implementer responsável (ou corrija via `/task`); re-rode `/validate` após o fix.
