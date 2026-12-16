# Backend NestJS + Jest

Aplique também `dev-practices`. **Confira a versão real** (`node_modules/@nestjs/core/package.json`): os guias podem citar uma major diferente da instalada. Breaking changes de major: consulte o changelog oficial em vez de supor. Regra local do repo vence.

## 1. Arquitetura (dependências apontam para dentro)

```
domain          → nada (entidades, value objects, erros de domínio, ports/interfaces)
application     → domain (use cases, ports de saída)
infrastructure  → application + domain (repositories, ORM schemas, mappers, clients externos)
presentation    → application + domain (controllers, DTOs, guards, filters)
```

- **Domain sem framework:** nada de `@nestjs/*`, decorator de ORM ou `class-validator` em entidade de domínio. Entidade rica (comportamento + invariantes); value object imutável com validação no construtor/factory.
- **Use case** = uma classe, um `execute()`, uma intenção (`UpdateUserNameUseCase`). Depende de **port** (interface), nunca do repository concreto.
- **Port:** injete por token. O guia compartilhado `nestjs_reference.md` usa string `'UserRepositoryPort'`, frágil e sem tipo. Prefira uma `abstract class UserRepositoryPort` (serve de token e de tipo) ou `Symbol` + `@Inject(USER_REPOSITORY)`.
  ```ts
  export abstract class UserRepositoryPort {
    abstract findById(id: UserId): Promise<User | null>;
    abstract save(user: User): Promise<void>;
  }
  // module
  providers: [{ provide: UserRepositoryPort, useClass: TypeOrmUserRepository }]
  ```
- **Mapper** explícito entre schema de persistência e entidade (`toDomain`/`toPersistence`). Nunca devolva entidade de ORM no controller.
- **Controller fino:** recebe o DTO, chama o use case e retorna o DTO de resposta. Zero regra de negócio, zero acesso a repository.

## 2. Módulos e DI

- Um módulo por feature ou bounded context. `exports` só o que outro módulo realmente consome.
- `@Global()` só para infraestrutura transversal (config, logger). Nunca para feature.
- Injeção no construtor com `private readonly`. Escopo `REQUEST` só com motivo, porque contamina a cadeia inteira e custa performance.
- Config via `ConfigModule` + schema validado (Zod/Joi) no boot. Proibido `process.env.X` espalhado pelo código.
- Dependência circular (`forwardRef`) é sintoma de módulo mal cortado: extraia o compartilhado em vez de contornar.

## 3. DTOs e validação

- DTO de **entrada** e de **saída** separados. DTO com `class-validator`/`class-transformer` fica **só no backend**; implementa a interface compartilhada (`implements ICreateUser`) que o front consome.
- `ValidationPipe` global com `whitelist: true`, `forbidNonWhitelisted: true` e `transform: true` (evita mass assignment).
- `@ApiProperty` (Swagger) em todo campo de DTO público. A resposta nunca expõe campo sensível (hash, token, flags internas): serialize explicitamente.
- Params tipados com pipe (`ParseUUIDPipe`, `ParseIntPipe`). Nada de `@Param('id') id: string` sem validação quando é UUID.

## 4. Erros, segurança e cross-cutting

- O domínio lança erro de domínio (`UserNotFoundError`). Um **exception filter** traduz para HTTP (404, 409, 422). O use case não lança `HttpException`.
- HTTP status correto: 201 em criação, 204 sem corpo, 409 em conflito, 422 em regra de negócio.
- Guards para autenticação/autorização (`@UseGuards`, decorators de role). **Autorização por recurso** (dono do registro) no use case ou em guard dedicado: só checar a role não basta (BOLA/IDOR).
- Interceptors para logging, transform e timeout; pipes para validação e transformação; middleware só para coisas de nível HTTP cru.
- `helmet`, CORS explícito (sem `origin: '*'` com credentials), rate limit (`@nestjs/throttler`) nos endpoints de auth.
- Log estruturado com o logger do Nest ou pino. Nunca logue token, senha ou PII.
- Async: `await` em toda promise (lint `no-floating-promises`). Transação envolvendo múltiplos writes no repository/unit of work, nunca no controller.

## 5. Testes com Jest

### Unitário de use case (sem TestBed quando não há DI complexa)

```ts
describe('UpdateUserNameUseCase', () => {
  let repository: jest.Mocked<UserRepositoryPort>;
  let useCase: UpdateUserNameUseCase;

  beforeEach(() => {
    repository = { findById: jest.fn(), save: jest.fn() };
    useCase = new UpdateUserNameUseCase(repository);
  });

  it('should rename and persist the user', async () => {
    const user = UserMother.active();
    repository.findById.mockResolvedValue(user);

    await useCase.execute({ userId: user.id, name: 'Ana' });

    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ name: 'Ana' }));
  });

  it('should throw UserNotFoundError when user does not exist', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(useCase.execute({ userId: 'x', name: 'Ana' })).rejects.toBeInstanceOf(UserNotFoundError);
    expect(repository.save).not.toHaveBeenCalled();
  });
});
```

### Com DI do Nest (controller, provider com decorators)

```ts
const moduleRef = await Test.createTestingModule({
  controllers: [UserController],
  providers: [{ provide: UpdateUserNameUseCase, useValue: { execute: jest.fn() } }],
}).compile();
controller = moduleRef.get(UserController);
```

- Para trocar uma dependência de módulo importado: `.overrideProvider(X).useValue(mock)`. Para guard: `.overrideGuard(AuthGuard).useValue({ canActivate: () => true })`.
- `useMocker(createMock)` (`@golevelup/ts-jest`) para auto-mock só onde já é padrão no repo; não introduza sem combinar.

### Regras de mock

- Mocks recriados no `beforeEach` (ou `clearMocks: true`/`restoreMocks: true` no `jest.config`). Nenhum estado entre testes.
- `jest.Mocked<Port>` tipado; mock de **port**, não de ORM. Teste de repository concreto é teste de integração.
- `mockResolvedValue`/`mockRejectedValue` para async; `await expect(p).rejects.toThrow(X)`/`.toBeInstanceOf(X)`. Nunca use `try/catch` com `expect` dentro (passa se não lançar).
- `jest.spyOn(obj, 'm')` só em objeto público. Spy em privado (`as any`) é proibido.
- `jest.mock('module')` só para módulo externo sem DI (SDK, `fs`). Com DI, injete o mock.
- Tempo: `jest.useFakeTimers()` + `jest.setSystemTime(...)` para lógica com data; `await jest.advanceTimersByTimeAsync(ms)` para timers; `useRealTimers` no `afterEach`.
- Builders/Object Mother (`UserMother.active()`) para fixtures. Nada de objeto gigante literal repetido em cada teste.

### Integração e e2e

- Integração: módulo real + banco efêmero (Testcontainers ou SQLite in-memory quando o dialeto permitir). Limpe os dados entre testes.
- E2E: `app = moduleRef.createNestApplication()`; **aplique os mesmos pipes, filters e prefix globais do `main.ts`** (extraia um `configureApp(app)` compartilhado), senão o e2e testa outra aplicação. Use `supertest` em `app.getHttpServer()` e `await app.close()` no `afterAll`.
- Cubra autenticação e autorização (401/403), validação (400 com whitelist) e o shape da resposta.

### Estrutura e meta

- AAA, um comportamento por `it`, nome `should <resultado> when <condição>`.
- Cobertura ≥ 80% em domain/application (threshold no `jest.config.ts`). Controller e infra são cobertos via e2e/integração.
- Jest 30: `jest.config.ts` com `@swc/jest` ou `ts-jest` conforme o repo. Não troque o transformer por conta própria.

## 6. Checklist de review NestJS

- [ ] Domain sem import de `@nestjs/*`, ORM ou `class-validator`
- [ ] Use case depende de port (abstract class ou Symbol), não de implementação; token não é string solta
- [ ] Controller fino; status HTTP correto; DTOs de entrada e saída separados, com Swagger
- [ ] `ValidationPipe` com whitelist; params com pipe de parse
- [ ] Erro de domínio → filter → HTTP; nada de `HttpException` no use case
- [ ] Autorização por recurso, não só por role; nada sensível em log ou resposta
- [ ] Config validada no boot; sem `process.env` solto
- [ ] Testes: mocks tipados recriados por teste, casos de erro, `rejects` em async, e2e com a config do `main.ts`
- [ ] lint/test/build do affected verdes

## Anti-padrões que bloqueiam

Regra de negócio no controller; repository injetado no controller; entidade TypeORM retornada direto; `@Inject('StringToken')` espalhado; `any` em payload; `catch` que engole o erro; `forwardRef` para contornar ciclo; `@Global()` em feature; e2e sem os pipes globais; `expect` dentro de `try/catch`.
