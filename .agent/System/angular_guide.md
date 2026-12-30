# Angular: boas práticas

> **Aplica-se a:** Angular 21 e 22 (e TypeScript 5.9 e 6.0). O `package.json` do projeto decide qual seção vale.
> **Conferido em:** 2026-12-16, nos tipos instalados de `@angular/core`, `@angular/forms`, `@angular/common` e `@angular/router` 21.0.9 e 22.2.1, nos arquivos `best-practices.md` do `@angular/cli` 21.0.6 e 22.2.5, nas migrações do `@angular/core` 22.2.1 (`migrations.json` e o código de `change-detection-eager`) e, para o que mudou na 21.2, em `@angular/core` e `@angular/compiler-cli` 21.2.27. Em 2026-12-29, nos peers e no `migrations.json` do `@nx/angular` 24.2.1 e na matriz de versões do Nx (fonte na tag 24.2.1).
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

- **Requisitos (21.0):** TypeScript `>=5.9 <6.0`; Node `^20.19.0 || ^22.12.0 || >=24.0.0`. A 21.2 aceita TypeScript `>=5.9 <6.1` (peer do `@angular/compiler-cli` 21.2.27) e mantém o mesmo Node; confira o `package.json` do projeto.
- **Detecção de mudanças:** declare `changeDetection: ChangeDetectionStrategy.OnPush` em todo `@Component`.
- **Formulários:** Signal Forms (`@angular/forms/signals`) são experimentais (`@experimental 21.0.0` nos tipos). Formulário novo usa Reactive Forms.
- **Serviços:** `@Injectable({ providedIn: 'root' })` para singleton.
- **Template:** na 21.0, funções de seta não são suportadas em template. O pacote 21.2.27 já traz a instrução de runtime `ɵɵarrowFunction`, ou seja, a 21.2 passa a compilá-las (confirmado só pelo código do pacote; confira a documentação da versão instalada antes de usar).
- **Estratégia explícita:** a 21.2 já exporta `ChangeDetectionStrategy.Eager` (com `Default` depreciado); declarar `OnPush` continua sendo a regra da v21.

```typescript
@Component({
  selector: 'app-user-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<h3>{{ user().name }}</h3>`,
})
export class UserCardComponent {
  readonly user = input.required<IUser>();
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
- **HTTP, opção de progresso:** nas opções do `HttpClient` e em `HttpRequest`, `reportProgress` está depreciado desde a 22.0; use `reportUploadProgress` e `reportDownloadProgress` (`@deprecated 22.0` nos tipos de `@angular/common` 22.2.1). `httpResource` não muda: `HttpResourceRequest.reportProgress` não está depreciado e ele não tem `reportUploadProgress` nem `reportDownloadProgress`.
- **Removidos:** `ComponentFactoryResolver`, `provideRoutes`, `HammerModule` e `HAMMER_GESTURE_CONFIG`; `ChangeDetectorRef.checkNoChanges()`.

```typescript
@Component({
  selector: 'app-user-card',
  host: { class: 'block' },
  template: `<h3>{{ user().name }}</h3>`,
})
export class UserCardComponent {
  readonly user = input.required<IUser>();
}

@Service()
export class UserStore {
  private readonly http = inject(HttpClient);
}
```

---

## 4. Migração v21 para v22 (resumo)

A ordem importa. A migração `change-detection-eager` (`@angular/core` 22.2.1), executada pelo `nx migrate --run-migrations`, insere `changeDetection: ChangeDetectionStrategy.Eager` em todo componente que **não** declara estratégia e troca `ChangeDetectionStrategy.Default` por `Eager`; `OnPush` fica como está. Por isso as migrações rodam primeiro: se você remover o `OnPush` antes, todo componente vira `Eager` e perde o desempenho que tinha.

| Passo | Ação |
| --- | --- |
| 1 | Projeto sem Nx e numa 21.x anterior à 21.2: subir antes para a última 21.x com `ng update @angular/core@21 @angular/cli@21` (a 21.0 só aceita TypeScript `<6.0` e a 21.2.27 aceita `>=5.9 <6.1`; a 21.1 não foi conferida). Em workspace Nx, pule este passo: a subida do Nx e do Angular é o `nx migrate` do passo 3. Para parar na 21.2, o Nx precisa estar em `>=22.6.0` |
| 2 | Substituir o que a v22 removeu: `ComponentFactoryResolver`, `provideRoutes`, Hammer e `checkNoChanges()`; com o projeto ainda compilando na v21 |
| 3 | Conferir `Node` e `TypeScript` das versões da seção 3. Workspace Nx não tem `angular.json`: atualize com `npx nx migrate <versão do Nx>`, instale com o gerenciador do projeto e rode `npx nx migrate --run-migrations` (ver abaixo). Suba o TypeScript para 6.0 junto com o `@angular/core` 22, na mesma instalação |
| 4 | Remover `changeDetection: ChangeDetectionStrategy.OnPush` dos componentes: o padrão da v22 cobre |
| 5 | Revisar cada `ChangeDetectionStrategy.Eager` que a migração inseriu (numa migração de teste o `lint` falhou por causa deles; rode-o antes de remover); remova onde o componente já funciona com `OnPush` (sem mutação direta de campo no template) e mantenha só onde ainda depende da estratégia antiga |
| 6 | `withFetch()`: remover; adicionar `withXhr()` onde houver progresso de upload. `reportProgress` nas chamadas do `HttpClient` e em `HttpRequest`: trocar por `reportUploadProgress` e `reportDownloadProgress`; em `httpResource`, manter |
| 7 | Rotas com parâmetros herdados: conferir `paramsInheritanceStrategy` |

Como atualizar no passo 3 (workspace Nx):

1. `npx nx migrate <versão do Nx>` atualiza o `package.json` e gera `migrations.json`; nada é instalado ainda. O `@nx/angular` do Nx alvo declara os `@angular/*` que ele usa (o 23.1.0 move `@angular/core` e `@angular/cli` para `~22.0.0`), e o `nx migrate` também lê o `ng-update` do `@angular/core` (código do `nx` 23.3.3). Confira o `package.json` antes de instalar.
2. Instale as dependências com o gerenciador do projeto.
3. `npx nx migrate --run-migrations` roda as migrações do Nx e as do `@angular/core` listadas abaixo. Depois apague o `migrations.json` e revise as tarefas de prompt que a migração pode deixar em `tools/ai-migrations/` (uma migração de teste deixou 3).

**Angular 22 exige Nx 23.1 ou mais novo**: o `@nx/angular` 22.3.3 e o 23.0.x declaram `@angular/build`, `@schematics/angular` e `@angular-devkit/*` em `<22.0.0`; do 23.1.0 ao 24.1 o intervalo é `>=20.0.0 <23.0.0`, e a partir do 24.2 passa a `>=21.0.0 <23.0.0` (o Angular 20 saiu). Versão do Nx por versão do Angular (matriz oficial do Nx): 22.0 pede Nx `>=23.1.0`, 22.1 pede `>=23.2.0`, 22.2 pede `>=24.0.0` e 22.3 pede `>=24.2.0`. O `nx migrate` não leva sozinho à 22.2: o `@nx/angular` 24.1.1 declara `@angular/core` só até `~22.1.0`; para a 22.2, suba o Angular à mão depois de migrar o Nx. O `nx migrate` para a 24.2 só leva à 22.3 quem já está na 22.2 (`requires: @angular/core >=22.2.0 <22.3.0`): quem está na 22.1 sobe o Angular à mão para a 22.2 antes. Fontes: [Nx e Angular](https://nx.dev/docs/kb/angular-nx-version-matrix) e [Automate Updating Dependencies](https://nx.dev/docs/features/automate-updating-dependencies).

Outras migrações do `@angular/core` 22 que o `nx migrate --run-migrations` executa e que mudam o projeto:

- `strict-templates-default`: acrescenta `strictTemplates: false` no `tsconfig.json` quando o campo não existe, para manter o comportamento anterior. Em projeto que já usa `strictTemplates: true`, nada muda; revise se `false` não rebaixou a checagem de templates.
- `safe-optional-chaining`: envolve expressões com encadeamento opcional de templates em `$safeNavigationMigration()`, marcador que faz o compilador manter o comportamento antigo de devolver `null` (código da migração, `@angular/core` 22.2.1). Revise e remova o invólucro onde o comportamento novo serve.
- `can-match-snapshot-required`: acrescenta o terceiro argumento, agora obrigatório, nas chamadas de `canMatch`.
- `http-xhr-backend`, `incremental-hydration`, `strict-safe-navigation-narrow` e `model-output`: tratam, respectivamente, `withXhr()`, a hidratação incremental, os diagnósticos estendidos de navegação segura e outputs duplicados.
