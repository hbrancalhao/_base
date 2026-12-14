---
name: architecture-wisdom
description: Fundamente uma decisão de arquitetura ou um ADR em monorepos Nx. Use para comparar tradeoffs,
  padrões de domínio ou exceções a boundaries.
---

# Sabedoria arquitetural

O skill `architecture-nx-ddd` diz **o que** fazer. Este diz **por que**, **quando a regra não se paga** e **como decidir** quando as regras conflitam. Fonte: `_base/.agent/System/architecture-knowledge/` (01–19), docs de Nx/libs/DTO/barrel, `_base/DESIGN.md` e o que os `eslint.config.mjs` reais de salvae, gdp, juvis e Fiscou revelam.

---

## 1. Princípios de fundo

### 1.1 A regra de dependência protege a coisa que muda menos
Dependências apontam para o que é mais estável: regra de negócio muda menos que framework, banco ou tela. Se `domain` importa Angular, Nest ou TypeORM, uma troca de infra vira reescrita de regra. Por isso `domain` não conhece `data-source` nem `feature`, e o contrato (port) mora no domínio, a implementação fora.
**Teste:** "se eu trocar X amanhã (ORM, lib de estado, UI kit), quantas libs de `domain` mudam?" A resposta certa é zero.

### 1.2 Fronteira que não é verificada por máquina não existe
Docs, README e code review perdem para o prazo. Só o lint (`enforce-module-boundaries`, `no-restricted-imports`, `bannedExternalImports`) segura uma fronteira por meses. Consequência prática: **o `eslint.config.mjs` é a arquitetura real**; os docs de `_base` já divergem dele em pelo menos seis pontos (ver `architecture-nx-ddd/reference-dependency-matrix.md` §3).
Uma regra que você quer que valha e não está no lint é um desejo. Codifique-a ou aceite que vai erodir.

### 1.3 Toda camada é um imposto
Cada camada (port, adapter, use case, facade, DTO, interface) custa arquivo, indireção, teste e carga cognitiva. Ela se paga quando:
- isola algo que **de fato** varia (dois adapters reais, teste que precisa de fake);
- concentra uma regra que, sem ela, se espalharia;
- marca uma fronteira de deploy ou runtime (FE vs BE, browser vs Node vs RN).
CRUD que passa de controller → facade → use case → service → repository sem nenhuma decisão no caminho é imposto sem serviço. O KB recomenda esse fluxo completo para tudo; não siga às cegas.

### 1.4 O contrato é o produto, a implementação é detalhe
Interface pura em `domain` é consumida por Node, Angular e React Native (gdp `@shared/domain`). Ela precisa ser o denominador comum: sem decorator, sem RxJS, sem tipo de framework. DTO, entidade ORM e form tipado **implementam** o contrato, e o compilador vigia o alinhamento.

### 1.5 Runtime manda mais que diagrama
As regras mais duras dos repos não vieram de teoria; vieram de quebra em produção:
- `class-validator` no FE → `Reflect.getMetadata is not a function` no boot (salvae ADR-11, ISSUE-223).
- Barrel de `data-source` puxando TypeORM/Nest para o browser → 109 erros de esbuild só no build de prod (gdp).
- `CacheModule.register()` numa lib sobrescrevendo o cache Redis global (salvae ISSUE-257).
Quando uma regra parece burocrática, procure o incidente que a criou antes de removê-la.

### 1.6 Barrel é ponto de acoplamento de efeito colateral
O problema real do barrel não é "tree-shaking ruim" de forma genérica (bundler de produção com `sideEffects: false` faz tree-shaking razoável). É que **módulo com efeito colateral na avaliação** (decorators, registros globais, `reflect-metadata`, inicialização de ORM) não pode ser descartado, e o barrel o puxa junto com o tipo inofensivo que você queria. Somam-se ciclo fácil e testes Jest/dev server mais lentos.
Tradeoff que os docs não dizem: path `@x/lib/*` derruba o encapsulamento. O `index.ts` deixa de ser a API pública, e qualquer arquivo em `src/lib` vira contrato. Imports diretos trocam encapsulamento por isolamento de efeito colateral. Nesses repos a troca vale, mas trate cada subpath importado como API pública.

### 1.7 Estado impossível deve ser irrepresentável
`{ loading: boolean; sended: boolean; auth: X | null }` (KB, chamado de "State pattern") admite 8 combinações, metade sem sentido. Union discriminada transforma bug de runtime em erro de compilação. Vale para estado de tela (quatro estados do DESIGN.md), status de entidade e resultado de operação.

### 1.8 Erro tem dono e tem natureza
Quem pode **agir** sobre o erro decide o que fazer com ele. Erro de domínio é resposta legítima ("não existe", "conflito") e vai ao usuário. Erro transitório é problema da infra e é tratado com retry ou degradação onde nasce. Erro desconhecido é bug: vira 500, alarme e log, nunca 400. Confundir os três gera retry em 404, usuário culpado por queda de banco e incidente invisível.

### 1.9 Arquitetura serve ao fluxo de mudança, não ao diagrama
Vertical slice por domínio (`libs/<escopo>/{domain,data-access,data-source,feature-*}`) existe para que uma mudança de negócio toque um escopo e o `nx affected` teste pouco. Se toda feature exige mexer em cinco escopos, a fronteira de contexto está errada, e lint mais rígido não conserta isso.

---

## 2. Tradeoffs explícitos

| Decisão | Ganha | Paga | Escolha padrão |
|---|---|---|---|
| Port como `abstract class` (token + contrato) | sem string mágica, DI tipada | `implements`/`extends` de classe, mock mais verboso | abstract class para ports de domínio; `InjectionToken` para valor/config |
| `EntityService<T>` genérico | CRUD em minutos, consistência | incentiva `update(Partial<T>)` que fura invariantes; interface gorda | base para leitura e cadastros simples; agregado com regra ganha port intencional |
| Use case por operação | regra isolada e testável | explosão de arquivos em CRUD | só quando há decisão, orquestração ou autorização |
| Facade sobre tudo | componente burro e testável | indireção em tela trivial | facade sempre que há estado assíncrono; componente puro lendo `input()` não precisa |
| Signals vs RxJS | signals: simples e síncrono, integra com zoneless | RxJS: tempo, cancelamento, composição | signals para estado, RxJS para fluxo, ponte na borda |
| VO com smart constructor | inválido não circula | parse em toda borda, serialização | para valores com regra (CPF, e-mail, dinheiro, intervalo) |
| Erro com código HTTP no domínio | tradução trivial | domínio "sabe" de HTTP | aceito enquanto só há HTTP; `reason` neutro se surgir fila/CLI |
| Enum TS vs union literal | enum: valor em runtime, iteração | enum: código emitido, nominal estranho | union/`as const`; enum onde o repo já padronizou |
| Interface + DTO duplicados | FE limpo, validação no BE | duas fontes a manter | obrigatório; `implements` mitiga drift |
| Zod schema no domain | validação compartilhada FE/BE | dependência de runtime no contrato | ok em domain de escopo; nunca em `@shared/domain` se ele banir runtime |
| `@Global()` em módulo | menos imports | dependência invisível, ordem de init | só infra (DB, config, cache) |
| Monorepo + affected | refactor atômico, cache | grafo precisa estar honesto (import escondido = teste não roda) | manter `nx graph` limpo é pré-requisito do CI |

---

## 3. Heurísticas de decisão

**Onde colocar este código?** Pergunte em ordem e pare no primeiro sim:
1. É tipo/contrato compartilhado FE+BE? → `domain/interfaces|enums|types`.
2. É regra pura sem IO (cálculo, validação de invariante, transição de status)? → função em `domain`.
3. Toca banco, fila, API externa ou é endpoint? → `data-source` (adapter, controller, service/use case).
4. É estado de tela ou chamada HTTP do FE? → facade/repository em `data-access`.
5. É página/rota que orquestra? → `feature`.
6. É visual reutilizável sem conhecer domínio? → `ui`.
7. É helper puro sem domínio? → `util`.

**Crio uma abstração?** Só com dois de três: (a) existe ou existirá no trimestre uma segunda implementação real; (b) o teste precisa de fake e o real é caro; (c) a abstração esconde uma decisão que muda (fornecedor, protocolo). Uma implementação, sem teste dependente e sem volatilidade = código concreto.

**Quebro a fronteira (exceção no lint)?** Só se: o custo de fazer certo agora é desproporcional, a exceção fica registrada no eslint com ADR/issue e há data ou condição de pagamento. salvae ADR-11 é o modelo: anistia explícita, comentário no config e pagamento incremental por escopo (ISSUE-248, ISSUE-250). Anistia sem plano vira regra.

**Duas regras conflitam?** Precedência: pedido do usuário > lint do repo > ADR/PRD > skills > docs `_base` > default do framework. Se o conflito é entre docs, vence o que o lint executa; se nenhum lint cobre, vence o que evita o incidente de runtime.

**Agregado grande demais?** Sinais: lock/contenção de escrita, carregar 500 filhos para mudar um campo, duas equipes mexendo na mesma raiz. Divida por invariante (o que precisa ser consistente **na mesma transação**) e aceite consistência eventual entre os pedaços.

**Retry ou não?** O erro é transitório, a operação é idempotente (ou tem chave) e alguém está esperando? Os três sim: retry com backoff e limite. Qualquer não: falhe rápido e informe.

**Facade ou não?** Há estado assíncrono, mais de uma fonte ou erro para exibir? Facade. Só formatação de `input()`? Componente puro.

---

## 4. Catálogo de padrões (resumo crítico)

Nome → quando usar → quando **não** usar. Marcados com ⚠️ estão rotulados de forma imprecisa no KB 19.

| Padrão | Use quando | Não use quando |
|---|---|---|
| Factory function (provider `provideX()`) | compor DI com deps explícitas e agrupar por domínio | uma classe `@Injectable()` simples resolve; `deps: any[]` sem tipo apaga a segurança |
| ⚠️ "Abstract Factory" (`createServiceProvider`) | é só um helper genérico de factory, não Abstract Factory (família de produtos) | chamar de Abstract Factory em ADR/review: nomeie certo |
| Builder | objeto complexo com configuração fluente (Swagger `DocumentBuilder`, query builder) | objeto com 3 campos: literal tipado |
| Facade | esconder repo + estado + erro atrás de API de tela | componente trivial; facade que vira "god service" de vários contextos |
| Adapter | traduzir port de domínio para tecnologia (TypeORM, HTTP, storage) | lógica interna de domínio |
| Proxy/Interceptor | cross-cutting em HTTP (token, loader, retry de leitura, correlação) | regra de negócio; mutar body silenciosamente |
| Composite (arrays de providers, módulos) | montar app de fatias de domínio | aninhar `provideX()` a ponto de ninguém saber o que está registrado |
| Decorator (`@Public`, `@Roles`, `@User`) | metadata declarativa lida por guard/pipe | lógica dentro do decorator; decorator em código de domínio/FE |
| Command (use case `execute`) | operação de negócio com input/output tipado e regra | CRUD que só delega |
| Strategy | implementações intercambiáveis do mesmo port (HTTP vs local vs mock; cálculo por tipo) | implementação única "para o futuro" |
| Template Method (base `MongoService`/`TypeormRepository` com hooks) | algoritmo fixo com passos variáveis (filtro, populate, parse) | herança profunda; hook que muda a semântica do método base. Prefira composição se precisar de mais de 2 níveis |
| Observer (RxJS/signals) | estado que muda ao longo do tempo | dado estático ou cálculo síncrono simples |
| Chain of Responsibility (guards) | autenticação → RBAC → política por recurso | checagem de recurso no controller depois da cadeia (vai para policy) |
| ⚠️ "Mediator" (controller → facade → use case) | isso é delegação em camadas, não Mediator | — Mediator real (event bus/CQRS dispatcher) só com muitos emissores/receptores |
| ⚠️ "State" (flags em facade) | o KB chama de State booleans soltos | implemente como union discriminada ou state machine explícita |
| Hexagonal / Ports & Adapters | domínio com IO variável e necessidade de teste sem infra | script/CRUD descartável |
| Clean Architecture (camadas) | produto de vida longa com várias equipes | protótipo: custo de camadas antes de saber o domínio |
| CQRS lite | separar leitura (projeção, paginação) de escrita (invariante) | dois modelos de dados sem necessidade de escala/consistência diferentes |
| Repository | agregado com persistência abstraída | relatório/consulta ad hoc: query service de leitura direto |
| Module/Feature shell | rota lazy com providers escopados | shell que acumula lógica |
| Container/Presentational | separar orquestração de render | componente mínimo onde a divisão só cria arquivo |
| Sheet/Dialog com retorno tipado | fluxo isolado que devolve resultado | quando edição inline resolve (DESIGN.md R13) |
| Typed Form (`FormGroup<TypedForm<T>>`) | formulário real com sub-forms | `TypedForm` recursivo transforma `Date`/arrays em `FormGroup`: ajuste o mapped type |
| Barrel | entry point público da lib | subpasta interna, `export *` |
| Environment/config | config por ambiente tipada e validada no boot | `process.env` lido em qualquer lugar |
| Generator Nx | estrutura repetida 3+ vezes com convenção estável | convenção ainda mudando: o generator congela o erro (o do KB gera `index.ts` + `export *` em subpasta, o que viola a regra de barrel) |

---

## 5. Lições (o que o material ensina, inclusive pelo erro)

1. **Docs genéricos envelhecem; lint não.** O KB veio de um projeto de referência (Mongo, `@devmx/*`, `type:resource`) e os docs de Nx de outro (`@workflow/*`, `type:api`). Os repos reais têm um terceiro desenho. Copie princípios, não matrizes.
2. **"Domain sem lógica" vs "domain é a lógica".** `libs_architecture_pattern` proíbe lógica no domain; o KB coloca use cases nele. A síntese que funciona: domain sem IO e sem framework, com regras puras e ports. A orquestração com IO fica em `data-source`/`data-access`.
3. **Autorização por recurso é regra de negócio.** O KB faz checagem de dono no controller, e o `findOne` fica fora do `try` (404 vira 500). Política no use case é testável e não se esquece numa rota nova.
4. **O caminho de erro é onde os exemplos mentem.** Facade sem `error` no `subscribe` (loading eterno), `exceptionByError` mandando 5xx para 400, `ErrorHandler` que engole tudo menos 401. Revise o caminho triste primeiro.
5. **Segurança "default" dos exemplos não é default seguro.** Código de 4 dígitos sem rate limit nem invalidação após uso, código devolvido na resposta em dev, `Env.production` decidindo envio, JWT em `localStorage`, roles dentro do JWT sem revogação, `ValidationPipe` sem `whitelist`, `enableCors()` aberto, imagens `:latest`. Antes de reusar, passe pelo skill `pentest-backend-nestjs`.
6. **Observable frio + subscribe interno + return = dupla requisição.** O `EntityFacade.create` do KB faz isso. Padrão de bug recorrente em facades RxJS.
7. **`effect()` para sincronizar signal é o novo `ngOnChanges` mal usado.** Derive com `computed`.
8. **Testes que mentem.** `as any` em mock e `NO_ERRORS_SCHEMA` escondem quebra de contrato e de template; o teste fica verde com o código errado.
9. **Exceção boa tem endereço.** Os comentários do salvae (ADR-11, ISSUE-248/250/257) mostram como relaxar uma regra sem perdê-la: motivo, escopo da anistia e plano de pagamento no próprio config.
10. **Consistência local > consistência com o doc.** Se o repo usa `enum` em `domain/enums` e prefixo `I` em interface (`IIdentity`), siga o repo, mesmo que outro doc use union e `UserResponse`. Misturar convenções no mesmo escopo é pior que qualquer uma delas.
11. **UI honesta é requisito de arquitetura.** DESIGN.md P7–P9 (quatro estados, nada inventado, sem sucesso falso) só são possíveis se a facade expõe estado e erro de verdade. Arquitetura de dados ruim aparece como tela mentirosa.
12. **Gate de commit completo.** O KB roda só `lint test` no pre-commit; a regra global do dono exige `lint`, `test` **e** `build`, porque boundary de runtime (DTO no FE, barrel de data-source) só explode no build de produção.
