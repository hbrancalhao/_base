### 📦 COMMIT CONVENTIONS

This project follows the [Conventional Commits](https://www.conventionalcommits.org/) specification, enforced automatically by `commitlint`.

#### 📀 Commit Format

> ⚠️ The commit message must be no longer than **120 characters** in the first line.

```txt
<type>(optional scope): <short message>

[blank line]

[detailed description if necessary]
```

#### ✅ Valid Examples

```txt
feat: add login page
fix(auth): fix logout flow bug
docs: update README documentation
refactor(core): improve folder structure
style: format code with Prettier
test: add tests for button component
chore: update dependencies
```

#### ❌ Invalid Examples

```txt
"code tweaks"
"final commit"
"bug fixed"
"update"
```

---

### 🧩 Supported Types

| Type       | Description                                    |
| ---------- | ---------------------------------------------- |
| `feat`     | New feature                                    |
| `fix`      | Bug fix                                        |
| `docs`     | Documentation changes                          |
| `style`    | Code style changes (spacing, formatting, etc.) |
| `refactor` | Code refactoring (no behavior changes)         |
| `test`     | Adding or modifying tests                      |
| `chore`    | Build tasks, CI, dependencies, etc.            |
| `perf`     | Performance improvements                       |
| `ci`       | CI/CD pipeline or config changes               |
| `build`    | Changes affecting the build system             |

---

### 📌 Recommendations

* Use **imperative present tense**: "add", "fix", "remove".
* Use a `scope` in parentheses if the change affects a specific part of the project.
* Avoid vague messages like "tweaks", "updates", or "fixes".

---

### ✅ Automatically Validated

All commits are validated using [`commitlint`](https://github.com/conventional-changelog/commitlint). Commits that do not follow the pattern will be rejected.

---

### 🌿 BRANCH NAMING

Toda branch de trabalho usa o mesmo `type` do Conventional Commits, seguido do número da issue (quando houver) e de um slug curto em kebab-case:

```txt
<type>/<issue>-<slug>
<type>/<slug>            # sem issue
```

- `type`: `feat`, `fix`, `chore`, `docs`, `refactor`, `perf`, `test`, `ci`, `security`, `hotfix` (incidente) ou `design`.
- Prefixos fora desta lista (`feature/`, `bugfix/`, `migration/`, `sprint/`) não são aceitos: use o `type` (`feat/`, `fix/`, `refactor/`, `chore/`...).
- Nunca use prefixo de usuário ou de ferramenta (`<usuario>/...`, `claude/...`, `codex/...`). Worktree criada por ferramenta que impõe prefixo deve receber o nome explícito na criação (ex.: `orca worktree create --branch fix/449-disabled-submit-button`).
- Base: a linha do tipo de trabalho (feature, bugfix, release ou hotfix; `refactor` e `chore` usam a de feature) em "Base das PRs" do perfil do projeto (`.agent/System/project_profile.md`, §3); sem perfil ou com a linha vazia, pergunte (não infira pela branch padrão).

#### ✅ Exemplos

```txt
fix/449-disabled-submit-button
feat/512-status-history
chore/update-lint-rules
docs/sop-migrations-deploy
```
