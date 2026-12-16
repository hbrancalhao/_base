# Testes unitários Angular (zoneless)

Referência do skill `frontend-angular`.

**Primeiro passo:** descubra o runner do projeto.
- `jest.config.ts` + `jest-preset-angular` indica **Jest**.
- `vite.config.ts` + `@analogjs/vitest-angular` (ou o builder `@angular/build:unit-test`) indica **Vitest**.
- Um monorepo pode ter os dois: confira por projeto, não pela raiz.

A API de mock muda (`jest.fn`/`jest.Mocked<T>` ↔ `vi.fn`/`Mocked<T>`); o resto deste guia vale para os dois. Nunca misture os runners num mesmo projeto. `expect(x, 'label')` com segundo argumento é só do Vitest.

## 1. Princípios

- **Teste comportamento pelo DOM e pelos efeitos colaterais**, não a implementação.
  - Métodos internos são `protected`/`private` e não se chamam no teste.
  - `componentInstance` só para a API pública real: método usado via `viewChild` por outro componente, ou `writeValue`/`registerOnChange` de CVA.
- **Isolamento:** toda dependência (service, facade, store, pipe com DI) é mock. Nunca use `HttpClient` real nem service real com I/O.
- **Mocks recriados no `beforeEach`**, com `let`. Nada de mock em escopo de `describe` compartilhado entre testes.
- **Seletores por `data-testid`** via `fixture.debugElement.query(By.css('[data-testid="save"]'))`. Classe CSS e tag não servem de seletor.
- Asserção específica: valor, texto ou argumentos exatos. `toBeTruthy()`/`toBeDefined()` só no smoke "should create".
- Um comportamento por `it`; nome descreve o comportamento (`should show error when email is invalid`). Estrutura AAA.
- Meta de cobertura: 80% (threshold no `jest.config.ts` / `vitest` config). Cobertura não substitui casos de borda.

## 2. Setup de componente (zoneless)

```ts
let fixture: ComponentFixture<UserCard>;
let facade: jest.Mocked<Pick<UserFacade, 'load' | 'remove'>> & { users: WritableSignal<User[]> };

beforeEach(async () => {
  facade = { load: jest.fn(), remove: jest.fn(), users: signal([]) };
  TestBed.configureTestingModule({
    imports: [UserCard],
    providers: [provideZonelessChangeDetection(), { provide: UserFacade, useValue: facade }],
  });
  fixture = TestBed.createComponent(UserCard);
  fixture.componentRef.setInput('userId', '42');
  await fixture.whenStable();
});
```

- `provideZonelessChangeDetection()` no teste, e **sem `zone.js`/`zone.js/testing` no setup** do runner. Se o `test-setup.ts` importa zone, o teste não reflete produção.
- **`await fixture.whenStable()`** é o padrão para renderizar. Evite `fixture.detectChanges()` em teste novo: força uma CD que a produção talvez não rode e esconde bug de "esqueci o signal".
- `ExpressionChangedAfterItHasBeenChecked` em zoneless significa que o componente muta estado sem notificar. **Corrija o componente** (signal); não contorne no teste.
- `compileComponents()` só é necessário com `@defer`/`templateUrl` sem builder que inline (com Jest + `jest-preset-angular` costuma ser dispensável).
- Não reconfigure o TestBed depois de `createComponent`/`TestBed.inject`, porque lança erro.

## 3. Inputs, outputs e interação

- Inputs: `fixture.componentRef.setInput('name', value)` + `await fixture.whenStable()`. Signal input não aceita `.set()`. Alternativa para binding vivo: `TestBed.createComponent(C, { bindings: [inputBinding('value', sig), outputBinding('valueChange', spy)] })`.
- Outputs: dispare pela UI e observe.
  ```ts
  const emitted: string[] = [];
  fixture.componentInstance.selected.subscribe(v => emitted.push(v)); // OutputEmitterRef
  fixture.debugElement.query(By.css('[data-testid="option-1"]')).triggerEventHandler('click', { button: 0 });
  expect(emitted).toEqual(['1']);
  ```
- Evento de filho PrimeNG: `debugElement.triggerEventHandler('onChange', { value: [...] })`.
- Digitação: `input.value = 'x'; input.dispatchEvent(new Event('input')); await fixture.whenStable();`.
- `[prop]` binding em filho → `debugElement.properties['options']`; atributo estático → `debugElement.attributes['optionLabel']`.
- Lifecycle: nunca chame `ngOnInit`/`ngOnChanges`/`ngOnDestroy` na mão. Use `whenStable()` (init), `setInput` (changes) e `fixture.destroy()` (destroy).

## 4. Dependências de template (filhos, PrimeNG)

- **Preferência:** importe o componente real de UI leve (PrimeNG renderiza bem em jsdom) **ou** stub com o mesmo seletor via `overrideComponent(C, { remove: { imports: [Heavy] }, add: { imports: [HeavyStub] } })`.
- `set: { imports: [...] }` substitui **todos** os imports do standalone; use `remove`/`add`.
- `NO_ERRORS_SCHEMA`/`CUSTOM_ELEMENTS_SCHEMA`: **não é padrão.** Escondem typo de seletor, input inexistente e componente faltando no `imports`. Só use com justificativa, em teste de container com muitos filhos pesados.
  - Isso contradiz o guia compartilhado `angular_unit_testing_guide.md` ("sempre incluir"); a doc oficial do Angular desaconselha.
- Providers declarados no próprio componente não são trocados por `configureTestingModule`. Use `overrideComponent(C, { set: { providers: [...] } })` e pegue a instância com `fixture.debugElement.injector.get(X)`.
- `@defer`: `TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual })` → `const [block] = await fixture.getDeferBlocks(); await block.render(DeferBlockState.Complete);`.
- Rotas: `provideRouter([...])` + `RouterTestingHarness.create()` + `harness.navigateByUrl('/x', Cmp)`. Clique em `routerLink` via `triggerEventHandler('click', { button: 0 })`.
- Harness do CDK: só vale para componente de lib `ui` reutilizável e interativo. Overlay (dialog) é acessado por `documentRootLoader`.

## 5. Services e facades

```ts
beforeEach(() => {
  repository = { findAll: jest.fn(), remove: jest.fn() } as jest.Mocked<Pick<UserRepository, 'findAll' | 'remove'>>;
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection(), UserFacade, { provide: UserRepository, useValue: repository }],
  });
  facade = TestBed.inject(UserFacade);
});
```

- Use `TestBed.inject`, nunca `new` (service com `inject()` não instancia fora de injection context).
- Teste o contrato público: estado dos signals depois da ação (`facade.users()`, `isLoading()`, `error()`), chamadas e argumentos do mock e os caminhos de **sucesso, erro e borda** (lista vazia, `null`).
- `jest.Mocked<Pick<T, ...>>` em vez de `as jest.Mocked<T>` com objeto parcial: o cast esconde método esquecido.
- Proibido `jest.spyOn(service as any, 'privateMethod')`. Se precisa espionar um privado, o design está errado.

## 6. HTTP

```ts
providers: [provideHttpClient(), provideHttpClientTesting()] // nesta ordem
httpMock = TestBed.inject(HttpTestingController);
afterEach(() => httpMock.verify());

const result = firstValueFrom(service.getUsers());
const req = httpMock.expectOne('/api/users?page=1');
expect(req.request.method).toBe('GET');
req.flush(mockUsers);
expect(await result).toEqual(mockUsers);
```

- Proibido `HttpClientTestingModule`/`HttpClientModule` (deprecados).
- Valide URL completa (com query), método, body e headers relevantes.
- Erro de backend: `req.flush(body, { status: 500, statusText: 'Server Error' })`. Erro de rede: `req.error(new ProgressEvent('error'))`.
- `expectOne` falha com mais de um match; para requests duplicados use `match()`.
- Interceptor: `provideHttpClient(withInterceptors([authInterceptor]))`, um interceptor por spec.
- `httpResource`: mesma infraestrutura (`HttpTestingController`) + `await TestBed.inject(ApplicationRef).whenStable()`.

## 7. Async e tempo

- **`fakeAsync`/`tick`/`flush`/`waitForAsync` dependem de `zone.js` e não funcionam no app zoneless nem no Vitest.** A doc oficial não recomenda mais.
  - Guias antigos ainda mandam usar `fakeAsync`: só vale em projeto que ainda carrega `zone.js`.
- Padrões corretos:
  - Promise/Observable síncrono de mock: `await firstValueFrom(obs$)` ou `await fixture.whenStable()`.
  - Timers (debounce, delay): `jest.useFakeTimers()` → ação → `await jest.advanceTimersByTimeAsync(300)` → asserção → `jest.useRealTimers()` no `afterEach`. Vitest: `vi.useFakeTimers()` / `vi.advanceTimersByTimeAsync`.
  - Operadores RxJS temporais puros: `TestScheduler` (marble), com `expectObservable`.
- Proibido: callback `done`, `setTimeout` real com tempo mágico e asserção dentro de `subscribe` sem garantir a emissão. O teste passa sem afirmar nada, falso positivo clássico.

## 8. Estrutura sugerida do spec

1. `Initialization`: criação + estado inicial renderizado
2. `Inputs`: cenários via `setInput` (incluindo `null`/vazio)
3. `Outputs`: emissões disparadas pela UI
4. `Interactions`: cliques e digitação → efeito no DOM e chamadas ao facade
5. `ControlValueAccessor`: se implementar
6. `Edge cases`: erro, vazio, loading

## Anti-padrões que bloqueiam

`componentInstance.metodoInterno()`; `component.x = ...` + `detectChanges()`; `NO_ERRORS_SCHEMA` por padrão; `declarations: [StandaloneCmp]`; `HttpClientTestingModule`; `fakeAsync` em projeto zoneless; `done`/`setTimeout`; `spyOn(x as any, ...)`; mock compartilhado fora do `beforeEach`; `toBeTruthy()` como única asserção; `*ngIf` em template de teste; `it.only`/`it.skip` commitados.
