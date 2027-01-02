<!-- Mantido à mão. .ruler/RULES.md (Codex/Copilot/Gemini) segue o mesmo conteúdo: ao mudar uma regra aqui, replique lá. -->

# .agent Documentation Structure

---

## Communication Style

- No filler phrases ("I get it", "Awesome, here's what I'll do", "Great question")
- Direct, efficient responses — code/config first, explanations when needed
- Admit uncertainty rather than guess
- Consider token efficiency in all additions

---

## 🤖 Sub-Agent Execution Protocol

Os comandos que chamam agentes, como `/plan`, `/spec`, `/task`, `/review`, `/pentest` e `/debug`, delegam aos agentes da tabela abaixo; siga o fluxo do comando quando ele for usado. Fora deles, trabalhe direto: subagente custa caro (relê o contexto, explora de novo e devolve um relatório que você relê), então delegue só trabalho grande, independente e paralelizável, como uma investigação ampla em vários arquivos, e não o que você termina em poucas chamadas de ferramenta. Ao delegar, passe o briefing completo de uma vez e não refaça o trabalho do subagente. Os gates `qa-runner` → `code-reviewer` valem conforme a regra de gates abaixo.

---

### Agentes em uso (`.claude/agents/`)

| Fluxo       | Agentes                                                  | Comando                      |
| ----------- | -------------------------------------------------------- | ---------------------------- |
| Planejar    | `bug-investigator`, `enhancement-analyst`, `prd-writer`  | `/plan`                      |
| Especificar | `spec-writer`                                            | `/spec`                      |
| Implementar | `implementer` → `qa-runner` → `code-reviewer`            | `/task`, `/debug`, `/review` |
| Auditar     | `security-auditor`, `architecture-reviewer`, `pentester` | `/pentest`                   |

---

### Model Hierarchy + Effort (obrigatório em todo spawn)

> Política completa: `MODELS.md` (raiz do repo) — precedência, armadilhas, tabela por agente/skill e roteamento por comando.
> Resumo operacional: `.agent/System/model_hierarchy.md`

| Tier | `model`  | `effort`           | Papel                          | Onde                                                                        |
| ---- | -------- | ------------------ | ------------------------------ | --------------------------------------------------------------------------- |
| 1 | `opus` + advisor `fable` | `high` | Decidir | sessão lead |
| 1 | `fable` | `high` | Planejar + sintetizar (único uso de Fable, além do advisor) | `prd-writer` |
| 1-gate | `opus` | `xhigh` | Aprovar (gate final) | `code-reviewer` |
| 2    | `opus`   | `xhigh`            | Investigar / adversarial       | `bug-investigator`, `pentester`, `security-auditor`, `architecture-reviewer`   |
| 2    | `opus`   | `high`             | Analisar melhoria / escrever a spec      | `enhancement-analyst`, `spec-writer`                                                                |
| 3    | `sonnet` | `high`             | Executar o que já foi decidido | `implementer`                                                                |
| 4    | `haiku`  | — (não declarado)  | Braçal mecânico                | `qa-runner`, skills de toolchain/git                                |

**`model` = capacidade. `effort` = quanto trabalho (arquivos lidos, verificação, terminar a tarefa).**
Falhou? Pergunte: não sabia (→ sobe model) ou não se esforçou (→ sobe effort)? Sempre tente effort primeiro.

**Regras de spawn:**

- Spawne pelo `subagent_type` do agente (`.claude/agents/`) — NUNCA `general-purpose` + "read the agent definition" (descarta model, effort, tools, permissionMode e maxTurns)
- Skills também têm `model:` e `effort:` próprios no frontmatter — o override vale pelo **resto do turno**: downgrade (haiku/sonnet) só quando a skill é o turno inteiro; dentro de um fluxo, use o agente equivalente
- Todo subagente recebe o context pack em 1 batch: `.agent/Prompts/_context/` (tech_stack + critical_rules + doc_references)
- ≥ 2 unidades de trabalho independentes → um `/task` por spec, em paralelo; dependências em sequência; 1 unidade → agente único
- Toda implementação passa pelos gates: `qa-runner` (T4) → `code-reviewer` (T1-gate `xhigh`); exceção do `/task` e do `/debug`: diff até ~300 linhas é revisado pelo lead, com o `qa-runner` sempre (no `/task`, o diff é `origin/[base]...HEAD`; no `/debug`, vai de `git merge-base origin/[base] HEAD` até a árvore de trabalho, mais os arquivos novos não rastreados)

**Advisor (Claude Code):** consulte o advisor antes de fechar um plano que toca ≥ 3 libs ou muda arquitetura, quando o mesmo erro aparecer pela segunda vez e antes de declarar concluída uma tarefa longa. Fora disso, não consulte — cada chamada relê a sessão inteira.

---

## 📁 Overview

The `.agent/` folder contains all critical project documentation organized to provide complete context to developers and AI assistants. This documentation is separate from code but essential for understanding the project.

👉 Read `.agent/README.md` for:

- Complete folder structure
- When to use Tasks/, System/, SOPs/
- Documentation workflow
- AI assistant rules
- Quick index of all documents

# Core Rules for AI Assistants

## 🎯 Referências de arquitetura

Consulte sob demanda, no trecho que a tarefa precisa:

| Document                                                              | Purpose                            |
| --------------------------------------------------------------------- | ---------------------------------- |
| [TypeScript Clean Code](.agent/System/typescript_clean_code.md)       | Naming, functions, comments policy |
| [Nx Architecture Rules](.agent/System/nx_architecture_rules.md)       | Lib dependencies & boundaries      |
| [Libs Architecture](.agent/System/libs_architecture_pattern.md)       | Scope/Lib structure                |
| [Interface-DTO Patterns](.agent/System/interface-dto-architecture.md) | DTO conventions                    |
| [Barrel Best Practices](.agent/System/barrel_best_practices.md)       | Export rules                       |
| [Design System & Anti-slop](DESIGN.md)                                | Tokens, UI rules, anti-slop        |

## 🎯 Padrões

`.agent/README.md` é o índice da pasta `.agent/`: use-o para achar o doc da área afetada.

**CODE PATTERN**

- Without explicit instructions, always follow the established code patterns in `.agent/System/` documentation. Without comments, assume the latest documented best practices apply.

**COMMIT PATTERN**

- Follow the commit message conventions in `.agent/SOPs/git_commit_instructions.md`.

### Import Organization

→ See `.agent/System/base_rules.md`

✅ Group imports by type: Angular, third-party libs, PrimeNG, shared, components  
❌ NO random import order, NO mixed dependencies without clear sections

**Pattern**:

```typescript
// Angular imports
import { Component, input, output } from '@angular/core';
import { signal } from '@angular/core';

// PrimeNG imports
import { ButtonModule } from 'primeng/button';

// Shared imports
import { SharedService } from '@shared/services/shared.service';

// Component imports
import { HeaderComponent } from './header.component';
```

---

## 📚 All Documentation is in `.agent/`

```
.agent/
├── README.md              ← START HERE
├── Tasks/                 ← PRDs (optional, local)
├── System/                ← Technical docs
└── SOPs/                  ← Procedures
```

---

## ⚡ Essential Rules

### BASE

→ See `.agent/System/base_rules.md`

### Agnóstico a projeto

→ Ver `.agent/System/project_profile.template.md`

**Este repositório não descreve nenhum produto.** Regra, agente, bot ou skill daqui descreve habilidade global. O que muda de projeto para projeto (branches, ambientes, migrations, mobile, travas, regras de negócio) fica no `.agent/System/project_profile.md` do repositório atendido.

✅ Exemplos com domínio fictício (`user`, `order`, `payment`), placeholders, condição baseada no perfil  
❌ NO nome, caminho, branch, issue, ADR, URL ou regra de negócio de outro repositório; NO usar regra de um projeto como padrão em outro; NO tratar campo vazio do perfil como autorização

### Angular

→ See `.agent/System/architecture-knowledge/12-FRONTEND-PATTERNS.md`

→ Versions (21 and 22): `.agent/System/angular_guide.md`

✅ Standalone components (the default: never write `standalone: true`), signals, `input()`/`output()`, `@if`/`@for`  
❌ NO NgModules, decorators, `*ngIf`/`*ngFor`, `ngClass`/`ngStyle`, `CommonModule`

### Testing

→ See `.agent/System/angular_unit_testing_guide.md`

✅ Mock all, use schemas, `data-testid`, `componentRef.setInput()`  
❌ NO `componentInstance` internals, `querySelector()`, manual lifecycle

### PrimeNG

→ See `.agent/System/primeng_best_practices.md`

✅ Use `p-button`, `p-select`, `p-date-picker`, `#template`; text inputs are directives on native elements: `<input pInputText>` and `<textarea pTextarea>`  
❌ NO `p-inputtext`, `p-inputtextarea` or `p-textarea` elements (they do not exist), NO `pButton`, `pDropdown`, `pCalendar`, `pTemplate`; NO `styleClass` on host-based components (use `class`)

### Dark Mode

→ See `.agent/System/dark_mode_reference.md`

✅ PrimeNG surface colors (`surface-0` to `surface-950`), `dark:` prefix  
❌ NO Tailwind colors (`gray-*`), arbitrary colors, inline styles

### Responsive Design

→ See `.agent/System/responsive_design_guide.md`

✅ Mobile-first, Tailwind breakpoints (`sm:`, `md:`, `lg:`), min 44px touch targets  
❌ NO fixed widths without breakpoints, small text on mobile (< 16px)

### Design (anti-slop)

→ See `DESIGN.md` (raiz). Ler antes de qualquer trabalho de UI

**Sem tema pré-definido:** o `theme.ts` é placeholder neutro. Nunca adotar paleta de framework/exemplo nem inventar cor de marca; sem identidade definida, pergunte.

✅ Tokens do preset, 4 estados por região de dados (carregando/vazio/erro/cheio), contraste AA, um botão primário por tela, copy específica  
❌ NO paleta de framework como identidade, NO gradiente decorativo, card dentro de card, eyebrow/labels em caps espaçadas, métrica ou depoimento inventado, `transition-all`

### Architecture

→ See `.agent/System/libs_architecture_pattern.md`

✅ Facade Pattern, Repository Pattern, Component Pattern (dumb/presentational)  
❌ NO business logic in components, NO direct HTTP in components

### Tokens (menor mudança, leitura enxuta)

→ See `.agent/System/token_efficiency.md`

✅ Antes de escrever: precisa existir? já existe? framework resolve? Só então o mínimo, dentro da arquitetura. Ler trechos (`offset`/`limit`), não arquivos inteiros

❌ NO abstração/opção/dependência que ninguém pediu, NO cortar validação, erro, segurança ou acessibilidade

### Git

→ See `.agent/SOPs/git_commit_instructions.md`

`feat:` | `fix:` | `docs:` | `style:` | `refactor:` | `perf:` | `test:` | `build:` | `ci:` | `chore:`

---

## 📋 Workflow

```
1. Localize no índice (.agent/README.md) o doc da área afetada
2. Follow .agent/System/ and .agent/SOPs/
3. Update .agent/ after changes
```

---

# Arquitetura — resumo sempre carregado

> Detalhe sob demanda: [libs_architecture_pattern.md](../.agent/System/libs_architecture_pattern.md) (escopos, tipos de lib, path aliases, tags); para criar libs, siga o checklist da seção 8 desse doc (comandos `nx g` com as tags corretas), [barrel_best_practices.md](../.agent/System/barrel_best_practices.md), [nx_architecture_rules.md](../.agent/System/nx_architecture_rules.md), [typescript_clean_code.md](../.agent/System/typescript_clean_code.md).

**Imports:** direto (`@scope/lib/dtos/x.dto`), nunca via barrel (`@scope/lib`). O prefixo do alias vem do `tsconfig.base.json` do projeto (com ou sem `@[projeto]/`).

**Escopo** = pasta de agrupamento em `libs/` (sem `project.json`). **Lib** = projeto Nx real, com tags `scope:<escopo>` + `type:<tipo>`.

**Matriz de dependências** (linha pode importar coluna):

| De ↓ / Para → | Feature | Data-Access | Data-Source | Domain | UI | Util |
|---------------|:-------:|:-----------:|:-----------:|:------:|:--:|:----:|
| **Shell**       | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| **Feature**     | ❌ | ✅ | ❌ | ❌ | ✅ | ✅ |
| **Data-Access** | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Data-Source** | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Domain**      | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **UI**          | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Util**        | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

- **Domain:** interfaces, enums e, se o perfil do projeto os põe aqui, DTOs com class-validator; sem lógica, sem Angular/NestJS
- **Data-Access (FE):** facade (`/application`) + repository (`/infrastructure`), estado com signals, HttpClient; sem componentes
- **Data-Source (BE):** controllers, services, entities NestJS e, se o perfil os põe aqui, DTOs com class-validator implementando as interfaces do domain

**Local do DTO com class-validator:** `data-source` ou `domain`, conforme `project_profile.md` (`base_rules.md`, regra 1). Arquivo existente não é movido. Só o backend importa DTO; o frontend consome interfaces.
- **UI:** presentational puro, só `input()`/`output()`, sem injetar serviços

**Facade Pattern:** toda lógica e estado de tela vivem na facade (signals, regras de negócio, orquestração de repositories). O componente só renderiza o que a facade expõe e emite ações de volta. Testes de componente mockam a facade; testes de facade mockam data-access.

**Comentários:** proibidos os óbvios, changelog, código comentado e comentário de fechamento de bloco. Permitidos `// TODO(TICKET-123): ...` e JSDoc de API pública.
