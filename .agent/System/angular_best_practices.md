# Angular: boas práticas

> **Aplica-se a:** Angular 21 e 22 (e TypeScript 5.9 e 6.0). O `package.json` do projeto decide qual seção vale.
> **Conferido em:** 2026-12-16, nos tipos instalados de `@angular/core`, `@angular/forms`, `@angular/common` e `@angular/router` 21.0.9 e 22.2.1 e nos arquivos `best-practices.md` do `@angular/cli` 21.0.6 e 22.2.5.
> **Fontes:** [best-practices.md (angular.dev)](https://angular.dev/assets/context/best-practices.md) · [Atualização de versão](https://angular.dev/update-guide) · [Signal Forms](https://angular.dev/guide/forms/signals/overview) · [Animações CSS nativas](https://angular.dev/guide/animations/css) · [Migração das animações](https://angular.dev/guide/animations/migration) · [Componentes](https://angular.dev/guide/components) · [Referências do repositório](./angular_references.md)

Este guia é curto de propósito. Para API e exemplos, consulte angular.dev (ou o MCP `angular-cli`, com `get_best_practices` e `search_documentation`) em vez de colar documentação no repositório.

---

## 1. Regras comuns (v21 e v22)

- Componentes, diretivas e pipes são standalone por padrão desde a v19. **Não** escreva `standalone: true`. Sem NgModules.
- Estado local com signals; derivado com `computed()`; estado derivado que se ajusta a outras fontes com `linkedSignal()`.
- `input()` e `output()` em vez de decoradores; `model()` para propriedade de duas vias `[(prop)]`.
- Host: use `host: {}` no decorador. Sem `@HostBinding` e `@HostListener`.
- Estilo e classe: `[class.x]`, `[class]` e `[style.x]`. Sem `ngClass` e `ngStyle`.
- Sem `CommonModule`: importe só o que o template usa (`AsyncPipe`, `DatePipe`).
- Template: `@if`, `@for` (com `track`) e `@switch`. Sem `*ngIf`, `*ngFor`, `*ngSwitch`.
- Imagem estática: `NgOptimizedImage` (não funciona com base64 inline).
- `inject()` em vez de injeção por construtor.
- Animações: `@angular/animations` está depreciado desde a 20.2 e a remoção está prevista para a v23. Use `animate.enter` e `animate.leave` (CSS nativo).
- Signals: sem `mutate`; use `set` e `update`.
- Rotas de feature com carregamento preguiçoso (`loadComponent`, `loadChildren`).
- Acessibilidade: passar nas verificações AXE e no WCAG AA mínimo.

Arquitetura (facade, componente apresentacional): [12-FRONTEND-PATTERNS.md](./architecture-knowledge/12-FRONTEND-PATTERNS.md). Formulários: [15-FORM-ARCHITECTURE.md](./architecture-knowledge/15-FORM-ARCHITECTURE.md). Testes: [angular_unit_testing_guide.md](./angular_unit_testing_guide.md).

---

## 2. Angular 21

- **Requisitos:** TypeScript `>=5.9 <6.0`; Node `^20.19.0 || ^22.12.0 || >=24.0.0`.
- **Detecção de mudanças:** declare `changeDetection: ChangeDetectionStrategy.OnPush` em todo `@Component`.
- **Formulários:** Signal Forms (`@angular/forms/signals`) são experimentais (`@experimental 21.0.0` nos tipos). Formulário novo usa Reactive Forms.
- **Serviços:** `@Injectable({ providedIn: 'root' })` para singleton.
- **Template:** funções de seta não são suportadas em template.

```typescript
@Component({
  selector: 'app-user-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<h3>{{ user().name }}</h3>`,
})
export class UserCardComponent {
  readonly user = input.required<UserDto>();
}
```

---

## 3. Angular 22

- **Requisitos:** TypeScript `>=6.0 <6.1`; Node `^22.22.3 || ^24.15.0 || >=26.0.0`.
- **Detecção de mudanças:** `OnPush` é o padrão. **Não** declare `changeDetection: ChangeDetectionStrategy.OnPush`. Para o comportamento antigo, use `ChangeDetectionStrategy.Eager` (`Default` está depreciado e equivale a `Eager`).
- **Formulários:** Signal Forms (`@angular/forms/signals`) são estáveis (`@publicApi 22.0`) e preferidos em formulário novo. Sem Signal Forms, Reactive Forms.
- **Serviços:** `@Service()` em vez de `@Injectable({ providedIn: 'root' })` em singleton novo. Serviço existente não precisa migrar.
- **HTTP:** `withFetch()` está depreciado (`FetchBackend` é o padrão). Progresso de upload exige `withXhr()`.
- **Roteador:** `paramsInheritanceStrategy` passou a `'always'`; `'emptyOnly'` restaura o comportamento antigo.
- **Removidos:** `ComponentFactoryResolver`, `provideRoutes`, `HammerModule` e `HAMMER_GESTURE_CONFIG`; `ChangeDetectorRef.checkNoChanges()`.

```typescript
@Component({
  selector: 'app-user-card',
  host: { class: 'block' },
  template: `<h3>{{ user().name }}</h3>`,
})
export class UserCardComponent {
  readonly user = input.required<UserDto>();
}

@Service()
export class UserStore {
  private readonly http = inject(HttpClient);
}
```

---

## 4. Migração v21 para v22 (resumo)

| Item | Ação |
| --- | --- |
| TypeScript e Node | Subir para as versões da seção 3 |
| `changeDetection: OnPush` | Remover a linha dos componentes: o padrão cobre |
| `withFetch()` | Remover; adicionar `withXhr()` onde houver progresso de upload |
| Rotas com parâmetros herdados | Conferir `paramsInheritanceStrategy` |
| `ComponentFactoryResolver`, `provideRoutes`, Hammer, `checkNoChanges()` | Substituir antes de subir |

Rode `ng update @angular/core @angular/cli` e confira o [guia oficial de atualização](https://angular.dev/update-guide).
