# .agent - AI Assistant Documentation Hub

> **Read the project profile (`System/project_profile.md`), if it exists, first. Consult the other documents on demand, only the section the task needs.**

---

## Quick Context

```yaml
project: '@base/source'
type: Nx Monorepo
package_manager: pnpm

stack:
  frontend: Angular 21 or 22 (Standalone, Signals)
  backend: NestJS 11 or 12
  ui: PrimeNG 21 or 22 # the project's package.json decides which major applies
  css: Tailwind 4+
  test: Jest 30+
```

---

## Folder Structure

```
.agent/
├── README.md          ← YOU ARE HERE
├── Agents/            ← Sub-agentes de desenvolvimento (15+)
├── skills/            ← Skills Codex versionadas, resolvidas por AGENTS.md
├── System/            ← Technical documentation (regras, padrões)
├── Tasks/             ← PRDs, DEV_PRDs, Specs & templates
│   ├── TEMPLATE_dev_prd.md
│   └── TEMPLATE_spec.md
├── Prompts/           ← Biblioteca de prompts versionados (5 categorias)
│   ├── README.md      ← Índice completo
│   ├── _context/      ← Blocos reutilizáveis (just-in-time)
│   ├── _meta/         ← Princípios de context engineering + template
│   ├── 01_two_way_interaction/
│   ├── 02_code_review/       ← inclui explain-html ⭐
│   ├── 03_design_prototypes/
│   ├── 04_reports_research/
│   └── 05_canvas_landing/    ← homepage com cena em canvas (18 cenas, 18 setores)
├── Plans/             ← Outputs persistentes (ADRs, reports, learning)
└── SOPs/              ← Standard procedures
```

---

## Reference Documents

### P0 - Architecture

| Document                                                         | Purpose                                                                                                                                                                                                          |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project Profile (`.agent/System/project_profile.md`)             | Everything that varies per project (branches, environments, migrations, mobile, locks). Each repository keeps its own, copied from the model [project_profile.template.md](./System/project_profile.template.md) |
| [Model Hierarchy](./System/model_hierarchy.md)                   | Model-per-role policy for agents/teams (fable/opus/sonnet/haiku)                                                                                                                                                 |
| [Bot Models](./System/bots/models.md)                            | Model, effort and advisor of each Orca bot session; how to apply and verify                                                                                                                                      |
| [Token Efficiency](./System/token_efficiency.md)                 | Contexto sempre carregado, menor mudança completa, ferramentas descartadas                                                                                                                                       |
| [TypeScript Clean Code](./System/typescript_clean_code.md)       | Naming, functions, comments policy                                                                                                                                                                               |
| [Nx Architecture Rules](./System/nx_architecture_rules.md)       | Lib dependencies & boundaries                                                                                                                                                                                    |
| [Libs Architecture](./System/libs_architecture_pattern.md)       | Scope/Lib structure                                                                                                                                                                                              |
| [Interface-DTO Patterns](./System/interface-dto-architecture.md) | DTO conventions                                                                                                                                                                                                  |
| [Barrel Best Practices](./System/barrel_best_practices.md)       | Export rules                                                                                                                                                                                                     |

### P1 - Framework Patterns (Before Writing Code)

| Document                                                     | Purpose                    |
| ------------------------------------------------------------ | -------------------------- |
| [Angular Guide](./System/angular_guide.md)                   | Angular 21 and 22 patterns |
| [PrimeNG Best Practices](./System/primeng_best_practices.md) | UI components              |
| [Barrel Best Practices](./System/barrel_best_practices.md)   | Export rules               |

### P2 - Styling & Testing (For UI Work)

| Document                                                     | Purpose                         |
| ------------------------------------------------------------ | ------------------------------- |
| [Dark Mode Reference](./System/dark_mode_reference.md)       | Theme colors                    |
| [Responsive Design](./System/responsive_design_guide.md)     | Breakpoints                     |
| [DESIGN.md](../DESIGN.md)                                    | Design system & anti-slop rules |
| [Unit Testing Guide](./System/angular_unit_testing_guide.md) | Test patterns                   |

### P3 - Procedures (Before Commits)

| Document                                                     | Purpose                   |
| ------------------------------------------------------------ | ------------------------- |
| [Git Commit Instructions](./SOPs/git_commit_instructions.md) | Commit format             |
| [PRD Template](./Tasks/README.md)                            | Feature documentation     |
| [DEV_PRD Template](./Tasks/TEMPLATE_dev_prd.md)              | Developer PRD structure   |
| [Spec Template](./Tasks/TEMPLATE_spec.md)                    | Executable spec structure |

### P4 - Prompts Library

| Document                                                                            | Purpose                                  |
| ----------------------------------------------------------------------------------- | ---------------------------------------- |
| [Prompts README](./Prompts/README.md)                                               | Índice completo de prompts               |
| [Context Engineering Principles](./Prompts/_meta/context_engineering_principles.md) | Princípios Anthropic aplicados           |
| [explain-html](./Prompts/02_code_review/explain-html.md)                            | Explicação visual em HTML autocontido ⭐ |

---

## Critical Rules (Quick Reference)

### TypeScript

- Max **5 statements** per function
- Max **3 parameters** per function
- **Self-documenting names** (no obvious comments)
- **Strict mode** always enabled

### Angular

- **Standalone components** (NO NgModules)
- **Signals** for state (NO BehaviorSubject)
- **@if/@for** (NO *ngIf/*ngFor)
- **input()/output()** (NO decorators)
- **inject()** (NO constructor injection)

### PrimeNG

- **p-button, p-select, p-date-picker** (components); text inputs use the `pInputText` and `pTextarea` directives (there is no `p-inputtext` element)
- **#templateName** for templates
- NO pButton, pDropdown, pTemplate directives

### Styling

- **surface-0 to surface-950** for colors
- **dark:** prefix for dark mode
- NO Tailwind gray-* colors

---

## Task Workflow

### Single Task

```
1. /plan WORK-xxxx             → Investiga e cria DEV_PRD
2. Revisa DEV_PRD, marca "aprovado"
3. /spec                       → Gera spec executável
4. /task                       → Implementa a spec
5. Gate manual de lint, checagem de tipos, test e build antes do commit (o hook só valida a mensagem)
```

### Antes do primeiro `/task` com worktree: `.gitignore` do projeto

O Claude Code cria as worktrees dos subagentes em `.claude/worktrees/` ([documentação de worktrees](https://code.claude.com/docs/en/worktrees): "Add `.claude/worktrees/` to your `.gitignore`"). Sem a linha, uma worktree que sobra aparece como `?? .claude/`, deixa a árvore suja e um `git add -A` grava nela um gitlink. Acrescente ao `.gitignore` do projeto:

```
.claude/worktrees/
```

`.agent/Tasks/` não precisa ser ignorado: PRDs e specs não rastreados ali não sujam a árvore para o fluxo de `/task`, de `/debug` e de `/migrate --mode=fix`.

### Manual

```
1. Read relevant System/ docs
2. Check/Create PRD in Tasks/
3. Implement following patterns
4. Verify: npx nx affected -t lint && npx nx affected -t test
5. Commit following SOPs/git_commit_instructions.md
```

---

## Quick Commands

```bash
# Orchestration (Claude Code slash commands)
/plan WORK-xxxx                     # Plan single task → DEV_PRD
/spec                               # Convert approved PRDs → Specs
/task                               # Implement single spec

# Development
pnpm start                          # Serve web + api

# Verification (run before commit)
npx nx affected -t lint test --base=origin/[base]
# + comando de "Checagem de tipos (afetado)" do project_profile.md §2, se houver
npx nx affected -t build --base=origin/[base] --exclude=<excluidos>   # <excluidos>: "Projetos fora do build afetado" (project_profile.md §2); sem --exclude se "nenhum" ou vazio

# Generate libs (o formato do alias vem do tsconfig.base.json: ver a nota abaixo)
npx nx g @nx/angular:library --directory=libs/[scope]/feature-[name] --name=[scope]-feature-[name] --unitTestRunner=jest --importPath=@[projeto]/[scope]/feature-[name] --tags=type:feature,scope:[scope]
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

---

## Pre-Commit Checklist

- [ ] Lint passes
- [ ] Tests pass
- [ ] Build passes
- [ ] Public API exported in `index.ts`
- [ ] No forbidden imports
- [ ] Commit message follows convention

---

**Last Updated**: 2026-02-26
