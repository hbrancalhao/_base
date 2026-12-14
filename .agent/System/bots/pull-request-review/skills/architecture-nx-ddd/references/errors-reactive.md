# Referência: erros e padrões reativos

## 1. Erros de domínio

Hierarquia (knowledge base 09/14), com correções:

```ts
type ErrorMap = {
  400: 'Bad Request'; 401: 'Unauthorized'; 403: 'Forbidden'; 404: 'Not Found';
  409: 'Conflict'; 422: 'Unprocessable Entity';
  500: 'Internal Server Error'; 502: 'Bad Gateway'; 503: 'Service Unavailable'; 504: 'Gateway Timeout';
};

export abstract class DomainError<K extends keyof ErrorMap = keyof ErrorMap> extends Error {
  abstract readonly code: K;
  readonly kind = 'domain' as const;
}
export class NotFoundError extends DomainError<404> { readonly code = 404; }
export class ConflictError extends DomainError<409> { readonly code = 409; }
export class AccessDeniedError extends DomainError<403> { readonly code = 403; }
export class InvalidStateError extends DomainError<422> { readonly code = 422; }

export class TransientError extends Error {
  readonly kind = 'transient' as const;
  constructor(message: string, readonly retryAfterMs?: number, options?: ErrorOptions) { super(message, options); }
}
```

Regras:
- O código HTTP literal no erro de domínio é um **acoplamento aceito** (pragmático, vem do KB). Se o mesmo domínio servir fila/CLI, troque `code: 404` por `reason: 'not-found'` e mapeie na borda.
- Mensagem de domínio no idioma do negócio (pt-BR) e **sem dado sensível** (nada de e-mail completo, token, SQL).
- Use `cause` (`new X(msg, { cause })`) ao embrulhar erro de driver, para não perder o stack.
- `PersistenceError` lançado porque `create()` devolveu falsy (exemplo do KB) é sintoma de adapter mal tipado: o adapter deve lançar, não devolver `null` em escrita.

### Tradução na borda (NestJS)

Use um `ExceptionFilter` global em vez de `try/catch` + `exceptionByError` em cada endpoint:

| Entrada | Saída |
|---|---|
| `DomainError` 4xx | mesmo status, `{ code, message }` |
| `TransientError` | 503 (ou 504 em timeout) + `Retry-After` se conhecido |
| `HttpException` do Nest (guard, pipe) | repassa |
| qualquer outro | **500**, mensagem genérica, log com `requestId` e stack |

Bugs do `exceptionByError` do KB: `default → BadRequest` transforma `PersistenceError(500)` e 502/503 em **400** (culpa o cliente por falha do servidor e esconde incidente); erro desconhecido também vira 400; o duck typing `'code' in error` aceita erro de driver (`code: 'ER_DUP_ENTRY'`, `'ECONNRESET'`) e cai no default.

### Adapter (data-source)

- Converta erro de driver em erro de domínio ou transitório antes de sair do adapter:
  - unique violation → `ConflictError`
  - FK violation → `InvalidStateError`
  - deadlock, serialization failure, lock timeout, `ECONNRESET`, `ETIMEDOUT`, pool esgotado → `TransientError`
- Nunca devolva entidade ORM nem erro de driver cru para camada de cima.

## 2. Erros transitórios: retry

- Só onde o erro nasce (adapter/cliente HTTP), não em várias camadas ao mesmo tempo (tempestade de retry multiplicada).
- Backoff exponencial com jitter, limite de tentativas (ex.: 3) e timeout total.
- **Só para operação idempotente** (GET, PUT, DELETE por ID) ou POST com `Idempotency-Key` persistida.
- Pagamento, e-mail, webhook de saída: idempotência obrigatória antes de qualquer retry.
- Nunca retry em 4xx (exceto 408/429, respeitando `Retry-After`).
- FE: `retry({ count: 2, delay: (_, i) => timer(2 ** i * 300) })` só em leitura; mutação não faz retry automático.
- Dependência externa lenta: timeout explícito + circuit breaker no adapter; falha vira `TransientError`, nunca 400.

## 3. Erros no frontend

- Facade é dona do estado de erro; componente só renderiza.

```ts
type ViewState<T> =
  | { status: 'idle' } | { status: 'loading' }
  | { status: 'error'; message: string; retryable: boolean }
  | { status: 'ready'; data: T };
```

- Mapeie `HttpErrorResponse`: 0/502/503/504 → `retryable: true` + "Tentar de novo"; 4xx → mensagem do domínio ligada ao campo quando for validação (DESIGN.md: "o que falhou e o que fazer", nunca "Ocorreu um erro").
- 401: interceptor funcional limpa sessão e redireciona. Não use `ErrorHandler` global para controle de fluxo: o `AuthErrorHandler` do KB **engole todos os outros erros** (não chama o handler padrão nem loga).
- `catchError(() => EMPTY)` só com estado de erro atualizado antes. `console.error` sozinho não é tratamento.

## 4. Padrões reativos

### Facade com signals (padrão para código novo)

```ts
@Injectable()
export class UsersFacade {
  private readonly repo = inject(UsersRepository);
  private readonly state = signal<ViewState<Page<IUser>>>({ status: 'idle' });
  readonly view = this.state.asReadonly();
  readonly isEmpty = computed(() => {
    const s = this.state();
    return s.status === 'ready' && s.data.items === 0;
  });

  load(params: QueryParams<IUser>): void {
    this.state.set({ status: 'loading' });
    this.repo.find(params).subscribe({
      next: (data) => this.state.set({ status: 'ready', data }),
      error: (e: unknown) => this.state.set(toErrorState(e)),
    });
  }
}
```

- Concorrência: duas chamadas de `load` podem chegar fora de ordem. Para busca, use um `Subject<params>` + `switchMap` (ou `rxResource`) em vez de `subscribe` por chamada.
- Ação que o chamador precisa aguardar: devolva `Observable` **sem** `subscribe` interno, ou `Promise` via `firstValueFrom`. Nunca os dois.

### Escolha de operador

| Caso | Operador |
|---|---|
| typeahead / filtro | `debounceTime` + `distinctUntilChanged` + `switchMap` |
| submit / clique | `exhaustMap` |
| fila ordenada (auto-save) | `concatMap` |
| paralelo controlado | `mergeMap(fn, n)` |
| depende de auth pronto | `filter(Boolean)` + `take(1)` + `switchMap` |
| múltiplas fontes | `combineLatest` (todas precisam ter emitido) |

### Signals

- `computed` para derivado; `linkedSignal` para estado local que reseta quando a fonte muda; `effect` só para efeito externo.
- O exemplo do KB com `effect(() => this.completed.set(...))` é anti-padrão: use `computed`.
- `connected$ = this.select(() => !!this.accessToken)` (KB) não é reativo: lê um campo fora do estado e nunca reemite.
- `input()` é read-only: estado editável local vem de `linkedSignal(() => this.value())` ou `model()`.

### Ciclo de vida

- `takeUntilDestroyed()` só em contexto de injeção (construtor/campo); fora dele, passe `inject(DestroyRef)`. O exemplo do KB usa `takeUntilDestroyed(this.destroyRef)` dentro de `ngOnInit` sem declarar `destroyRef`.
- `async` pipe e `toSignal` fazem cleanup sozinhos. Prefira-os a `subscribe` manual.
- Auto-save: `debounceTime` + `concatMap` (não `subscribe` aninhado), guarda `form.valid`, e `skip(1)` só se o primeiro valor for de fato o `patch` inicial.
- Resolver que espera `auth$` sem timeout pode travar a navegação para sempre se o usuário nunca autenticar; combine com guard ou `timeout`.

### Legado (`State<T>` com BehaviorSubject)

- Mantenha onde já existe; não migre por migrar. Código novo usa signals.
- Ao tocar: `Object.freeze` raso não protege objetos aninhados; `select` com `distinctUntilChanged` compara referência.
