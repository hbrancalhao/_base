# Referência: matriz de dependências

Ponto de partida do padrão compartilhado (`_base/.agent/System/libs_architecture_pattern.md` §5.2). A arquitetura real de um projeto é o `depConstraints` do `eslint.config.mjs` dele: se o lint disser outra coisa, vale o lint. Se o lint não restringir nada (`sourceTag: '*'` → `'*'`), a matriz é só convenção; diga isso na revisão e proponha codificá-la.

## 1. Matriz de partida

Linha importa de coluna. ✅ permitido, ❌ proibido.

| De ↓ / Para → | shell | feature | data-access | data-source | domain | ui | util |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| shell | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| feature | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ | ✅ |
| data-access | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| data-source | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| domain | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| ui | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| util | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

Apps são a raiz de composição: o app frontend compõe shell, feature, data-access, ui e util; o app backend compõe data-source, domain e util.

Vale em qualquer variação: `*.dto.ts` com `class-validator`/`class-transformer` nunca entra em feature, data-access, ui, shell ou app frontend. Use a interface irmã.

## 2. Decisões que variam por projeto

Confira cada uma no `eslint.config.mjs` antes de apontar violação ou criar aresta nova.

| Decisão | Opções comuns | O que pesa |
|---|---|---|
| `feature → domain` | proibido (tipo re-exportado por data-access) ou liberado só para tipos | re-export custa arquivo; import direto exige que domain seja puro. DTO nunca |
| `ui → domain` | proibido ou liberado só para tipos | ui que conhece entidade perde reuso |
| `ui → data-access` | proibido; quando existe, é dívida | quebra o componente presentational. Não crie aresta nova |
| `shell → domain` | proibido ou liberado para tipos de rota | rota tipada contra fronteira simples |
| `domain → domain` | proibido ou liberado para composição de tipos | risco de ciclo entre contextos |
| mesmo tipo entre si (`feature → feature`, `data-access → data-access`, `data-source → data-source`) | proibido, só no mesmo escopo, ou só para libs marcadas como incorporáveis | acoplamento lateral entre fatias |
| `util → domain` | proibido ou liberado | util com domínio deixa de ser util; costuma indicar regra no lugar errado |
| Camadas extras (`core`, `infrastructure`, `microservice`, `testing`, `app-server`) | existem ou não | se duas camadas se permitem mutuamente, o ciclo é possível: vigie `nx graph` |
| Isolamento por escopo | `onlyDependOnLibsWithTags` ou `notDependOnLibsWithTags` por `scope:*` | escopos de aplicação não se importam; escopos de domínio variam |
| Tag de runtime (`runtime:pure`, `runtime:angular`, `runtime:backend-only`) | existe ou não | impede Nest/TypeORM no browser e Angular no mobile |
| `bannedExternalImports` | lista por tipo | `class-*`, `@nestjs/*` e `typeorm` fora do frontend; `@angular/*` e `primeng/*` fora do mobile; nenhum framework em contrato compartilhado |
| `enforceBuildableLibDependency` | `true` ou `false` | lib buildable não pode depender de não buildable |

Exceção legítima tem motivo, escopo e condição de pagamento registrados no próprio config. Exceção sem isso é achado de revisão.

## 3. Onde os docs compartilhados se contradizem

| Tema | Divergência | Como decidir |
|---|---|---|
| Nomes das camadas | a base de conhecimento usa `api`, `data` e `resource`; `nx_architecture_rules` usa `api`; `libs_architecture_pattern` usa `data-access` e `data-source` | os tipos que existem nas tags do projeto |
| `domain → api` | aparece em `nx_architecture_rules`; não existe na matriz acima | só se o projeto tiver `type:api` |
| Lógica no domain | um doc a proíbe, a base de conhecimento põe a regra lá | domain sem IO nem framework, com regra pura e ports; orquestração e IO em data-source |
| Lugar da facade | exemplo em feature, checklist em data-access | data-access, salvo padrão local |
| Config de lint | exemplos em `.eslintrc.json` | o formato que o projeto usa; flat config em código novo |
| Detecção de mudança | um doc usa `provideZoneChangeDetection`, outro exige zoneless | o que o `app.config.ts` do projeto declara |

## 4. Comandos úteis

```bash
nx show project <lib> --json | jq '.tags'
nx graph --focus=<lib>
nx affected -t lint --base=origin/<base>
grep -n "sourceTag" -A 6 eslint.config.mjs                      # regras reais
grep -rn "from '\.\./\.\./\.\./" libs | grep -v node_modules     # bypass relativo entre libs
grep -rn "dtos/.*\.dto'" libs/*/data-access libs/*/feature-* libs/*/ui* apps/*web*   # DTO no FE
```
