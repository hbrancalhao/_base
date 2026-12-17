# When asked to update documentation

Analyze the current codebase and update the documentation that owns the subject, without duplicating it.

## Where things live

| Place | Content |
|-------|---------|
| `.agent/README.md` | Main index |
| `.agent/System/` | Technical standards and references |
| `.agent/System/project_profile.md` | Everything specific to this project: branches, environments, migrations, QA, locks |
| `.agent/SOPs/` | Procedures |
| `.agent/Tasks/` | PRDs and specs |
| `.ruler/RULES.md` | Core rules; source of the ruler outputs (see "Core rules and mirrors") |
| `.claude/CLAUDE.md`, `.github/copilot-instructions.md` | Tracked mirrors of `.ruler/RULES.md`, adjusted in the same commit |

## Workflow

1. Read `.agent/README.md` and decide which document owns the subject.
2. Inspect the current code and the existing document. Do not rely on assumed versions or old templates.
3. Update the smallest accurate set of files:

| Change | Update |
|--------|--------|
| Architecture or lib rules | `System/libs_architecture_pattern.md` or `System/nx_architecture_rules.md` |
| Angular, PrimeNG, NestJS, testing pattern | The matching guide in `System/` |
| UI rules, tokens, dark mode | `DESIGN.md` and `System/dark_mode_reference.md` |
| Branches, environments, deploy, QA | `System/project_profile.md` |
| New procedure | `SOPs/<name>.md`, using the template in `SOPs/README.md` |
| Core rule | `.ruler/RULES.md`, then the mirrors (see "Core rules and mirrors") |
| Bug fix or small component | Usually nothing |

4. Update the index of the folder you changed and `.agent/README.md` when a document is added, renamed or removed.
5. Check every relative link affected by the change.
6. Report the updated files and the remaining gaps.

## Core rules and mirrors

`pnpm dlx @intellectronica/ruler apply` (config in `.ruler/ruler.toml`) writes `/CLAUDE.md`, `/GEMINI.md` and `.codex/ruler-instructions.md`, which Git ignores (`.gitignore`, "Ruler Generated Files"). It also targets `.github/copilot-instructions.md` and `.gemini/settings.json`, which are tracked here despite the ignore rule: review `git diff` on them before committing, because the tool rewrites the whole file.

`.claude/CLAUDE.md` is not a ruler output: it is tracked and edited by hand (its first line only names `.ruler/RULES.md` as the source). When you change `.ruler/RULES.md`, adjust `.claude/CLAUDE.md` and `.github/copilot-instructions.md` in the same commit, in the same passages, and compare them with `diff`.

## Conventions

- Portuguese for user-facing docs; keep the established language in technical docs.
- File names in `snake_case`.
- Reference other docs instead of copying their content.
- Never document a feature, version or file that you did not confirm in the repository.
