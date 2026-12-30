# NestJS

> **Aplica-se a:** NestJS 11 e 12. O `package.json` do projeto decide qual seção vale; a seção 12 só vale depois da migração.
> **Conferido em:** 2026-12-29, contra o guia oficial de migração da v11 para a v12.
> **Fontes:** [Migration guide](https://docs.nestjs.com/migration-guide) · [Documentação](https://docs.nestjs.com/) · [Validação](https://docs.nestjs.com/application/validation) · [Configuração](https://docs.nestjs.com/application/configuration) · [Health checks (Terminus)](https://docs.nestjs.com/reliability/terminus)

NestJS: framework Node.js progressivo para aplicações de servidor eficientes e escaláveis.

## NestJS 12 (diferenças em relação à 11)

- **Node.js:** rodar uma aplicação Nest 12 exige Node 20.19+ ou 22.12+ (linha 22.x). `nest new`, `nest generate` e `nest upgrade` exigem Node 22.22.3+, 24.15+ ou 26+. A linha 21.x não é suportada.
- **ESM:** os pacotes do núcleo passam a ser ESM. Aplicação CommonJS continua funcionando via `require(esm)`; migrar o próprio código para ESM é opcional.
- **TypeScript:** `@nestjs/schematics` 12 exige TypeScript 6 como peer dependency.
- **Atualização:** `nest upgrade` (com `--dry-run` para só ver o relatório) sobe os pacotes `@nestjs/*` juntos.
- **CLI:** `nest new` pergunta entre layout CommonJS e ESM. Projetos ESM gerados usam Vitest; CommonJS segue com Jest. Jest carrega os pacotes ESM-only da v12 só no Node 24.9+ (antes disso falha com `ERR_REQUIRE_ASYNC_MODULE`).
- **Validação:** `ValidationPipe` com `class-validator` continua suportado. Há também `StandardSchemaValidationPipe` e `StandardSchemaSerializerInterceptor` para bibliotecas compatíveis com Standard Schema (Zod, Valibot, ArkType). `ClassSerializerInterceptor` segue válido para `class-transformer`.
- **Configuração:** `@nestjs/config` valida com qualquer schema Standard Schema. Joi continua, mas exige Joi 18 ou maior, e as opções específicas da biblioteca vão em `validationOptions.libraryOptions`.
- **Ordem dos lifecycle hooks:** passam a ser chamados por nível da hierarquia de componentes. Revise `onModuleInit`, `onApplicationBootstrap` e os hooks de desligamento se um provider depende da ordem de outro.
- **`@Optional()`:** uma subclasse que declara o próprio construtor não herda os marcadores do pai; redeclare `@Optional()`. Na 12.1 a subclasse sem construtor próprio volta a herdar.
- **Terminus:** a API antiga de health indicator foi removida; indicadores customizados migram para `HealthIndicatorService`.
- **`@nestjs/axios`:** em aplicação CommonJS, carrega o build ESM do `axios`, separado do que o seu código importa. Para erro do `HttpService`, use `axios.isAxiosError(error)` em vez de `instanceof AxiosError`; padrões vão em `HttpModule.register()` e interceptors em `httpService.axiosRef`.
- **`@swc/cli`:** o `@nestjs/cli` 12 não aceita o 0.6; suba para `@swc/cli@0.8` no mesmo comando que atualiza o `@nestjs/cli`.

## Table of Contents

- [What is NestJS](https://docs.nestjs.com/)
- [First steps](https://docs.nestjs.com/first-steps)
- [CLI Overview](https://docs.nestjs.com/cli/overview)
- [OpenAPI (Swagger)](https://docs.nestjs.com/openapi/introduction)

## Architecture
### Dependency Rule

**Dependencies must point inward**:

- `domain` → no dependencies
- `application` → depends only on `domain`
- `infrastructure` → depends on `application` and `domain`
- `presentation` → depends on `application` and `domain`

## Best Practices

### TypeScript

- Use strict type checking
- Prefer `interface` over `type` for object shapes
- Avoid `any`; use `unknown` when type is uncertain
- Use `readonly` for immutable properties

### Modules

- One module per feature/domain
- Use `@Global()` sparingly
- Keep modules focused and cohesive
- Import only what you need

### Controllers

- Keep controllers thin (delegation only)
- Use DTOs for request/response validation
- Apply proper HTTP status codes
- Use decorators for clarity (`@Get()`, `@Post()`, etc.)

### Services & Use Cases

- Single Responsibility Principle
- Use dependency injection
- Avoid business logic in controllers
- Keep use cases independent of frameworks

### Entities & Value Objects

- Domain entities contain business logic
- Value objects are immutable
- No framework dependencies in domain layer
- Rich domain models over anemic models

### DTOs (Data Transfer Objects)

- Use `class-validator` for validation
- Separate input and output DTOs
- Use `class-transformer` for transformations
- Document with Swagger decorators

## Fundamentals

- [Controllers](https://docs.nestjs.com/controllers)
- [Providers](https://docs.nestjs.com/providers)
- [Modules](https://docs.nestjs.com/modules)
- [Middleware](https://docs.nestjs.com/middleware)
- [Exception filters](https://docs.nestjs.com/exception-filters)
- [Pipes](https://docs.nestjs.com/pipes)
- [Guards](https://docs.nestjs.com/guards)
- [Interceptors](https://docs.nestjs.com/interceptors)
- [Custom decorators](https://docs.nestjs.com/custom-decorators)

## Application, data and HTTP

- [Configuration](https://docs.nestjs.com/application/configuration)
- [Database (TypeORM)](https://docs.nestjs.com/data/typeorm)
- [Mongo](https://docs.nestjs.com/data/mongodb)
- [Validation](https://docs.nestjs.com/application/validation)
- [Caching](https://docs.nestjs.com/data/caching)
- [Serialization](https://docs.nestjs.com/application/serialization)
- [Task scheduling](https://docs.nestjs.com/application/task-scheduling)
- [Queues](https://docs.nestjs.com/application/queues)
- [Logging](https://docs.nestjs.com/application/logger)
- [File upload](https://docs.nestjs.com/http/file-upload)
- [HTTP client](https://docs.nestjs.com/application/http-client)
- [Events](https://docs.nestjs.com/application/events)
- [Compression](https://docs.nestjs.com/http/compression)
- [Security](https://docs.nestjs.com/security/authentication)

## Security

- [Authentication](https://docs.nestjs.com/security/authentication)
- [Authorization](https://docs.nestjs.com/security/authorization)
- [Encryption and Hashing](https://docs.nestjs.com/security/encryption-and-hashing)
- [Helmet](https://docs.nestjs.com/security/helmet)
- [CORS](https://docs.nestjs.com/security/cors)
- [CSRF Protection](https://docs.nestjs.com/security/csrf)
- [Rate limiting](https://docs.nestjs.com/security/rate-limiting)

## GraphQL

- [Quick start](https://docs.nestjs.com/graphql/quick-start)
- [Resolvers](https://docs.nestjs.com/graphql/resolvers)
- [Mutations](https://docs.nestjs.com/graphql/mutations)
- [Subscriptions](https://docs.nestjs.com/graphql/subscriptions)
- [Scalars](https://docs.nestjs.com/graphql/scalars)
- [Directives](https://docs.nestjs.com/graphql/directives)
- [Plugins](https://docs.nestjs.com/graphql/plugins)
- [Complexity](https://docs.nestjs.com/graphql/complexity)
- [Federation](https://docs.nestjs.com/graphql/federation)

## WebSockets

- [Gateways](https://docs.nestjs.com/websockets/gateways)
- [Exception filters](https://docs.nestjs.com/websockets/exception-filters)
- [Pipes](https://docs.nestjs.com/websockets/pipes)
- [Guards](https://docs.nestjs.com/websockets/guards)
- [Interceptors](https://docs.nestjs.com/websockets/interceptors)
- [Adapters](https://docs.nestjs.com/websockets/adapter)

## Microservices

- [Overview](https://docs.nestjs.com/microservices/basics)
- [Redis](https://docs.nestjs.com/microservices/redis)
- [MQTT](https://docs.nestjs.com/microservices/mqtt)
- [NATS](https://docs.nestjs.com/microservices/nats)
- [RabbitMQ](https://docs.nestjs.com/microservices/rabbitmq)
- [Kafka](https://docs.nestjs.com/microservices/kafka)
- [gRPC](https://docs.nestjs.com/microservices/grpc)
- [Custom transporters](https://docs.nestjs.com/microservices/custom-transport)
- [Exception filters](https://docs.nestjs.com/microservices/exception-filters)
- [Pipes](https://docs.nestjs.com/microservices/pipes)
- [Guards](https://docs.nestjs.com/microservices/guards)
- [Interceptors](https://docs.nestjs.com/microservices/interceptors)

## Testing

- [Testing overview](https://docs.nestjs.com/fundamentals/testing)
- [Unit testing](https://docs.nestjs.com/fundamentals/testing#unit-testing)
- [End-to-end testing](https://docs.nestjs.com/fundamentals/testing#end-to-end-testing)
- [Test utilities](https://docs.nestjs.com/fundamentals/testing#testing-utilities)

### Testing Best Practices

#### Unit Tests

- Mock all external dependencies
- Test one unit of work per test
- Use `Test.createTestingModule()` for dependency injection
- Follow AAA pattern (Arrange, Act, Assert)

#### Integration Tests

- Test module interactions
- Use in-memory databases when possible
- Clean up resources after tests
- Test happy paths and edge cases

#### E2E Tests

> API tests with Jest + supertest are HTTP integration tests; browser e2e follows [playwright_e2e_nx.md](./playwright_e2e_nx.md).

- Test complete user flows
- Use `supertest` for HTTP assertions
- Test authentication and authorization
- Validate response schemas

## CLI Commands

- [Overview](https://docs.nestjs.com/cli/overview)
- [Workspaces](https://docs.nestjs.com/cli/monorepo)
- [Libraries](https://docs.nestjs.com/cli/libraries)
- [Usage](https://docs.nestjs.com/cli/usages)
- [Scripts](https://docs.nestjs.com/cli/scripts)

## Recipes

- [CRUD generator](https://docs.nestjs.com/recipes/crud-generator)
- [SWC (Speedy Web Compiler)](https://docs.nestjs.com/recipes/swc)
- [Prisma](https://docs.nestjs.com/data/prisma)
- [Health checks (Terminus)](https://docs.nestjs.com/reliability/terminus)
- [REPL](https://docs.nestjs.com/recipes/repl)
- [Serve static](https://docs.nestjs.com/recipes/serve-static)
- [Hot reload](https://docs.nestjs.com/recipes/hot-reload)
- [MikroORM](https://docs.nestjs.com/data/mikroorm)

## Architecture Patterns

### Use Case Example

```typescript
// domain/entities/user.entity.ts
export class User {
	constructor(
		private readonly id: string,
		private readonly email: Email, // Value Object
		private name: string
	) {}

	changeName(newName: string): void {
		// Business logic here
		this.name = newName;
	}

	getName(): string {
		return this.name;
	}
}

// application/ports/user-repository.port.ts
export interface UserRepositoryPort {
	findById(id: string): Promise<User | null>;
	save(user: User): Promise<void>;
}

// application/use-cases/update-user-name.use-case.ts
@Injectable()
export class UpdateUserNameUseCase {
	constructor(
		@Inject('UserRepositoryPort')
		private readonly userRepository: UserRepositoryPort
	) {}

	async execute(userId: string, newName: string): Promise<void> {
		const user = await this.userRepository.findById(userId);
		if (!user) throw new UserNotFoundException();

		user.changeName(newName);
		await this.userRepository.save(user);
	}
}

// infrastructure/database/repositories/user.repository.ts
@Injectable()
export class UserRepository implements UserRepositoryPort {
	constructor(
		@InjectRepository(UserSchema)
		private readonly userModel: Repository<UserSchema>
	) {}

	async findById(id: string): Promise<User | null> {
		const userSchema = await this.userModel.findOne({ where: { id } });
		return userSchema ? UserMapper.toDomain(userSchema) : null;
	}

	async save(user: User): Promise<void> {
		const userSchema = UserMapper.toPersistence(user);
		await this.userModel.save(userSchema);
	}
}

// presentation/controllers/user.controller.ts
@Controller('users')
export class UserController {
	constructor(private readonly updateUserNameUseCase: UpdateUserNameUseCase) {}

	@Put(':id/name')
	@ApiOperation({ summary: 'Update user name' })
	async updateName(@Param('id') id: string, @Body() dto: UpdateUserNameDto): Promise<void> {
		await this.updateUserNameUseCase.execute(id, dto.name);
	}
}
```

### Module Organization

```typescript
// user.module.ts
@Module({
	imports: [TypeOrmModule.forFeature([UserSchema])],
	controllers: [UserController],
	providers: [
		// Use Cases
		UpdateUserNameUseCase,
		GetUserUseCase,

		// Repositories
		{
			provide: 'UserRepositoryPort',
			useClass: UserRepository
		}
	],
	exports: ['UserRepositoryPort']
})
export class UserModule {}
```

## Additional Resources

- [Official Documentation](https://docs.nestjs.com/)
- [Awesome NestJS](https://github.com/nestjs/awesome-nestjs)
- [Discord Community](https://discord.gg/nestjs)
- [DevTools](https://docs.nestjs.com/devtools/overview)
- [Courses](https://courses.nestjs.com/)
