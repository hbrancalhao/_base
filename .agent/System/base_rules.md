# Regras fundamentais do projeto

## 🚫 REGRAS CRÍTICAS — Não negociáveis

### 1. DTOs com decorators são EXCLUSIVAMENTE backend

Frontend (qualquer `data-access`, `feature-*`, `ui-*`, `apps/web|mobile`) NUNCA importa `*.dto.ts` que contenha decorators de `class-validator`/`class-transformer`. Esses decorators chamam `Reflect.getMetadata` em runtime e quebram o boot do app no browser.

**FE consome:** `interfaces/*.interface.ts`, `enums/`, `types/`, `schemas/` (Zod).
**FE proibido:** `dtos/*.dto.ts`, `dtos/*.decorator.ts`, e os pacotes `class-validator` / `class-transformer`.

**Sincronia:** toda classe DTO/Entity do BE faz `implements IXxx`.

**Local do DTO com `class-validator` (código novo):** existem duas formas, `data-source` (`libs/[scope]/data-source/src/lib/dtos/` ou, por módulo, `libs/[scope]/data-source/src/lib/<módulo>/dtos/`; siga a que o projeto usa) ou `domain` (`libs/[scope]/domain/src/lib/dtos/`). Vale a registrada em "Local dos DTOs com class-validator" do `.agent/System/project_profile.md`; sem registro, a que predomina no código do projeto. Arquivo existente não é movido. Nas duas, o DTO faz `implements` da interface do domain e só o backend o importa; o frontend consome interfaces.

**Enforcement:** `bannedExternalImports: ['class-validator', 'class-transformer']` para tags `type:data-access`, `type:feature`, `type:ui`, `type:app` — ver `nx_architecture_rules.md`.

→ Detalhes em [interface-dto-architecture.md](./interface-dto-architecture.md).

### 2. Web é signal-first SEM zone.js

`apps/web` usa `provideZonelessChangeDetection()`. Proibido `NgZone`, `zone.js`, `setTimeout` para forçar CD. Tudo via `signal()`, `computed()`, `effect()`, `input()`, `output()`.

### 3. Preserve os hooks do Git

Nenhum bot ou worker pode usar `--no-verify` em qualquer operação Git, inclusive `commit` e `push`. Se um hook falhar ou travar, corrija a causa e repita a operação com o hook ativo. Se não conseguir corrigir, interrompa a operação e reporte o erro exato ou o ponto em que o hook travou. Nunca contorne o hook.

---

## Antes de começar qualquer implementação, leia o arquivo abaixo para entender a estrutura atual da documentação do projeto e as diretrizes para assistentes de IA.
- [Boas Práticas para Arquivos Barrel](./barrel_best_practices.md)
- [Libs Rules](./libs_architecture_pattern.md)
- [Padrões DTO e Interface](./interface-dto-architecture.md)


## 🔄 Documentation Workflow

```
Implement Feature
    ↓
Update the doc in System/ that owns the subject (if a rule or pattern changed)
    ↓
Create/Update PRD in Tasks/
    ↓
Create SOP if new process
    ↓
Update this README
```

---
