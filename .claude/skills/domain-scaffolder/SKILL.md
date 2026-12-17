---
name: domain-scaffolder
description: |
  Full Domain Structure Generator - Creates complete vertical slices: domain + data-access + data-source + feature.
  Generates all boilerplate with correct tags, paths, barrel exports, and test stubs.
  TRIGGERS: scaffold domain, create domain, new entity, new domain, scaffold, criar dominio, nova entidade, vertical slice
model: sonnet
effort: low
---

# @domain-scaffolder - Full Domain Structure Generator

Creates a complete domain vertical slice with all libraries, boilerplate, tags, and path aliases.

## Required Reading

- `.agent/System/architecture-knowledge/11-MONOREPO-ARCHITECTURE.md`
- `.agent/System/architecture-knowledge/02-DOMAIN-DRIVEN-DESIGN.md`
- `.agent/System/architecture-knowledge/04-PORTS-AND-ADAPTERS.md`
- `.agent/System/architecture-knowledge/10-MODULE-BOUNDARIES.md`
- `.agent/System/libs_architecture_pattern.md`
- `.agent/System/nx_architecture_rules.md`

## Invocation Pattern

```
@domain-scaffolder
  entity: [entity-name]  (e.g., payment, order, notification)
  scope: [scope-name]    (e.g., admin, public, shared - defaults to entity name)
  layers: [all | frontend | backend]
  features: [feature-names, comma separated]
```

## Generated Structure

### Full (layers: all)

```
libs/[entity]/
├── domain/                          # type:domain, scope:[entity]
│   ├── project.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts                 # Barrel exports
│   │   └── lib/
│   │       ├── dtos/
│   │       │   ├── [entity].dto.ts
│   │       │   ├── create-[entity].dto.ts
│   │       │   └── update-[entity].dto.ts
│   │       ├── interfaces/
│   │       │   ├── [entity].interface.ts
│   │       │   └── [entity]-repository.interface.ts
│   │       └── enums/
│   │           └── [entity]-status.enum.ts
│   └── jest.config.ts
│
├── data-access/                     # type:data-access, scope:[entity]
│   ├── project.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts
│   │   └── lib/
│   │       ├── application/
│   │       │   └── [entity].facade.ts
│   │       └── infrastructure/
│   │           └── [entity].repository.ts
│   └── jest.config.ts
│
├── data-source/                     # type:data-source, scope:[entity]
│   ├── project.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts
│   │   └── lib/
│   │       ├── controllers/
│   │       │   └── [entity].controller.ts
│   │       ├── services/
│   │       │   └── [entity].service.ts
│   │       ├── entities/
│   │       │   └── [entity].entity.ts
│   │       └── [entity].module.ts
│   └── jest.config.ts
│
└── feature-[name]/                  # type:feature, scope:[entity]
    ├── project.json
    ├── tsconfig.json
    ├── src/
    │   ├── index.ts
    │   └── lib/
    │       ├── [name].component.ts
    │       ├── [name].component.html
    │       ├── [name].component.spec.ts
    │       └── routes.ts
    └── jest.config.ts
```

## Generation Steps

`@[projeto]` is a placeholder: copy the prefix of the aliases in the project's `tsconfig.base.json`.

### 1. Validate Input

```bash
# Check entity name is valid (kebab-case, no special chars)
# Check scope doesn't already exist
ls libs/[entity]/ 2>/dev/null && echo "Scope already exists!"
```

### 2. Generate Domain Library

```bash
npx nx g @nx/js:library \
  --directory=libs/[entity]/domain \
  --bundler=none \
  --linter=eslint \
  --name=[entity]-domain \
  --unitTestRunner=jest \
  --minimal=true \
  --importPath=@[projeto]/[entity]/domain \
  --tags="type:domain,scope:[entity]"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

**Create files:**

```typescript
// interfaces/[entity].interface.ts (the frontend consumes only interfaces, enums, types and Zod schemas)
export interface [Entity] {
  id: string;
  // TODO: Add entity fields
  createdAt: Date;
  updatedAt: Date;
}
export type Create[Entity] = Omit<[Entity], 'id' | 'createdAt' | 'updatedAt'>;
export type Update[Entity] = Partial<Create[Entity]>;

// dtos/[entity].dto.ts (backend only: the frontend never imports *.dto.ts; with class-validator, make it `class [Entity]Dto implements [Entity]`)
import { [Entity] } from '../interfaces/[entity].interface';
export type [Entity]Dto = [Entity];

// dtos/create-[entity].dto.ts
import { Create[Entity] } from '../interfaces/[entity].interface';
export type Create[Entity]Dto = Create[Entity];

// dtos/update-[entity].dto.ts
import { Update[Entity] } from '../interfaces/[entity].interface';
export type Update[Entity]Dto = Update[Entity];

// interfaces/[entity]-repository.interface.ts
import { [Entity], Create[Entity], Update[Entity] } from './[entity].interface';

export abstract class I[Entity]Repository {
  abstract findAll(): Promise<[Entity][]>;
  abstract findById(id: string): Promise<[Entity] | null>;
  abstract create(dto: Create[Entity]): Promise<[Entity]>;
  abstract update(id: string, dto: Update[Entity]): Promise<[Entity]>;
  abstract delete(id: string): Promise<void>;
}

// enums/[entity]-status.enum.ts
export enum [Entity]Status {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}
```

### 3. Generate Data-Access Library

```bash
npx nx g @nx/angular:library \
  --directory=libs/[entity]/data-access \
  --name=[entity]-data-access \
  --unitTestRunner=jest \
  --importPath=@[projeto]/[entity]/data-access \
  --tags="type:data-access,scope:[entity]"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

**Delete the default component:** `@nx/angular:library` also creates a component in `libs/[entity]/data-access/src/lib/[entity]-data-access/` (`.ts`, `.html`, `.css`, `.spec.ts`) and its `export` line in `libs/[entity]/data-access/src/index.ts`. Data-access has no component: delete the four files and that `export` line (deleting only the files leaves a broken export).

**Create files:**

```typescript
// application/[entity].facade.ts
import { Injectable, inject, signal, computed } from '@angular/core';

import { [Entity] } from '@project/[entity]/domain/interfaces/[entity].interface';
import { [Entity]Repository } from '../infrastructure/[entity].repository';

@Injectable({ providedIn: 'root' })
export class [Entity]Facade {
  private readonly repository = inject([Entity]Repository);

  private readonly _items = signal<[Entity][]>([]);
  private readonly _loading = signal(false);
  private readonly _selected = signal<[Entity] | null>(null);

  readonly items = this._items.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly selected = this._selected.asReadonly();
  readonly isEmpty = computed(() => this._items().length === 0);

  async loadAll(): Promise<void> {
    this._loading.set(true);
    const items = await this.repository.findAll();
    this._items.set(items);
    this._loading.set(false);
  }

  async select(id: string): Promise<void> {
    const item = await this.repository.findById(id);
    this._selected.set(item);
  }
}

// infrastructure/[entity].repository.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { [Entity], Create[Entity], Update[Entity] } from '@project/[entity]/domain/interfaces/[entity].interface';

@Injectable({ providedIn: 'root' })
export class [Entity]Repository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/[entity-plural]';

  async findAll(): Promise<[Entity][]> {
    return firstValueFrom(this.http.get<[Entity][]>(this.baseUrl));
  }

  async findById(id: string): Promise<[Entity] | null> {
    return firstValueFrom(this.http.get<[Entity]>(`${this.baseUrl}/${id}`));
  }

  async create(dto: Create[Entity]): Promise<[Entity]> {
    return firstValueFrom(this.http.post<[Entity]>(this.baseUrl, dto));
  }

  async update(id: string, dto: Update[Entity]): Promise<[Entity]> {
    return firstValueFrom(this.http.patch<[Entity]>(`${this.baseUrl}/${id}`, dto));
  }

  async delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.baseUrl}/${id}`));
  }
}
```

### 4. Generate Data-Source Library (Backend)

```bash
npx nx g @nx/js:library \
  --directory=libs/[entity]/data-source \
  --bundler=none \
  --linter=eslint \
  --name=[entity]-data-source \
  --unitTestRunner=jest \
  --minimal=true \
  --importPath=@[projeto]/[entity]/data-source \
  --tags="type:data-source,scope:[entity]"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

### 5. Generate Feature Library (if requested)

```bash
npx nx g @nx/angular:library \
  --directory=libs/[entity]/feature-[name] \
  --name=[entity]-feature-[name] \
  --unitTestRunner=jest \
  --importPath=@[projeto]/[entity]/feature-[name] \
  --tags="type:feature,scope:[entity]"
```

> **O alias vem do projeto, não do bloco.** O formato inteiro de `--importPath` vem dos aliases do `tsconfig.base.json`. Com prefixo de projeto: `--importPath=@acme/order/domain` (`@[projeto]/[escopo]/[lib]`, a forma usada nos blocos). Sem prefixo: `--importPath=@order/domain` (`@[escopo]/[lib]`). Copie a forma dos aliases existentes.

> **Runner e gerenciador vêm do perfil.** O runner de testes (`--unitTestRunner=jest` nos exemplos, nos geradores que o aceitam) e o prefixo do gerenciador (`npx` ou `pnpm`, conforme o bloco) são os do exemplo: use o runner do tipo de projeto ("Runner de testes por tipo de projeto") e o gerenciador de pacotes (`pnpm nx g ...`, `yarn nx g ...`) registrados em `.agent/System/project_profile.md` §2. Sem registro, infira do `nx.json` (`generators`) e do lockfile e declare a suposição.

### 6. Update tsconfig.base.json

`--importPath` already creates the barrel alias; add the wildcard aliases used for direct imports (the generated entries are shown too):
```json
{
  "@project/[entity]/domain": ["libs/[entity]/domain/src/index.ts"],
  "@project/[entity]/domain/*": ["libs/[entity]/domain/src/lib/*"],
  "@project/[entity]/data-access": ["libs/[entity]/data-access/src/index.ts"],
  "@project/[entity]/data-access/*": ["libs/[entity]/data-access/src/lib/*"],
  "@project/[entity]/data-source": ["libs/[entity]/data-source/src/index.ts"],
  "@project/[entity]/data-source/*": ["libs/[entity]/data-source/src/lib/*"],
  "@project/[entity]/feature-[name]": ["libs/[entity]/feature-[name]/src/index.ts"]
}
```

### 7. Update Barrel Exports (index.ts)

Each lib's `src/index.ts` must export public API only.

### 8. Validation

```bash
npx nx lint [entity]-domain
npx nx lint [entity]-data-access
npx nx lint [entity]-data-source
npx nx graph --focus=[entity]-domain --print | jq -c '.graph.dependencies | map_values(map(.target))'
```

## Output

```markdown
## Domain Scaffold Complete: [entity]

### Libraries Created
| Library | Tags | Path Alias |
|---------|------|------------|
| [entity]-domain | type:domain, scope:[entity] | @project/[entity]/domain |
| [entity]-data-access | type:data-access, scope:[entity] | @project/[entity]/data-access |
| [entity]-data-source | type:data-source, scope:[entity] | @project/[entity]/data-source |
| [entity]-feature-[name] | type:feature, scope:[entity] | @project/[entity]/feature-[name] |

### Files Created
- [list of all generated files]

### Next Steps
1. Define entity fields in `[entity].dto.ts`
2. Add business logic to facade
3. Implement backend service/controller
4. Create feature component UI
5. Add routes to shell
```
