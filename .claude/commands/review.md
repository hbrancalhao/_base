# /review - Code Review Command

Invoke the code reviewer agent on recent changes.

## Usage

```
/review [path]
```

- `path`: Specific file/folder to review (default: all changed files)

## Execution

### 1. Get Changed Files

`[base]` é o campo `base` da spec em curso ou, sem spec, a linha do tipo de trabalho em "Base das PRs" de `.agent/System/project_profile.md` §3 (linha vazia: pergunte); rode `git fetch origin [base]` antes. O diff é o da tarefa inteira, não só o último commit, e inclui a árvore de trabalho.

```bash
git diff --name-only $(git merge-base origin/[base] HEAD)
git ls-files -o --exclude-standard   # arquivos novos ainda não rastreados
```

### 2. Invoke Code Reviewer (opus)

```
Task tool:
  subagent_type: code-reviewer
  description: "Review changes"
  prompt: |
    Review the diff: $ARGUMENTS (default: git diff $(git merge-base origin/[base] HEAD), mais os arquivos novos não rastreados).
    Focus: all standards (TypeScript, Angular, Architecture).
    Return verdict + findings by severity.
```

O agente carrega o context pack e as docs de referência por conta própria (just-in-time via doc_references.md).

## Review Checklist

### TypeScript
- [ ] Functions max 5 statements
- [ ] Functions max 3 parameters
- [ ] Self-documenting names

### Angular
- [ ] Standalone components
- [ ] Signals for state
- [ ] @if/@for control flow
- [ ] inject() function

### Architecture
- [ ] Correct lib dependencies
- [ ] Proper imports

## Output

```markdown
## Code Review: [files]

### Summary
- Critical: [N]
- High: [N]
- Medium: [N]
- Low: [N]

### Issues
[List issues with severity and fix suggestions]

### Verdict: APPROVE / REQUEST CHANGES
```
