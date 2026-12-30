# System Documentation Index

Technical documentation for AI agents and developers.

---

## Quick Navigation

### Architecture (on demand; `project_profile.md` first, if it exists)

| Doc                                                              | Purpose                                                                                                                                                  | Priority |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| [model_hierarchy.md](./model_hierarchy.md)                       | Model-per-role policy for agents/teams (fable/opus/sonnet/haiku)                                                                                         | P0       |
| [bots/models.md](./bots/models.md)                               | Model, effort and advisor of each Orca bot session (fixed by the owner)                                                                                  | P0       |
| `project_profile.md`                                             | What varies per project; each repository keeps its own, copied from the model [project_profile.template.md](./project_profile.template.md) and filled in | P0       |
| [base_rules.md](./base_rules.md)                                 | Fundamental coding rules                                                                                                                                 | P0       |
| [libs_architecture_pattern.md](./libs_architecture_pattern.md)   | Nx lib structure (Scope/Lib)                                                                                                                             | P0       |
| [nx_architecture_rules.md](./nx_architecture_rules.md)           | Module boundaries & tags                                                                                                                                 | P0       |
| [token_efficiency.md](./token_efficiency.md)                     | Contexto carregado, menor mudança completa, ferramentas descartadas                                                                                      | P0       |
| [typescript_clean_code.md](./typescript_clean_code.md)           | Naming, functions, comments                                                                                                                              | P0       |
| [interface-dto-architecture.md](./interface-dto-architecture.md) | DTO conventions                                                                                                                                          | P0       |
| [barrel_best_practices.md](./barrel_best_practices.md)           | Import/export rules                                                                                                                                      | P0       |

### Frontend (Angular)

| Doc                                                              | Purpose                            | When to Read            |
| ---------------------------------------------------------------- | ---------------------------------- | ----------------------- |
| [angular_guide.md](./angular_guide.md)                           | Angular 21 and 22 rules by version | Before any Angular work |
| [angular_references.md](./angular_references.md)                 | Quick Angular reference            | During development      |
| [angular_unit_testing_guide.md](./angular_unit_testing_guide.md) | Jest + Angular testing             | Before writing tests    |

### UI Components (PrimeNG)

| Doc                                                        | Purpose                                                         | When to Read       |
| ---------------------------------------------------------- | --------------------------------------------------------------- | ------------------ |
| [primeng_best_practices.md](./primeng_best_practices.md)   | PrimeNG 21 and 22 patterns, selectors checked against the types | Before UI work     |
| [dark_mode_reference.md](./dark_mode_reference.md)         | Theme system (surface colors)                                   | For styling        |
| [responsive_design_guide.md](./responsive_design_guide.md) | Mobile-first, breakpoints                                       | For layouts        |
| [DESIGN.md](../../DESIGN.md)                               | Tokens, Piso/Reflexo, anti-slop workflow                        | Before any UI work |

### Backend (NestJS)

| Doc                                          | Purpose                   | When to Read        |
| -------------------------------------------- | ------------------------- | ------------------- |
| [nestjs_reference.md](./nestjs_reference.md) | NestJS 11 and 12 patterns | Before backend work |

### Testing

| Doc                                                              | Purpose                                                          | When to Read                  |
| ---------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------- |
| [angular_unit_testing_guide.md](./angular_unit_testing_guide.md) | Component & service tests                                        | Before testing                |
| [jest_reference.md](./jest_reference.md)                         | Jest configuration                                               | For test setup                |
| [playwright_e2e_nx.md](./playwright_e2e_nx.md)                   | Playwright e2e in Nx (`@nx/playwright` targets, cache, BASE_URL) | Before writing or running e2e |

### Other

| Doc                                                                | Purpose                            |
| ------------------------------------------------------------------ | ---------------------------------- |
| [react_native_best_practices.md](./react_native_best_practices.md) | Mobile development (if applicable) |

---

## Reading Order for New Developers

1. **First**: `base_rules.md` - Understand fundamental rules
2. **Second**: `libs_architecture_pattern.md` - Understand project structure
3. **Third**: `typescript_clean_code.md` - Code style expectations
4. **Then**: Framework-specific docs based on your task
5. **Before e2e**: `playwright_e2e_nx.md` - What counts as e2e and how to run it

---

## Quick Rules Summary

### TypeScript

- Strict mode always
- Max 5 statements per function
- Max 3 parameters per function
- Self-documenting names

### Angular

- Standalone components only
- Signals for state
- `@if`/`@for` control flow
- `input()`/`output()` functions
- `inject()` for DI

### PrimeNG

- Use components: `p-button`, `p-select`, `p-date-picker`; text inputs use the `pInputText` and `pTextarea` directives (there is no `p-inputtext` element)
- Use `#templateName` for templates
- Avoid directives: `pButton`, `pDropdown`, `pTemplate`

### Styling

- Surface colors: `surface-0` to `surface-950`
- Dark mode: `dark:` prefix
- Mobile-first: default → `sm:` → `md:` → `lg:`

### Testing

- Mock all dependencies
- Use `data-testid` for selectors
- Coverage target: 80%
- E2E = Playwright via `nx e2e` (see `playwright_e2e_nx.md`)

---

## File Sizes Reference

| File                          | Size        | Notes                     |
| ----------------------------- | ----------- | ------------------------- |
| angular_unit_testing_guide.md | ~1.7K lines | Complete testing guide    |
| libs_architecture_pattern.md  | ~20KB       | Core architecture         |
| responsive_design_guide.md    | ~23KB       | Detailed breakpoint guide |

---

**Last Updated**: 2026-12-05
