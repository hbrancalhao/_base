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
| `.ruler/RULES.md` | Core rules; source of the generated `CLAUDE.md` and Copilot instructions |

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
| Core rule | `.ruler/RULES.md`, then run `pnpm dlx @intellectronica/ruler apply` |
| Bug fix or small component | Usually nothing |

4. Update the index of the folder you changed and `.agent/README.md` when a document is added, renamed or removed.
5. Check every relative link affected by the change.
6. Report the updated files and the remaining gaps.

## Conventions

- Portuguese for user-facing docs; keep the established language in technical docs.
- File names in `snake_case`.
- Reference other docs instead of copying their content.
- Never document a feature, version or file that you did not confirm in the repository.
